import { NextResponse } from "next/server";
import {
  getPaymentBankConfig,
} from "@/lib/payment-config";
import { normalizePlanTier, PLAN_CONFIGS } from "@/lib/plans";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { generateOrderCode, generateVietQrDataUrl } from "@/lib/vietqr";

export type TransactionStatus =
  | "pending"
  | "paid"
  | "failed"
  | "expired"
  | "refunded";

export type PaidPlanTier = "basic" | "pro";

export type TransactionRow = {
  amount: number;
  created_at: string;
  expires_at: string;
  id: string;
  order_code: string;
  original_amount: number | null;
  paid_at: string | null;
  payment_method: string;
  plan_tier: string;
  status: TransactionStatus;
};

export type ProfileSummary = {
  is_upgraded: boolean;
  plan_tier: string;
  upgraded_at: string | null;
};

function parseRequestedTier(raw?: string | null): PaidPlanTier {
  return raw === "pro" ? "pro" : "basic";
}

async function loadPaymentState(requestedTier?: PaidPlanTier) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { error: "Chưa cấu hình Supabase.", status: 500 as const };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "Vui lòng đăng nhập để thanh toán.", status: 401 as const };
  }

  const bank = getPaymentBankConfig();
  if (!bank) {
    return {
      error: "Chưa cấu hình thông tin tài khoản ngân hàng nhận thanh toán.",
      status: 500 as const,
    };
  }

  // Đánh dấu hết hạn các giao dịch pending đã quá 10 phút
  await supabase.rpc("expire_my_pending_transactions");

  const [{ data: profileData }, { data: txData, error: txError }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("is_upgraded, plan_tier, upgraded_at")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("transactions")
        .select(
          "id, order_code, plan_tier, amount, original_amount, payment_method, status, expires_at, paid_at, created_at",
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(10),
    ]);

  if (txError) {
    return {
      error: `Không thể tải lịch sử giao dịch: ${txError.message}`,
      status: 500 as const,
    };
  }

  const rawProfile = (profileData as ProfileSummary | null) ?? {
    is_upgraded: false,
    plan_tier: "free",
    upgraded_at: null,
  };
  const currentTier = normalizePlanTier(rawProfile.plan_tier);
  const profile: ProfileSummary = {
    ...rawProfile,
    is_upgraded: currentTier !== "free" || Boolean(rawProfile.is_upgraded),
    plan_tier: currentTier,
  };

  const transactions = (txData as TransactionRow[] | null) ?? [];
  const nowMs = Date.now();
  const activeTransaction =
    transactions.find((tx) => {
      if (tx.status !== "pending" || new Date(tx.expires_at).getTime() <= nowMs) {
        return false;
      }
      if (!requestedTier) return true;
      return normalizePlanTier(tx.plan_tier) === requestedTier;
    }) ?? null;

  const canPayRequestedTier =
    requestedTier === "pro"
      ? currentTier !== "pro"
      : requestedTier === "basic"
        ? currentTier === "free"
        : currentTier !== "pro";

  const qrDataUrl =
    activeTransaction && canPayRequestedTier
      ? await generateVietQrDataUrl({
          accountNumber: bank.accountNumber,
          amount: activeTransaction.amount,
          bankBin: bank.bankBin,
          description: activeTransaction.order_code,
        })
      : null;

  return {
    data: {
      activeTransaction,
      bank,
      profile,
      qrDataUrl,
      transactions,
    },
    status: 200 as const,
    supabase,
    userId: user.id,
  };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const goi = searchParams.get("goi");
  const requestedTier = goi ? parseRequestedTier(goi) : undefined;
  const result = await loadPaymentState(requestedTier);
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json(result.data);
}

export async function POST(request: Request) {
  let forceNew = false;
  let planTier: PaidPlanTier = "basic";

  try {
    const body = (await request.json()) as {
      forceNew?: boolean;
      planTier?: string;
    };
    forceNew = Boolean(body?.forceNew);
    planTier = parseRequestedTier(body?.planTier);
  } catch {
    forceNew = false;
    planTier = "basic";
  }

  const state = await loadPaymentState(planTier);
  if ("error" in state) {
    return NextResponse.json({ error: state.error }, { status: state.status });
  }

  const currentTier = normalizePlanTier(state.data.profile.plan_tier);
  if (currentTier === "pro") {
    return NextResponse.json(state.data);
  }
  if (currentTier === "basic" && planTier === "basic") {
    return NextResponse.json(state.data);
  }

  if (state.data.activeTransaction && !forceNew) {
    return NextResponse.json(state.data);
  }

  // Hủy mọi đơn pending cũ (nếu đổi gói Basic <-> Pro hoặc tạo mã QR mới)
  await state.supabase.rpc("cancel_my_pending_transactions");

  // Lấy giá chuẩn từ server (không nhận số tiền từ client gửi lên)
  const plan = PLAN_CONFIGS[planTier];
  const orderCode = generateOrderCode();
  const { error: insertError } = await state.supabase
    .from("transactions")
    .insert({
      amount: plan.priceAmount,
      order_code: orderCode,
      original_amount: plan.originalPriceAmount,
      payment_method: "bank_qr",
      plan_tier: planTier,
      status: "pending",
      user_id: state.userId,
    });

  if (insertError) {
    return NextResponse.json(
      { error: `Không thể tạo giao dịch mới: ${insertError.message}` },
      { status: 500 },
    );
  }

  const updatedState = await loadPaymentState(planTier);
  if ("error" in updatedState) {
    return NextResponse.json(
      { error: updatedState.error },
      { status: updatedState.status },
    );
  }

  return NextResponse.json(updatedState.data, { status: 201 });
}
