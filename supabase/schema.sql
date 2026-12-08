-- Chạy toàn bộ script này trong Supabase Dashboard -> SQL Editor

create extension if not exists pgcrypto;

-- 1. Bảng lưu thiệp mời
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
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.invitations
  add column if not exists gallery_image_paths text[] not null default '{}';

create index if not exists invitations_user_updated_idx
  on public.invitations (user_id, updated_at desc);

create index if not exists invitations_slug_idx
  on public.invitations (slug);

create or replace function public.handle_invitations_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_invitations_updated_at on public.invitations;
create trigger set_invitations_updated_at
  before update on public.invitations
  for each row
  execute function public.handle_invitations_updated_at();

-- 2. Bảng lưu xác nhận tham dự (RSVP)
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

-- 3. Bật Row Level Security (RLS) & cấp quyền bảng cho anon / authenticated
grant usage on schema public to anon, authenticated;

grant select on public.invitations to anon;
grant select, insert, update, delete on public.invitations to authenticated;

grant insert on public.rsvps to anon;
grant select, insert, delete on public.rsvps to authenticated;

alter table public.invitations enable row level security;
alter table public.rsvps enable row level security;

-- Chính sách cho bảng invitations
drop policy if exists "Public can view published invitations" on public.invitations;
create policy "Public can view published invitations"
  on public.invitations
  for select
  to anon, authenticated
  using (status = 'published' or auth.uid() = user_id);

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

-- Chính sách cho bảng rsvps (khách gửi vào thiệp đang mở, chỉ chủ thiệp xem/xóa được)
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

-- Hàm kiểm tra trạng thái công khai của slug mà không làm lộ nội dung khi thiệp đang tắt
create or replace function public.get_invitation_public_state(p_slug text)
returns text
language sql
security definer
set search_path = public
as $$
  select coalesce(
    (
      select case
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

-- 4. Storage bucket cho ảnh thiệp mời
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

