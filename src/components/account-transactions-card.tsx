"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getPlanLimits, normalizePlanTier } from "@/lib/plans";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type AccountTransactionRow = {
  amount: number;
  created_at: string;
  id: string;
  order_code: string;
  paid_at: string | null;
  plan_tier: string;
  status: string;
};

const STATUS_BADGE_MAP: Record<
  string,
  { className: string; label: string }
> = {
  paid: {
    className: "border-emerald-200 bg-emerald-50 text-emerald-800",
    label: "Đã thanh toán",
  },
  pending: {
    className: "border-amber-200 bg-amber-50 text-amber-800",
    label: "Chờ thanh toán",
  },
  expired: {
    className: "border-sage-200 bg-sage-50 text-sage-700",
    label: "Hết hạn",
  },
  failed: {
    className: "border-red-200 bg-red-50 text-red-700",
    label: "Thất bại",
  },
  refunded: {
    className: "border-sky-200 bg-sky-50 text-sky-800",
    label: "Đã hoàn tiền",
  },
};

function formatCurrency(amount: number): string {
  return `${new Intl.NumberFormat("vi-VN").format(amount)} ₫`;
}

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("vi-VN", {
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function AccountTransactionsCard({
  compact = false,
  userId,
}: {
  compact?: boolean;
  userId: string;
}) {
  const [rows, setRows] = useState<AccountTransactionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase || !userId) {
      return;
    }

    let active = true;

    const loadTransactions = async () => {
      try {
        await supabase.rpc("expire_my_pending_transactions");
      } catch {
        // Không chặn hiển thị nếu RPC hết hạn gặp sự cố mạng
      }

      const { data, error: queryError } = await supabase
        .from("transactions")
        .select("id, order_code, plan_tier, amount, status, created_at, paid_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(5);

      if (!active) return;

      if (queryError) {
        setError("Không thể tải lịch sử giao dịch.");
      } else {
        setRows((data ?? []) as AccountTransactionRow[]);
      }
      setLoading(false);
    };

    void loadTransactions();

    return () => {
      active = false;
    };
  }, [userId]);

  return (
    <div
      className={`rounded-2xl border border-sage-100 bg-[#faf8f4] text-left ${
        compact ? "mt-4 p-4" : "p-5"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-sage-800">
          Lịch sử giao dịch gần đây
        </h3>
        <Link
          className="text-xs font-semibold text-sage-700 hover:text-sage-900 hover:underline"
          href="/thanh-toan"
        >
          Trang thanh toán &rarr;
        </Link>
      </div>

      {loading ? (
        <p className="mt-2.5 text-xs text-sage-950/60">
          Đang tải lịch sử giao dịch...
        </p>
      ) : error ? (
        <p className="mt-2.5 text-xs text-red-700">{error}</p>
      ) : rows.length === 0 ? (
        <p className="mt-2.5 text-xs text-sage-950/60">
          Bạn chưa có giao dịch nâng cấp gói nào.
        </p>
      ) : (
        <ul className="mt-3 space-y-2 border-t border-sage-100 pt-3">
          {rows.map((tx) => {
            const plan = getPlanLimits(normalizePlanTier(tx.plan_tier));
            const statusInfo = STATUS_BADGE_MAP[tx.status] ?? {
              className: "border-sage-200 bg-white text-sage-700",
              label: tx.status,
            };

            return (
              <li
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sage-100 bg-white px-3 py-2 text-xs"
                key={tx.id}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <code className="font-semibold text-sage-950">
                      {tx.order_code}
                    </code>
                    <span className="text-sage-950/50">·</span>
                    <span className="font-medium text-sage-900">
                      Gói {plan.name}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-sage-950/55">
                    {formatDateTime(tx.paid_at || tx.created_at)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sage-950">
                    {formatCurrency(tx.amount)}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusInfo.className}`}
                  >
                    {statusInfo.label}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
