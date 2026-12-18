"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type {
  PaidPlanTier,
  ProfileSummary,
  TransactionRow,
  TransactionStatus,
} from "@/app/api/payment/route";
import { useAuth } from "@/components/auth-provider";
import type { BankConfig } from "@/lib/payment-config";
import { normalizePlanTier, PLAN_CONFIGS } from "@/lib/plans";

type PaymentApiPayload = {
  activeTransaction: TransactionRow | null;
  bank: BankConfig;
  profile: ProfileSummary;
  qrDataUrl: string | null;
  transactions: TransactionRow[];
};

const STATUS_BADGE: Record<
  TransactionStatus,
  { className: string; label: string }
> = {
  expired: {
    className: "bg-stone-100 text-stone-700 border-stone-200",
    label: "Hết hiệu lực",
  },
  failed: {
    className: "bg-red-50 text-red-700 border-red-200",
    label: "Thất bại",
  },
  paid: {
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    label: "Đã thanh toán",
  },
  pending: {
    className: "bg-amber-50 text-amber-800 border-amber-200",
    label: "Chờ thanh toán",
  },
  refunded: {
    className: "bg-sage-50 text-sage-700 border-sage-200",
    label: "Đã hoàn tiền",
  },
};

function formatCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function formatVnd(amount: number): string {
  return `${new Intl.NumberFormat("vi-VN").format(amount)} ₫`;
}

function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(iso));
}

