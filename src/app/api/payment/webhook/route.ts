import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getPaymentBankConfig } from "@/lib/payment-config";
import { normalizePlanTier, PLAN_CONFIGS } from "@/lib/plans";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

type CassoTransactionItem = {
  accountNumber?: string;
  amount?: number;
  bankSubAccId?: string;
  description?: string;
  id?: string | number;
  reference?: string;
  tid?: string;
};

type CassoWebhookBody = {
  data?: CassoTransactionItem | CassoTransactionItem[];
  error?: number;
};

function timingSafeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Sắp xếp key object tăng dần (A -> Z) đệ quy theo chuẩn ký HMAC-SHA512 của Casso Webhook V2.
 */
function sortObjectKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortObjectKeys);
  }
  if (value !== null && typeof value === "object") {
    const record = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(record).sort()) {
      sorted[key] = sortObjectKeys(record[key]);
    }
    return sorted;
  }
  return value;
}

function shallowSortObjectKeys(value: unknown): unknown {
  if (value !== null && typeof value === "object" && !Array.isArray(value)) {
    const record = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(record).sort()) {
      sorted[key] = record[key];
    }
    return sorted;
  }
  return value;
}

function computeV2Hmac(
  timestamp: string,
  payload: unknown,
  secret: string,
): string {
  const message = `${timestamp}.${JSON.stringify(payload)}`;
  return crypto
    .createHmac("sha512", secret)
    .update(message, "utf8")
    .digest("hex")
    .toLowerCase();
}

function verifyCassoV2Signature(
  signatureHeader: string,
  body: CassoWebhookBody,
  secret: string,
): boolean {
  const parts = signatureHeader.split(",").map((part) => part.trim());
  const timestampPart = parts.find((part) => part.startsWith("t="));
  const v1Part = parts.find((part) => part.startsWith("v1="));

  if (!timestampPart || !v1Part) {
    return false;
  }

  const timestamp = timestampPart.slice(2).trim();
  const receivedSig = v1Part.slice(3).trim().toLowerCase();
  if (!timestamp || !receivedSig) {
    return false;
  }

  const candidates: unknown[] = [];
  if (body.data !== undefined) {
    candidates.push(sortObjectKeys(body.data));
  }
  candidates.push(sortObjectKeys(body), shallowSortObjectKeys(body));

  return candidates.some((candidate) =>
    timingSafeEqualString(
      receivedSig,
      computeV2Hmac(timestamp, candidate, secret),
    ),
  );
}

function verifyWebhookRequest(
  request: Request,
  body: CassoWebhookBody,
  secret: string,
): boolean {
  const v2Signature = request.headers.get("x-casso-signature")?.trim();
  if (v2Signature) {
    return verifyCassoV2Signature(v2Signature, body, secret);
  }

  const secureToken = (
    request.headers.get("secure-token") ??
    request.headers.get("x-webhook-secret") ??
    ""
  ).trim();

  return Boolean(secureToken) && timingSafeEqualString(secureToken, secret);
}

function extractOrderCode(text: string): string | null {
  const upper = text.toUpperCase();
  const bounded = upper.match(/\bTM[A-Z0-9]{6,12}\b/);
  if (bounded) return bounded[0];
  const compactMatch = upper.match(/TM[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}/);
  return compactMatch ? compactMatch[0] : null;
}

export async function POST(request: Request) {
  const webhookSecret = process.env.PAYMENT_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    return NextResponse.json(
      { error: "Chưa cấu hình PAYMENT_WEBHOOK_SECRET." },
      { status: 500 },
    );
  }

  let body: CassoWebhookBody;
  try {
    body = (await request.json()) as CassoWebhookBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!verifyWebhookRequest(request, body, webhookSecret)) {
    console.warn("[Casso Webhook] 401 Unauthorized", {
      bodyKeys: body && typeof body === "object" ? Object.keys(body) : [],
      hasSecureToken: Boolean(request.headers.get("secure-token")),
      hasV2Signature: Boolean(request.headers.get("x-casso-signature")),
    });
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (typeof body.error === "number" && body.error !== 0) {
    return NextResponse.json({ ignored: true, reason: "casso_error_nonzero" });
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Chưa cấu hình SUPABASE_SERVICE_ROLE_KEY." },
      { status: 500 },
    );
  }

  const expectedAccount = getPaymentBankConfig()?.accountNumber ?? "";
  const items = Array.isArray(body.data)
    ? body.data
    : body.data
      ? [body.data]
      : [];

  const results: Array<{
    orderCode?: string;
    reason?: string;
    status: string;
  }> = [];

  for (const item of items) {
    const receivedAccount = (
      item.accountNumber ??
      item.bankSubAccId ??
      ""
    ).trim();
    if (
      expectedAccount &&
      receivedAccount &&
      receivedAccount !== expectedAccount
    ) {
      results.push({ reason: "account_mismatch", status: "ignored" });
      continue;
    }

    const receivedAmount = Number(item.amount ?? 0);
    if (!Number.isFinite(receivedAmount) || receivedAmount <= 0) {
      results.push({ reason: "non_positive_amount", status: "ignored" });
      continue;
    }

    const orderCode = extractOrderCode(item.description ?? "");
    if (!orderCode) {
      results.push({ reason: "order_code_not_found", status: "ignored" });
      continue;
    }

    const { data: tx, error: findError } = await supabase
      .from("transactions")
      .select("id, amount, status, expires_at, plan_tier")
      .eq("order_code", orderCode)
      .maybeSingle();

    if (findError || !tx) {
      results.push({
        orderCode,
        reason: "transaction_not_found",
        status: "ignored",
      });
      continue;
    }

    if (tx.status === "paid") {
      results.push({ orderCode, status: "already_paid" });
      continue;
    }

    if (
      tx.status !== "pending" ||
      new Date(tx.expires_at).getTime() <= Date.now()
    ) {
      results.push({ orderCode, reason: "expired_or_closed", status: "ignored" });
      continue;
    }

    const txTier = normalizePlanTier(tx.plan_tier);
    const expectedTierAmount =
      txTier === "pro"
        ? PLAN_CONFIGS.pro.priceAmount
        : txTier === "basic"
          ? PLAN_CONFIGS.basic.priceAmount
          : -1;

    // Bắt buộc nhận đúng chính xác số tiền của đơn (49.000 đ cho Basic hoặc 99.000 đ cho Pro)
    if (
      expectedTierAmount <= 0 ||
      tx.amount !== expectedTierAmount ||
      receivedAmount !== tx.amount
    ) {
      results.push({
        orderCode,
        reason: "exact_amount_mismatch",
        status: "ignored",
      });
      continue;
    }

    const providerRef = String(
      item.reference ?? item.tid ?? item.id ?? `casso-${Date.now()}`,
    );

    const { error: updateError } = await supabase
      .from("transactions")
      .update({
        paid_at: new Date().toISOString(),
        provider_ref: providerRef,
        status: "paid",
      })
      .eq("id", tx.id)
      .eq("status", "pending");

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    results.push({ orderCode, status: "paid" });
  }

  return NextResponse.json({ ok: true, results });
}
