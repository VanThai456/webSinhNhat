  -- Chạy toàn bộ script này trong Supabase Dashboard -> SQL Editor
  -- Script an toàn để chạy lại nhiều lần (idempotent), giữ nguyên dữ liệu cũ nếu bảng đã tồn tại.

  create extension if not exists pgcrypto;

  -- Hàm dùng chung cập nhật cột updated_at
  create or replace function public.handle_updated_at()
  returns trigger
  language plpgsql
  as $$
  begin
    new.updated_at = now();
    return new;
  end;
  $$;
    
  -- ============================================================================
  -- 1. BẢNG HỒ SƠ KHÁCH HÀNG (profiles)
  -- Lưu thông tin tài khoản và trạng thái nâng cấp (không lưu số điện thoại)
  -- ============================================================================
  create table if not exists public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    email text,
    full_name text,
    avatar_url text,
    plan_tier text not null default 'free' check (plan_tier in ('free', 'basic', 'pro', 'advanced')),
    is_upgraded boolean not null default false,
    upgraded_at timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
  );

  do $$
  declare
    c_name text;
  begin
    for c_name in
      select conname
      from pg_constraint
      where conrelid = 'public.profiles'::regclass
        and contype = 'c'
        and pg_get_constraintdef(oid) ilike '%plan_tier%'
    loop
      execute format('alter table public.profiles drop constraint %I', c_name);
    end loop;
  end $$;

  alter table public.profiles
    add constraint profiles_plan_tier_check
    check (plan_tier in ('free', 'basic', 'pro', 'advanced'));

  update public.profiles
    set plan_tier = 'basic'
    where plan_tier = 'advanced';

  create index if not exists profiles_email_idx
    on public.profiles (email);

  drop trigger if exists set_profiles_updated_at on public.profiles;
  create trigger set_profiles_updated_at
    before update on public.profiles
    for each row
    execute function public.handle_updated_at();

  -- Tự động tạo/cập nhật profile khi user đăng ký Email hoặc đăng nhập Google
  create or replace function public.handle_new_auth_user()
  returns trigger
  language plpgsql
  security definer
  set search_path = public
  as $$
  declare
    v_name text;
    v_avatar text;
  begin
    v_name := nullif(
      trim(coalesce(
        new.raw_user_meta_data->>'full_name',
        new.raw_user_meta_data->>'name',
        split_part(coalesce(new.email, ''), '@', 1)
      )),
      ''
    );
    v_avatar := nullif(
      trim(coalesce(
        new.raw_user_meta_data->>'avatar_url',
        new.raw_user_meta_data->>'picture'
      )),
      ''
    );

    insert into public.profiles (id, email, full_name, avatar_url)
    values (new.id, new.email, v_name, v_avatar)
    on conflict (id) do update
      set email = excluded.email,
          full_name = coalesce(public.profiles.full_name, excluded.full_name),
          avatar_url = coalesce(public.profiles.avatar_url, excluded.avatar_url);

    return new;
  end;
  $$;

  drop trigger if exists on_auth_user_created_profile on auth.users;
  create trigger on_auth_user_created_profile
    after insert or update of email, raw_user_meta_data on auth.users
    for each row
    execute function public.handle_new_auth_user();

  -- Đồng bộ sẵn profile cho các tài khoản đã đăng ký trước khi chạy script này
  insert into public.profiles (id, email, full_name, avatar_url)
  select
    u.id,
    u.email,
    nullif(
      trim(coalesce(
        u.raw_user_meta_data->>'full_name',
        u.raw_user_meta_data->>'name',
        split_part(coalesce(u.email, ''), '@', 1)
      )),
      ''
    ),
    nullif(
      trim(coalesce(
        u.raw_user_meta_data->>'avatar_url',
        u.raw_user_meta_data->>'picture'
      )),
      ''
    )
  from auth.users u
  on conflict (id) do nothing;

  -- ============================================================================
  -- 2. BẢNG LỊCH SỬ GIAO DỊCH (transactions)
  -- Lưu đơn nâng cấp gói, mã đơn chuyển khoản và trạng thái thanh toán
  -- ============================================================================
  create table if not exists public.transactions (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    order_code text not null unique,
    plan_tier text not null default 'basic' check (plan_tier in ('basic', 'pro', 'advanced')),
    amount integer not null check (amount >= 0),
    original_amount integer check (original_amount is null or original_amount >= 0),
    payment_method text not null default 'bank_qr' check (payment_method in ('bank_qr', 'manual', 'momo', 'vnpay')),
    status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'expired', 'refunded')),
    provider_ref text,
    note text,
    expires_at timestamptz not null default (now() + interval '10 minutes'),
    paid_at timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
  );

  do $$
  declare
    c_name text;
  begin
    for c_name in
      select conname
      from pg_constraint
      where conrelid = 'public.transactions'::regclass
        and contype = 'c'
        and pg_get_constraintdef(oid) ilike '%plan_tier%'
    loop
      execute format('alter table public.transactions drop constraint %I', c_name);
    end loop;
  end $$;

  alter table public.transactions
    add constraint transactions_plan_tier_check
    check (plan_tier in ('basic', 'pro', 'advanced'));

  alter table public.transactions
    add column if not exists expires_at timestamptz not null default (now() + interval '10 minutes');

  create index if not exists transactions_user_created_idx
    on public.transactions (user_id, created_at desc);

  create index if not exists transactions_status_idx
    on public.transactions (status, created_at desc);

  create index if not exists transactions_expires_idx
    on public.transactions (expires_at);

  drop trigger if exists set_transactions_updated_at on public.transactions;
  create trigger set_transactions_updated_at
    before update on public.transactions
    for each row
    execute function public.handle_updated_at();

  create or replace function public.handle_transaction_paid_before()
  returns trigger
  language plpgsql
  as $$
  begin
    if tg_op = 'INSERT' and new.status = 'pending' then
      new.expires_at = now() + interval '10 minutes';
    end if;
    if new.status = 'paid' and new.paid_at is null then
      new.paid_at = now();
    end if;
    return new;
  end;
  $$;

  drop trigger if exists set_transaction_paid_at on public.transactions;
  create trigger set_transaction_paid_at
    before insert or update of status on public.transactions
    for each row
    execute function public.handle_transaction_paid_before();

  -- Khi giao dịch chuyển sang 'paid' và khớp đúng chính xác số tiền của gói -> nâng cấp tài khoản & gia hạn thiệp hiện có
  create or replace function public.sync_profile_upgrade_from_transaction()
  returns trigger
  language plpgsql
  security definer
  set search_path = public
  as $$
  declare
    v_tier text;
    v_expected_amount integer;
    v_retention interval;
  begin
    if new.status <> 'paid' then
      return new;
    end if;

    v_tier := case
      when new.plan_tier = 'pro' then 'pro'
      when new.plan_tier in ('basic', 'advanced') then 'basic'
      else 'free'
    end;

    v_expected_amount := case
      when v_tier = 'pro' then 99000
      when v_tier = 'basic' then 49000
      else -1
    end;

    if new.amount <> v_expected_amount then
      raise exception 'EXACT_AMOUNT_MISMATCH: Số tiền giao dịch (%) không khớp giá gói % (%).', new.amount, v_tier, v_expected_amount;
    end if;

    insert into public.profiles (id, plan_tier, is_upgraded, upgraded_at)
    values (new.user_id, v_tier, true, coalesce(new.paid_at, now()))
    on conflict (id) do update
      set plan_tier = case
            when public.profiles.plan_tier = 'pro' then 'pro'
            else excluded.plan_tier
          end,
          is_upgraded = true,
          upgraded_at = coalesce(public.profiles.upgraded_at, excluded.upgraded_at);

    v_retention := case
      when v_tier = 'pro' then interval '365 days'
      else interval '60 days'
    end;

    update public.invitations
    set expires_at = greatest(expires_at, created_at + v_retention)
    where user_id = new.user_id
      and expires_at > now();

    return new;
  end;
  $$;

  drop trigger if exists on_transaction_paid_upgrade_profile on public.transactions;
  create trigger on_transaction_paid_upgrade_profile
    after insert or update of status on public.transactions
    for each row
    execute function public.sync_profile_upgrade_from_transaction();

  -- ============================================================================
  -- 3. BẢNG MẪU THIỆP YÊU THÍCH (favorite_templates)
  -- ============================================================================
  create table if not exists public.favorite_templates (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    template_id text not null,
    created_at timestamptz not null default now(),
    unique (user_id, template_id)
  );

  create index if not exists favorite_templates_user_created_idx
    on public.favorite_templates (user_id, created_at desc);

  -- ============================================================================
  -- 4. BẢNG THIỆP CỦA KHÁCH HÀNG (invitations)
  -- ============================================================================
  create table if not exists public.invitations (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    slug text not null unique,
    status text not null default 'published' check (status in ('draft', 'published', 'disabled')),
    template_id text not null,
    category_slug text not null,
    title text not null,
    config jsonb not null,
    image_path text,
    gallery_image_paths text[] not null default '{}',
    view_count integer not null default 0 check (view_count >= 0),
    expires_at timestamptz not null default (now() + interval '7 days'),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
  );

  alter table public.invitations
    add column if not exists gallery_image_paths text[] not null default '{}';

  alter table public.invitations
    add column if not exists view_count integer not null default 0;

  alter table public.invitations
    add column if not exists expires_at timestamptz not null default (now() + interval '7 days');

  create index if not exists invitations_user_updated_idx
    on public.invitations (user_id, updated_at desc);

  create index if not exists invitations_slug_idx
    on public.invitations (slug);

  create index if not exists invitations_expires_idx
    on public.invitations (expires_at);

  drop trigger if exists set_invitations_updated_at on public.invitations;
  create trigger set_invitations_updated_at
    before update on public.invitations
    for each row
    execute function public.handle_updated_at();

  create or replace function public.enforce_invitation_plan_rules()
  returns trigger
  language plpgsql
  security definer
  set search_path = public
  as $$
  declare
    v_plan text;
    v_limit integer;
    v_count integer;
    v_retention interval;
  begin
    delete from public.invitations
    where user_id = new.user_id
      and expires_at <= now();

    select coalesce(p.plan_tier, 'free')
    into v_plan
    from public.profiles p
    where p.id = new.user_id;

    v_plan := coalesce(v_plan, 'free');

    if v_plan = 'free' and new.template_id = 'tu-tao' then
      raise exception 'CUSTOM_TEMPLATE_FORBIDDEN: Chỉ gói Basic và Pro mới được tự tạo thiệp từ đầu.';
    end if;

    v_limit := case
      when v_plan = 'pro' then 6
      when v_plan in ('basic', 'advanced') then 2
      else 1
    end;

    select count(*)
    into v_count
    from public.invitations
    where user_id = new.user_id
      and expires_at > now();

    if v_count >= v_limit then
      raise exception 'INVITATION_LIMIT_REACHED: Gói % chỉ được tạo tối đa % thiệp.', upper(v_plan), v_limit;
    end if;

    v_retention := case
      when v_plan = 'pro' then interval '365 days'
      when v_plan in ('basic', 'advanced') then interval '60 days'
      else interval '7 days'
    end;

    new.expires_at := now() + v_retention;
    return new;
  end;
  $$;

  drop trigger if exists enforce_invitation_plan_rules_before_insert on public.invitations;
  create trigger enforce_invitation_plan_rules_before_insert
    before insert on public.invitations
    for each row
    execute function public.enforce_invitation_plan_rules();

  create or replace function public.lock_invitation_expires_at()
  returns trigger
  language plpgsql
  as $$
  begin
    if old.expires_at <= now() then
      raise exception 'INVITATION_CLOSED_OR_EXPIRED: Thiệp đã hết hạn lưu trữ.';
    end if;
    new.expires_at := old.expires_at;
    new.template_id := old.template_id;
    return new;
  end;
  $$;

  drop trigger if exists lock_invitation_expires_at_before_update on public.invitations;
  create trigger lock_invitation_expires_at_before_update
    before update on public.invitations
    for each row
    execute function public.lock_invitation_expires_at();

  -- ============================================================================
  -- 5. BẢNG XÁC NHẬN THAM DỰ & LỜI CHÚC (rsvps)
  -- ============================================================================
  create table if not exists public.rsvps (
    id uuid primary key default gen_random_uuid(),
    invitation_id uuid not null references public.invitations(id) on delete cascade,
    guest_name text not null,
    attending boolean not null,
    companions integer not null default 0 check (companions >= 0 and companions <= 20),
    note text,
    created_at timestamptz not null default now()
  );

  create index if not exists rsvps_invitation_created_idx
    on public.rsvps (invitation_id, created_at desc);

  create or replace function public.enforce_rsvp_plan_limit()
  returns trigger
  language plpgsql
  security definer
  set search_path = public
  as $$
  declare
    v_owner_id uuid;
    v_status text;
    v_expires_at timestamptz;
    v_plan text;
    v_limit integer;
    v_count integer;
  begin
    select i.user_id, i.status, i.expires_at
    into v_owner_id, v_status, v_expires_at
    from public.invitations i
    where i.id = new.invitation_id;

    if v_owner_id is null or v_status <> 'published' or v_expires_at <= now() then
      raise exception 'INVITATION_CLOSED_OR_EXPIRED: Thiệp mời đã hết hạn hoặc tạm đóng.';
    end if;

    select coalesce(p.plan_tier, 'free')
    into v_plan
    from public.profiles p
    where p.id = v_owner_id;

    v_plan := coalesce(v_plan, 'free');

    if v_plan = 'pro' then
      return new;
    end if;

    v_limit := case
      when v_plan in ('basic', 'advanced') then 100
      else 10
    end;

    select count(*)
    into v_count
    from public.rsvps
    where invitation_id = new.invitation_id;

    if v_count >= v_limit then
      raise exception 'RSVP_LIMIT_REACHED: Thiệp này đã đạt giới hạn % phản hồi của gói hiện tại.', v_limit;
    end if;

    return new;
  end;
  $$;

  drop trigger if exists enforce_rsvp_plan_limit_before_insert on public.rsvps;
  create trigger enforce_rsvp_plan_limit_before_insert
    before insert on public.rsvps
    for each row
    execute function public.enforce_rsvp_plan_limit();

  -- ============================================================================
  -- 6. PHÂN QUYỀN BẢNG & BẬT ROW LEVEL SECURITY (RLS)
  -- ============================================================================
  grant usage on schema public to anon, authenticated;

  -- Reset quyền chi tiết để tránh default privileges cấp thừa quyền ghi
  revoke all on public.profiles from anon, authenticated;
  grant select on public.profiles to authenticated;
  grant update (full_name, avatar_url) on public.profiles to authenticated;

  revoke all on public.transactions from anon, authenticated;
  grant select, insert on public.transactions to authenticated;

  revoke all on public.favorite_templates from anon, authenticated;
  grant select, insert, delete on public.favorite_templates to authenticated;

  revoke all on public.invitations from anon, authenticated;
  grant select on public.invitations to anon;
  grant select, insert, update, delete on public.invitations to authenticated;

  revoke all on public.rsvps from anon, authenticated;
  grant insert on public.rsvps to anon;
  grant select, insert, delete on public.rsvps to authenticated;

  alter table public.profiles enable row level security;
  alter table public.transactions enable row level security;
  alter table public.favorite_templates enable row level security;
  alter table public.invitations enable row level security;
  alter table public.rsvps enable row level security;

  -- Policy: profiles
  drop policy if exists "Users can view own profile" on public.profiles;
  create policy "Users can view own profile"
    on public.profiles
    for select
    to authenticated
    using (auth.uid() = id);

  drop policy if exists "Users can update own profile display info" on public.profiles;
  create policy "Users can update own profile display info"
    on public.profiles
    for update
    to authenticated
    using (auth.uid() = id)
    with check (auth.uid() = id);

  -- Policy: transactions
  drop policy if exists "Users can view own transactions" on public.transactions;
  create policy "Users can view own transactions"
    on public.transactions
    for select
    to authenticated
    using (auth.uid() = user_id);

  drop policy if exists "Users can create pending transactions" on public.transactions;
  create policy "Users can create pending transactions"
    on public.transactions
    for insert
    to authenticated
    with check (
      auth.uid() = user_id
      and status = 'pending'
      and paid_at is null
      and provider_ref is null
      and (
        (plan_tier in ('basic', 'advanced') and amount = 49000)
        or (plan_tier = 'pro' and amount = 99000)
      )
    );

  -- Policy: favorite_templates
  drop policy if exists "Users can view own favorite templates" on public.favorite_templates;
  create policy "Users can view own favorite templates"
    on public.favorite_templates
    for select
    to authenticated
    using (auth.uid() = user_id);

  drop policy if exists "Users can add favorite templates" on public.favorite_templates;
  create policy "Users can add favorite templates"
    on public.favorite_templates
    for insert
    to authenticated
    with check (auth.uid() = user_id);

  drop policy if exists "Users can remove own favorite templates" on public.favorite_templates;
  create policy "Users can remove own favorite templates"
    on public.favorite_templates
    for delete
    to authenticated
    using (auth.uid() = user_id);

  -- Policy: invitations
  drop policy if exists "Public can view published invitations" on public.invitations;
  create policy "Public can view published invitations"
    on public.invitations
    for select
    to anon, authenticated
    using ((status = 'published' and expires_at > now()) or auth.uid() = user_id);

  drop policy if exists "Owners can insert invitations" on public.invitations;
  create policy "Owners can insert invitations"
    on public.invitations
    for insert
    to authenticated
    with check (auth.uid() = user_id);

  drop policy if exists "Owners can update invitations" on public.invitations;
  create policy "Owners can update invitations"
    on public.invitations
    for update
    to authenticated
    using (auth.uid() = user_id)
    with check (auth.uid() = user_id);

  drop policy if exists "Owners can delete invitations" on public.invitations;
  create policy "Owners can delete invitations"
    on public.invitations
    for delete
    to authenticated
    using (auth.uid() = user_id);

  -- Policy: rsvps
  drop policy if exists "Guests can submit RSVP for published invitations" on public.rsvps;
  create policy "Guests can submit RSVP for published invitations"
    on public.rsvps
    for insert
    to anon, authenticated
    with check (
      exists (
        select 1
        from public.invitations inv
        where inv.id = invitation_id
          and inv.status = 'published'
          and inv.expires_at > now()
          and coalesce((inv.config->'sections'->>'showRsvp')::boolean, true) = true
      )
    );

  drop policy if exists "Owners can read RSVPs for their invitations" on public.rsvps;
  create policy "Owners can read RSVPs for their invitations"
    on public.rsvps
    for select
    to authenticated
    using (
      exists (
        select 1
        from public.invitations inv
        where inv.id = invitation_id
          and inv.user_id = auth.uid()
      )
    );

  drop policy if exists "Owners can delete RSVPs for their invitations" on public.rsvps;
  create policy "Owners can delete RSVPs for their invitations"
    on public.rsvps
    for delete
    to authenticated
    using (
      exists (
        select 1
        from public.invitations inv
        where inv.id = invitation_id
          and inv.user_id = auth.uid()
      )
    );

  -- ============================================================================
  -- 7. HÀM RPC CÔNG KHAI
  -- ============================================================================
  create or replace function public.get_invitation_public_state(p_slug text)
  returns text
  language sql
  security definer
  set search_path = public
  as $$
    select coalesce(
      (
        select case
          when expires_at <= now() then 'not_found'
          when status = 'published' then 'published'
          when status = 'disabled' then 'disabled'
          else 'not_found'
        end
        from public.invitations
        where slug = p_slug
        limit 1
      ),
      'not_found'
    );
  $$;

  grant execute on function public.get_invitation_public_state(text) to anon, authenticated;

  create or replace function public.increment_invitation_view(p_slug text)
  returns void
  language sql
  security definer
  set search_path = public
  as $$
    update public.invitations
    set view_count = view_count + 1
    where slug = p_slug
      and status = 'published'
      and expires_at > now();
  $$;

  grant execute on function public.increment_invitation_view(text) to anon, authenticated;

  create or replace function public.expire_my_pending_transactions()
  returns void
  language sql
  security definer
  set search_path = public
  as $$
    update public.transactions
    set status = 'expired'
    where user_id = auth.uid()
      and status = 'pending'
      and expires_at <= now();
  $$;

  grant execute on function public.expire_my_pending_transactions() to authenticated;

  create or replace function public.cancel_my_pending_transactions()
  returns void
  language sql
  security definer
  set search_path = public
  as $$
    update public.transactions
    set status = 'expired'
    where user_id = auth.uid()
      and status = 'pending';
  $$;

  grant execute on function public.cancel_my_pending_transactions() to authenticated;

  -- ============================================================================
  -- 8. STORAGE BUCKET ẢNH THIỆP MỜI
  -- ============================================================================
  insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values (
    'invitation-images',
    'invitation-images',
    true,
    2097152,
    array['image/jpeg', 'image/png', 'image/webp']
  )
  on conflict (id) do nothing;

  drop policy if exists "Public can read invitation images" on storage.objects;
  create policy "Public can read invitation images"
    on storage.objects
    for select
    to anon, authenticated
    using (bucket_id = 'invitation-images');

  drop policy if exists "Authenticated users can upload own invitation images" on storage.objects;
  create policy "Authenticated users can upload own invitation images"
    on storage.objects
    for insert
    to authenticated
    with check (
      bucket_id = 'invitation-images'
      and (storage.foldername(name))[1] = auth.uid()::text
    );

  drop policy if exists "Authenticated users can update own invitation images" on storage.objects;
  create policy "Authenticated users can update own invitation images"
    on storage.objects
    for update
    to authenticated
    using (
      bucket_id = 'invitation-images'
      and (storage.foldername(name))[1] = auth.uid()::text
    )
    with check (
      bucket_id = 'invitation-images'
      and (storage.foldername(name))[1] = auth.uid()::text
    );

  drop policy if exists "Authenticated users can delete own invitation images" on storage.objects;
  create policy "Authenticated users can delete own invitation images"
    on storage.objects
    for delete
    to authenticated
    using (
      bucket_id = 'invitation-images'
      and (storage.foldername(name))[1] = auth.uid()::text
    );  