export function CheckoutPanel({
  initialPlanTier = "basic",
  userEmail,
}: {
  initialPlanTier?: PaidPlanTier;
  userEmail?: string;
}) {
  const { refreshProfile } = useAuth();
  const [selectedTier, setSelectedTier] = useState<PaidPlanTier>(initialPlanTier);
  const [data, setData] = useState<PaymentApiPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [checking, setChecking] = useState(false);
  const [statusNotice, setStatusNotice] = useState("");
  const [justUpgraded, setJustUpgraded] = useState<PaidPlanTier | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number | null>(null);
  const syncedExpiredIdRef = useRef<string | null>(null);
  const prevTierRef = useRef<string | null>(null);

  const loadState = useCallback(
    async (tier: PaidPlanTier = selectedTier) => {
      try {
        const response = await fetch(`/api/payment?goi=${tier}`, {
          cache: "no-store",
        });
        const payload = (await response.json()) as PaymentApiPayload & {
          error?: string;
        };
        if (!response.ok) {
          setErrorMessage(
            payload.error || "Không thể tải thông tin thanh toán.",
          );
          return null;
        }
        setErrorMessage("");
        setNowMs(Date.now());
        const nextTier = normalizePlanTier(payload.profile.plan_tier);
        if (
          prevTierRef.current !== null &&
          prevTierRef.current !== nextTier &&
          (nextTier === "basic" || nextTier === "pro")
        ) {
          setJustUpgraded(nextTier);
          setStatusNotice("");
          void refreshProfile();
        }
        prevTierRef.current = nextTier;
        setData(payload);
        return payload;
      } catch {
        setErrorMessage("Lỗi kết nối khi kiểm tra thanh toán.");
        return null;
      } finally {
        setLoading(false);
      }
    },
    [refreshProfile, selectedTier],
  );

  useEffect(() => {
    let active = true;
    fetch(`/api/payment?goi=${selectedTier}`, { cache: "no-store" })
      .then(async (response) => {
        const payload = (await response.json()) as PaymentApiPayload & {
          error?: string;
        };
        if (!active) return;
        if (!response.ok) {
          setErrorMessage(
            payload.error || "Không thể tải thông tin thanh toán.",
          );
          return;
        }
        setErrorMessage("");
        setNowMs(Date.now());
        const currentTier = normalizePlanTier(payload.profile.plan_tier);
        if (prevTierRef.current === null) {
          prevTierRef.current = currentTier;
          if (currentTier === "basic" && selectedTier === "basic") {
            setSelectedTier("pro");
          }
        }
        setData(payload);
      })
      .catch(() => {
        if (active) {
          setErrorMessage("Lỗi kết nối khi kiểm tra thanh toán.");
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [selectedTier]);

  async function handleManualCheck() {
    setChecking(true);
    setStatusNotice("");
    try {
      const latest = await loadState(selectedTier);
      const currentTier = normalizePlanTier(latest?.profile.plan_tier);
      const alreadyHasSelected =
        currentTier === "pro" ||
        (currentTier === "basic" && selectedTier === "basic");
      if (latest && !alreadyHasSelected) {
        setStatusNotice(
          "Đơn vẫn đang ở trạng thái chờ xác nhận. Lưu ý chuyển ĐÚNG số tiền và ĐÚNG nội dung mã đơn thì hệ thống mới kích hoạt tự động.",
        );
      }
    } finally {
      setChecking(false);
    }
  }

  const activeTx = data?.activeTransaction ?? null;
  const expiresAtMs = activeTx ? new Date(activeTx.expires_at).getTime() : 0;
  const remainingMs =
    activeTx && nowMs !== null ? Math.max(0, expiresAtMs - nowMs) : 0;
  const isExpiredOnClient = Boolean(
    activeTx && nowMs !== null && remainingMs === 0,
  );

  useEffect(() => {
    if (!activeTx || remainingMs === 0) {
      return;
    }

    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, [activeTx, remainingMs]);

  useEffect(() => {
    if (!activeTx || !isExpiredOnClient) {
      return;
    }
    if (syncedExpiredIdRef.current === activeTx.id) {
      return;
    }
    syncedExpiredIdRef.current = activeTx.id;
    const timeout = window.setTimeout(() => {
      void loadState(selectedTier);
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [activeTx, isExpiredOnClient, loadState, selectedTier]);

  useEffect(() => {
    const currentTier = normalizePlanTier(data?.profile.plan_tier);
    const doneForSelected =
      currentTier === "pro" ||
      (currentTier === "basic" && selectedTier === "basic");

    if (!activeTx || isExpiredOnClient || doneForSelected) {
      return;
    }

    const poll = window.setInterval(() => {
      void loadState(selectedTier);
    }, 5000);

    return () => window.clearInterval(poll);
  }, [activeTx, data?.profile.plan_tier, isExpiredOnClient, loadState, selectedTier]);

  async function handleCreateQr(forceNew: boolean, tier: PaidPlanTier = selectedTier) {
    setCreating(true);
    setErrorMessage("");
    setStatusNotice("");
    try {
      const response = await fetch("/api/payment", {
        body: JSON.stringify({ forceNew, planTier: tier }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      const payload = (await response.json()) as PaymentApiPayload & {
        error?: string;
      };
      if (!response.ok) {
        setErrorMessage(payload.error || "Không thể tạo mã QR thanh toán.");
        return;
      }
      syncedExpiredIdRef.current = null;
      setNowMs(Date.now());
      setData(payload);
    } catch {
      setErrorMessage("Không thể kết nối máy chủ để tạo mã QR.");
    } finally {
      setCreating(false);
    }
  }

  async function copyValue(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(key);
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === key ? null : prev));
      }, 1800);
    } catch {
      // Clipboard unavailable
    }
  }

  if (loading) {
    return (
      <div className="mt-6 rounded-[2rem] border border-sage-100 bg-white p-8 text-center text-sm text-sage-800 shadow-sm">
        Đang chuẩn bị thông tin thanh toán...
      </div>
    );
  }

  const profile = data?.profile;
  const currentTier = normalizePlanTier(profile?.plan_tier);
  const selectedPlan = PLAN_CONFIGS[selectedTier];
  const isAtMaxPlan = currentTier === "pro";
  const isSelectedTierAlreadyOwned =
    currentTier === "pro" || (currentTier === "basic" && selectedTier === "basic");
  const bank = data?.bank;
  const transactions = data?.transactions ?? [];
  const qrDataUrl = data?.qrDataUrl ?? null;

  return (
    <div className="mt-6 space-y-8">
      {justUpgraded ? (
        <div
          aria-live="polite"
          className="flex items-start gap-3 rounded-3xl border border-emerald-300 bg-emerald-50 px-5 py-4 text-sm text-emerald-950 shadow-sm"
          role="status"
        >
          <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
            ✓
          </span>
          <div>
            <p className="font-bold">
              Chúc mừng! Chuyển khoản thành công — Đã kích hoạt gói{" "}
              {PLAN_CONFIGS[justUpgraded].name}!
            </p>
            <p className="mt-0.5 text-xs text-emerald-900/80">
              Quyền tạo tối đa {PLAN_CONFIGS[justUpgraded].maxInvitations} thiệp
              (hạn {PLAN_CONFIGS[justUpgraded].retentionLabel}) và tự tạo thiệp
              đã sẵn sàng.
            </p>
          </div>
        </div>
      ) : null}

      {/* Bộ chọn gói Basic (49k) / Pro (99k) */}
      {!isAtMaxPlan ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {(["basic", "pro"] as const).map((tier) => {
            const plan = PLAN_CONFIGS[tier];
            const active = selectedTier === tier;
            const owned = currentTier === "basic" && tier === "basic";
            return (
              <button
                className={`rounded-2xl border p-4 text-left transition ${
                  active
                    ? "border-sage-700 bg-sage-50/80 ring-2 ring-sage-600/25"
                    : "border-sage-200 bg-white hover:border-sage-300"
                }`}
                key={tier}
                onClick={() => {
                  setSelectedTier(tier);
                  setStatusNotice("");
                }}
                type="button"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-sage-950">
                    Gói {plan.name}
                  </span>
                  {owned ? (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                      Đang dùng
                    </span>
                  ) : (
                    <span className="rounded-full bg-peach-100 px-2.5 py-0.5 text-[11px] font-semibold text-peach-700">
                      {plan.retentionLabel} · {plan.maxInvitations} thiệp
                    </span>
                  )}
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-xl font-bold text-sage-950">
                    {plan.priceFormatted}
                  </span>
                  <del className="text-xs text-sage-950/50">
                    {plan.originalPriceFormatted}
                  </del>
                </div>
                <p className="mt-1 text-xs text-sage-950/70">
                  {tier === "basic"
                    ? "Tối đa 2 thiệp, 2 tháng lưu, 10 ảnh/thiệp, tối đa 100 phản hồi, tự tạo & sửa tiện ích."
                    : "Tối đa 6 thiệp, 1 năm lưu, 30 ảnh/thiệp, phản hồi không giới hạn, tải MP3 riêng, bỏ nhãn LiveBday."}
                </p>
              </button>
            );
          })}
        </div>
      ) : null}

      <section
        className={`overflow-hidden rounded-[2rem] border bg-white transition-colors ${
          isSelectedTierAlreadyOwned
            ? "border-emerald-300 ring-2 ring-emerald-200/70 shadow-[0_18px_50px_rgba(16,185,129,0.12)]"
            : "border-sage-100 shadow-[0_14px_40px_rgba(34,58,48,0.06)]"
        }`}
      >
        <header
          className={`p-6 sm:p-8 ${
            isSelectedTierAlreadyOwned
              ? "bg-gradient-to-br from-emerald-50 via-[#effcf6] to-white"
              : "bg-gradient-to-br from-peach-100/70 via-sage-50 to-[#faf8f4]"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p
                  className={`text-xs font-semibold uppercase tracking-[0.18em] ${
                    isSelectedTierAlreadyOwned
                      ? "text-emerald-700"
                      : "text-sage-700"
                  }`}
                >
                  {isSelectedTierAlreadyOwned
                    ? "Gói hiện tại của bạn"
                    : "Nâng cấp tài khoản"}
                </p>
                {currentTier !== "free" ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-0.5 text-[11px] font-semibold text-white">
                    Đang ở gói {PLAN_CONFIGS[currentTier].name} ✓
                  </span>
                ) : null}
              </div>
              <h1
                className={`mt-1.5 font-[family-name:var(--font-lora)] text-3xl font-bold tracking-tight ${
                  isSelectedTierAlreadyOwned
                    ? "text-emerald-950"
                    : "text-sage-950"
                }`}
              >
                Gói {selectedPlan.name}
              </h1>
              {userEmail ? (
                <p
                  className={`mt-1.5 break-all text-sm ${
                    isSelectedTierAlreadyOwned
                      ? "text-emerald-950/75"
                      : "text-sage-950/70"
                  }`}
                >
                  Tài khoản: <span className="font-medium">{userEmail}</span>
                </p>
              ) : null}
            </div>

            <div className="text-left sm:text-right">
              {isSelectedTierAlreadyOwned ? (
                <span className="inline-flex rounded-2xl border border-emerald-200 bg-white px-4 py-2 text-sm font-bold text-emerald-800 shadow-xs">
                  Đang hoạt động
                </span>
              ) : (
                <>
                  <p className="text-3xl font-bold text-sage-950">
                    {selectedPlan.priceFormatted}
                  </p>
                  <p className="text-sm text-sage-950/55">
                    <del>{selectedPlan.originalPriceFormatted}</del>
                  </p>
                </>
              )}
            </div>
          </div>
        </header>

        <div className="p-6 sm:p-8">
          {errorMessage ? (
            <p
              className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              role="alert"
            >
              {errorMessage}
            </p>
          ) : null}

          {statusNotice && !isSelectedTierAlreadyOwned ? (
            <p
              className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900"
              role="status"
            >
              {statusNotice}
            </p>
          ) : null}

          {isSelectedTierAlreadyOwned ? (
            <div className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50/80 to-white p-6 text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-emerald-600 text-xl font-bold text-white shadow-sm">
                ✓
              </div>
              <h2 className="mt-4 text-2xl font-bold text-emerald-950">
                Bạn đang sở hữu gói {PLAN_CONFIGS[currentTier].name}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-emerald-900/80">
                Hạn mức hiện tại: tối đa {PLAN_CONFIGS[currentTier].maxInvitations}{" "}
                thiệp · thời hạn {PLAN_CONFIGS[currentTier].retentionLabel} ·{" "}
                {PLAN_CONFIGS[currentTier].maxRsvpsPerInvitation === null
                  ? "phản hồi không giới hạn"
                  : `tối đa ${PLAN_CONFIGS[currentTier].maxRsvpsPerInvitation} phản hồi/thiệp`}
                .
              </p>
              {profile?.upgraded_at ? (
                <p className="mt-2 text-xs font-medium text-emerald-800/80">
                  Thời gian kích hoạt: {formatDateTime(profile.upgraded_at)}
                </p>
              ) : null}
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  className="inline-flex min-h-11 items-center justify-center rounded-full bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
                  data-gsap-btn="primary"
                  href="/tao-thiep/tu-tao"
                >
                  Tự tạo thiệp ngay
                </Link>
                <Link
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-emerald-300 bg-white px-6 py-2.5 text-sm font-semibold text-emerald-900 transition-colors hover:bg-emerald-50"
                  data-gsap-btn="light"
                  href="/thiep-cua-toi"
                >
                  Vào Thiệp của tôi
                </Link>
              </div>
            </div>
          ) : activeTx &&
            normalizePlanTier(activeTx.plan_tier) === selectedTier &&
            bank &&
            qrDataUrl ? (
            <div className="grid gap-8 md:grid-cols-[280px_1fr] md:items-start">
              <div className="flex flex-col items-center">
                <div className="relative w-full max-w-[270px] overflow-hidden rounded-3xl border border-sage-100 bg-white p-4 text-center shadow-[0_10px_30px_rgba(34,58,48,0.08)]">
                  <div className="mb-2 flex items-center justify-between text-xs font-semibold">
                    <span className="text-sage-800">VietQR · {bank.bankName}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 tabular-nums ${
                        isExpiredOnClient
                          ? "bg-stone-100 text-stone-600"
                          : remainingMs <= 60_000
                            ? "bg-red-100 text-red-700"
                            : "bg-sage-50 text-sage-700"
                      }`}
                    >
                      {formatCountdown(remainingMs)}
                    </span>
                  </div>

                  <div className="relative mx-auto aspect-square w-full overflow-hidden rounded-2xl bg-white p-2 ring-1 ring-sage-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      alt={`Mã QR chuyển khoản đơn ${activeTx.order_code}`}
                      className={`size-full object-contain transition ${
                        isExpiredOnClient ? "opacity-20 blur-sm" : ""
                      }`}
                      src={qrDataUrl}
                    />
                    {isExpiredOnClient ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/75 p-4 text-center">
                        <p className="text-sm font-bold text-sage-950">
                          Mã QR đã hết hạn
                        </p>
                        <p className="mt-1 text-xs text-sage-950/70">
                          Mã chỉ có hiệu lực trong 10 phút. Vui lòng tạo mã mới.
                        </p>
                      </div>
                    ) : null}
                  </div>

                  <p className="mt-3 text-xs text-sage-950/65">
                    Mã đơn ({selectedPlan.name}):{" "}
                    <span className="font-mono font-bold text-sage-950">
                      {activeTx.order_code}
                    </span>
                  </p>
                </div>

                <button
                  className="mt-4 inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full border border-sage-200 bg-white px-5 py-2 text-xs font-semibold text-sage-900 transition-colors hover:bg-sage-50 disabled:opacity-60"
                  data-gsap-btn="light"
                  disabled={creating}
                  onClick={() => handleCreateQr(true, selectedTier)}
                  type="button"
                >
                  {creating ? "Đang tạo mã mới..." : "Tạo mã QR mới"}
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <h2 className="text-lg font-semibold text-sage-950">
                    Quét mã bằng ứng dụng ngân hàng
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-sage-950/70">
                    Vui lòng chuyển{" "}
                    <strong className="text-sage-950">
                      đúng chính xác {formatVnd(activeTx.amount)}
                    </strong>{" "}
                    và giữ nguyên nội dung mã đơn. Giao dịch thiếu hoặc sai số
                    tiền sẽ không được tự động nâng cấp.
                  </p>
                </div>

                <dl className="space-y-2.5 text-sm">
                  <CopyField
                    copied={copiedField === "bank"}
                    label="Ngân hàng"
                    onCopy={() => copyValue("bank", bank.bankName)}
                    value={bank.bankName}
                  />
                  <CopyField
                    copied={copiedField === "account"}
                    label="Số tài khoản"
                    mono
                    onCopy={() => copyValue("account", bank.accountNumber)}
                    value={bank.accountNumber}
                  />
                  {bank.accountName ? (
                    <div className="flex items-center justify-between rounded-2xl border border-sage-100 bg-[#faf8f4] px-4 py-3">
                      <dt className="text-sage-950/65">Chủ tài khoản</dt>
                      <dd className="font-semibold text-sage-950">
                        {bank.accountName}
                      </dd>
                    </div>
                  ) : null}
                  <CopyField
                    copied={copiedField === "amount"}
                    label="Số tiền chính xác"
                    onCopy={() => copyValue("amount", String(activeTx.amount))}
                    value={formatVnd(activeTx.amount)}
                  />
                  <CopyField
                    copied={copiedField === "code"}
                    label="Nội dung CK"
                    mono
                    onCopy={() => copyValue("code", activeTx.order_code)}
                    value={activeTx.order_code}
                  />
                </dl>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-sage-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sage-800 disabled:opacity-60"
                    data-gsap-btn="primary"
                    disabled={checking}
                    onClick={handleManualCheck}
                    type="button"
                  >
                    {checking
                      ? "Đang kiểm tra..."
                      : "Kiểm tra trạng thái thanh toán"}
                  </button>
                  <span className="text-xs text-sage-950/60">
                    Hệ thống tự kích hoạt sau khi nhận đủ đúng số tiền.
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <p className="text-sm leading-6 text-sage-950/75">
                Bấm nút bên dưới để tạo mã VietQR thanh toán riêng cho{" "}
                <strong className="text-sage-950">
                  Gói {selectedPlan.name} ({selectedPlan.priceFormatted})
                </strong>
                . Mã có hiệu lực trong vòng 10 phút và chỉ kích hoạt khi nhận đủ
                đúng chính xác {selectedPlan.priceFormatted}.
              </p>
              <button
                className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full bg-sage-700 px-7 py-3 text-sm font-semibold text-white shadow-[0_10px_25px_rgba(47,85,67,0.22)] transition-colors hover:bg-sage-800 disabled:opacity-60"
                data-gsap-btn="primary"
                disabled={creating}
                onClick={() => handleCreateQr(true, selectedTier)}
                type="button"
              >
                {creating
                  ? "Đang tạo mã QR..."
                  : `Tạo mã QR gói ${selectedPlan.name} (${selectedPlan.priceFormatted})`}
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="rounded-[2rem] border border-sage-100 bg-white p-6 shadow-[0_8px_30px_rgba(34,58,48,0.04)] sm:p-8">
        <h2 className="text-lg font-semibold text-sage-950">
          Lịch sử giao dịch gần đây
        </h2>
        {transactions.length === 0 ? (
          <p className="mt-3 text-sm text-sage-950/65">
            Bạn chưa có giao dịch nào.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-sage-100 text-xs uppercase tracking-wider text-sage-950/55">
                  <th className="pb-3 font-semibold">Mã đơn</th>
                  <th className="pb-3 font-semibold">Gói</th>
                  <th className="pb-3 font-semibold">Số tiền</th>
                  <th className="pb-3 font-semibold">Trạng thái</th>
                  <th className="pb-3 font-semibold">Thời gian tạo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sage-100/70">
                {transactions.map((tx) => {
                  const badge = STATUS_BADGE[tx.status];
                  const txPlan = PLAN_CONFIGS[normalizePlanTier(tx.plan_tier)];
                  return (
                    <tr key={tx.id}>
                      <td className="py-3 font-mono font-semibold text-sage-950">
                        {tx.order_code}
                      </td>
                      <td className="py-3 font-medium text-sage-900">
                        {txPlan.name}
                      </td>
                      <td className="py-3 font-medium text-sage-950">
                        {formatVnd(tx.amount)}
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3 text-xs text-sage-950/65">
                        {formatDateTime(tx.created_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function CopyField({
  copied,
  label,
  mono = false,
  onCopy,
  value,
}: {
  copied: boolean;
  label: string;
  mono?: boolean;
  onCopy: () => void;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-sage-100 bg-[#faf8f4] px-4 py-3">
      <dt className="text-sage-950/65">{label}</dt>
      <dd className="flex items-center gap-2.5">
        <span
          className={`font-semibold text-sage-950 ${mono ? "font-mono" : ""}`}
        >
          {value}
        </span>
        <button
          className="rounded-full border border-sage-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-sage-800 transition-colors hover:bg-sage-50"
          onClick={onCopy}
          type="button"
        >
          {copied ? "Đã chép" : "Sao chép"}
        </button>
      </dd>
    </div>
  );
}
