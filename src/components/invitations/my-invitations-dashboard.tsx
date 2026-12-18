"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AccountTransactionsCard } from "@/components/account-transactions-card";
import { useAuth } from "@/components/auth-provider";
import { categories } from "@/lib/invitation-catalog";
import {
  deleteInvitation,
  deleteRsvpRecord,
  fetchInvitationRsvps,
  fetchMyInvitations,
  updateInvitationStatus,
  type InvitationStatus,
  type RsvpRecord,
  type SavedInvitation,
} from "@/lib/invitations-repo";
import {
  formatRemainingTime,
  getPlanLimits,
  normalizePlanTier,
} from "@/lib/plans";

export function MyInvitationsDashboard() {
  const { isConfigured, isLoading: isAuthLoading, user } = useAuth();
  const [invitations, setInvitations] = useState<SavedInvitation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [openRsvpId, setOpenRsvpId] = useState<string | null>(null);
  const [rsvpsByInvitation, setRsvpsByInvitation] = useState<
    Record<string, RsvpRecord[]>
  >({});
  const [loadingRsvpId, setLoadingRsvpId] = useState<string | null>(null);
  const [showTransactions, setShowTransactions] = useState(false);
  const [nowMs, setNowMs] = useState<number | null>(null);

  const planTier = normalizePlanTier(user?.planTier);
  const planLimits = getPlanLimits(planTier);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (isAuthLoading) {
      return;
    }

    if (!isConfigured || !user) {
      return;
    }

    let active = true;
    fetchMyInvitations()
      .then((rows) => {
        if (!active) {
          return;
        }
        setInvitations(rows);
        setNowMs(Date.now());
        setIsLoading(false);
      })
      .catch((err) => {
        if (!active) {
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : "Không thể tải danh sách thiệp.",
        );
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isAuthLoading, isConfigured, user]);

  async function handleCopyLink(invitation: SavedInvitation) {
    const url = `${window.location.origin}/thiep/${invitation.slug}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(invitation.id);
    window.setTimeout(() => {
      setCopiedId((current) => (current === invitation.id ? null : current));
    }, 2200);
  }

  async function handleToggleStatus(invitation: SavedInvitation) {
    const nextStatus: InvitationStatus =
      invitation.status === "published" ? "disabled" : "published";

    setBusyId(invitation.id);
    setError("");

    try {
      const updated = await updateInvitationStatus(invitation.id, nextStatus);
      setInvitations((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Không thể cập nhật trạng thái link.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteInvitation(invitation: SavedInvitation) {
    setBusyId(invitation.id);
    setError("");

    try {
      await deleteInvitation(invitation.id);
      setInvitations((prev) => prev.filter((item) => item.id !== invitation.id));
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể xóa thiệp.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleRsvpPanel(invitationId: string) {
    if (openRsvpId === invitationId) {
      setOpenRsvpId(null);
      return;
    }

    setOpenRsvpId(invitationId);

    if (rsvpsByInvitation[invitationId]) {
      return;
    }

    setLoadingRsvpId(invitationId);
    try {
      const rows = await fetchInvitationRsvps(invitationId);
      setRsvpsByInvitation((prev) => ({ ...prev, [invitationId]: rows }));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Không thể tải danh sách phản hồi.",
      );
    } finally {
      setLoadingRsvpId(null);
    }
  }

  async function handleDeleteRsvp(invitationId: string, rsvpId: string) {
    try {
      await deleteRsvpRecord(rsvpId);
      setRsvpsByInvitation((prev) => ({
        ...prev,
        [invitationId]: (prev[invitationId] ?? []).filter(
          (item) => item.id !== rsvpId,
        ),
      }));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Không thể xóa phản hồi này.",
      );
    }
  }

  if (isAuthLoading) {
    return (
      <div className="rounded-3xl border border-sage-100 bg-white p-8 text-center text-sm text-sage-700">
        Đang kiểm tra tài khoản...
      </div>
    );
  }

  if (!isConfigured) {
    return (
      <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 text-sm leading-6 text-amber-950 sm:p-8">
        <h2 className="text-xl font-semibold">
          Cần cấu hình Supabase để dùng &ldquo;Thiệp của tôi&rdquo;
        </h2>
        <p className="mt-2">
          Hệ thống đã cài sẵn kết nối Supabase. Bạn chỉ cần hoàn tất 3 bước sau
          để lưu thiệp, tải ảnh và nhận phản hồi thật:
        </p>
        <ol className="mt-4 list-decimal space-y-2 pl-5">
          <li>
            Tạo project trên Supabase, mở <strong>SQL Editor</strong> và chạy
            toàn bộ nội dung file <code>supabase/schema.sql</code>.
          </li>
          <li>
            Sao chép <code>.env.example</code> thành <code>.env.local</code> rồi
            điền <code>NEXT_PUBLIC_SUPABASE_URL</code> và{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>.
          </li>
          <li>
            (Tùy chọn) Bật nhà cung cấp <strong>Google</strong> trong{" "}
            <em>Authentication &rarr; Providers</em> và thêm{" "}
            <code>http://localhost:3000/auth/callback</code> vào Redirect URLs.
          </li>
        </ol>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-3xl border border-sage-100 bg-white p-8 text-center shadow-[0_8px_30px_rgba(34,58,48,0.04)]">
        <h2 className="text-2xl font-semibold text-sage-950">
          Bạn chưa đăng nhập
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-sage-950/70">
          Hãy đăng nhập bằng Google hoặc Email để xem danh sách thiệp đã tạo,
          theo dõi hạn còn lại, bật/tắt đường link chia sẻ và xem phản hồi của
          khách mời.
        </p>
        <Link
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-sage-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sage-800"
          data-gsap-btn="primary"
          href="/dang-nhap?redirect=/thiep-cua-toi"
        >
          Đăng nhập ngay
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Thanh tóm tắt gói & hạn mức hiện tại */}
      <div className="flex flex-col gap-4 rounded-3xl border border-sage-200/80 bg-gradient-to-r from-sage-50 via-white to-peach-50/70 p-5 shadow-[0_8px_28px_rgba(34,58,48,0.04)] sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-sage-800 px-3 py-0.5 text-xs font-semibold text-white">
              Gói {planLimits.name}
            </span>
            <span className="text-xs font-medium text-sage-900">
              Đã tạo{" "}
              <strong>
                {invitations.length}/{planLimits.maxInvitations}
              </strong>{" "}
              thiệp
            </span>
            <span className="text-xs text-sage-950/60">
              · Hạn lưu: <strong>{planLimits.retentionLabel}</strong> / thiệp
            </span>
            <span className="text-xs text-sage-950/60">
              · Phản hồi:{" "}
              <strong>
                {planLimits.maxRsvpsPerInvitation === null
                  ? "Không giới hạn"
                  : `tối đa ${planLimits.maxRsvpsPerInvitation} lượt`}
              </strong>
            </span>
          </div>
          <p className="text-xs text-sage-950/70">
            Thiệp hết thời hạn sẽ tự động bị xóa khỏi hệ thống để giải phóng
            lượt tạo mới.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full border border-sage-200 bg-white px-4 py-2 text-xs font-semibold text-sage-900 transition hover:bg-sage-50"
            data-gsap-btn="light"
            onClick={() => setShowTransactions((prev) => !prev)}
            type="button"
          >
            {showTransactions ? "Ẩn lịch sử giao dịch" : "Lịch sử giao dịch"}
          </button>

          {planTier !== "pro" ? (
            <Link
              className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-full bg-peach-500 px-5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-peach-600"
              data-gsap-btn="primary"
              href={
                planTier === "free"
                  ? "/bang-gia"
                  : "/thanh-toan?goi=pro"
              }
            >
              {planTier === "free"
                ? "Nâng cấp Basic (49k) / Pro (99k)"
                : "Nâng cấp lên Pro (99k)"}
            </Link>
          ) : (
            <span className="inline-flex shrink-0 items-center rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800">
              Đang ở gói cao nhất ✓
            </span>
          )}
        </div>
      </div>

      {showTransactions ? <AccountTransactionsCard userId={user.id} /> : null}

      {error ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
          {error}
        </p>
      ) : null}

      {isLoading ? (
        <div className="rounded-3xl border border-sage-100 bg-white p-8 text-center text-sm text-sage-700">
          Đang tải danh sách thiệp của bạn...
        </div>
      ) : invitations.length === 0 ? (
        <div className="rounded-3xl border border-sage-100 bg-white p-8 text-center shadow-[0_8px_30px_rgba(34,58,48,0.04)] sm:p-10">
          <h2 className="text-xl font-semibold text-sage-950">
            Bạn chưa có tấm thiệp nào được lưu
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-sage-950/70">
            Hãy chọn một mẫu có sẵn{planLimits.canUseCustomTemplate ? " hoặc tự phối thiết kế từ đầu" : ""}, sau đó bấm{" "}
            <strong>Lưu &amp; Xuất bản</strong>.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-sage-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sage-800"
              data-gsap-btn="primary"
              href="/mau"
            >
              Xem mẫu thiệp
            </Link>
            {planLimits.canUseCustomTemplate ? (
              <Link
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-sage-200 bg-white px-6 py-2.5 text-sm font-semibold text-sage-900 transition-colors hover:bg-sage-50"
                data-gsap-btn="light"
                href="/tao-thiep/tu-tao"
              >
                Tự phối thiệp từ đầu
              </Link>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {invitations.map((invitation) => {
            const category = categories.find(
              (item) => item.slug === invitation.category_slug,
            );
            const rsvps = rsvpsByInvitation[invitation.id] ?? [];
            const attending = rsvps.filter((item) => item.attending);
            const attendingGuests = attending.reduce(
              (total, item) => total + 1 + item.companions,
              0,
            );
            const isRsvpOpen = openRsvpId === invitation.id;
            const remaining =
              nowMs !== null
                ? formatRemainingTime(invitation.expires_at, nowMs)
                : null;

            return (
              <article
                className="rounded-3xl border border-sage-100 bg-white p-5 shadow-[0_8px_30px_rgba(34,58,48,0.04)] sm:p-6"
                key={invitation.id}
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={invitation.status} />
                      {remaining ? (
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                            remaining.isExpiringSoon
                              ? "border-amber-200 bg-amber-50 text-amber-800"
                              : "border-sage-200 bg-[#faf8f4] text-sage-800"
                          }`}
                          title={
                            remaining.expiresAtText
                              ? `Hết hạn lúc ${remaining.expiresAtText}`
                              : undefined
                          }
                        >
                          Hạn còn lại: {remaining.label}
                        </span>
                      ) : null}
                      {category ? (
                        <span className="rounded-full bg-sage-50 px-3 py-1 text-xs font-medium text-sage-700">
                          {category.name} · {category.age}
                        </span>
                      ) : null}
                    </div>
                    <h2 className="mt-3 text-xl font-semibold text-sage-950">
                      {invitation.title}
                    </h2>
                    <p className="mt-1 break-all text-xs text-sage-950/65">
                      Link khách xem: <code>/thiep/{invitation.slug}</code>
                      {remaining?.expiresAtText ? (
                        <span className="ml-2 text-sage-950/50">
                          · Tự xóa lúc {remaining.expiresAtText}
                        </span>
                      ) : null}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                    <button
                      className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full bg-sage-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-sage-800"
                      data-gsap-btn="primary"
                      onClick={() => handleCopyLink(invitation)}
                      type="button"
                    >
                      {copiedId === invitation.id
                        ? "Đã sao chép link"
                        : "Sao chép link"}
                    </button>

                    <Link
                      className="inline-flex min-h-10 items-center justify-center rounded-full border border-sage-200 bg-white px-4 py-2 text-xs font-semibold text-sage-900 transition-colors hover:bg-sage-50"
                      href={`/thiep/${invitation.slug}`}
                      target="_blank"
                    >
                      Mở xem thiệp
                    </Link>

                    <Link
                      className="inline-flex min-h-10 items-center justify-center rounded-full border border-sage-200 bg-white px-4 py-2 text-xs font-semibold text-sage-900 transition-colors hover:bg-sage-50"
                      href={`/tao-thiep/${invitation.template_id}?id=${encodeURIComponent(
                        invitation.id,
                      )}`}
                    >
                      Chỉnh sửa
                    </Link>

                    <button
                      className="inline-flex min-h-10 items-center justify-center rounded-full border border-sage-200 bg-white px-4 py-2 text-xs font-semibold text-sage-900 transition-colors hover:bg-sage-50 disabled:opacity-60"
                      disabled={busyId === invitation.id}
                      onClick={() => handleToggleStatus(invitation)}
                      type="button"
                    >
                      {invitation.status === "published"
                        ? "Tạm tắt link"
                        : "Mở lại link"}
                    </button>

                    <button
                      className="inline-flex min-h-10 items-center justify-center rounded-full border border-sage-200 bg-sage-50/70 px-4 py-2 text-xs font-semibold text-sage-900 transition-colors hover:bg-sage-100"
                      onClick={() => handleToggleRsvpPanel(invitation.id)}
                      type="button"
                    >
                      {isRsvpOpen ? "Ẩn phản hồi" : "Xem phản hồi"}
                    </button>

                    {confirmDeleteId === invitation.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          className="inline-flex min-h-10 items-center justify-center rounded-full bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                          disabled={busyId === invitation.id}
                          onClick={() => handleDeleteInvitation(invitation)}
                          type="button"
                        >
                          Xác nhận xóa
                        </button>
                        <button
                          className="inline-flex min-h-10 items-center justify-center rounded-full border border-sage-200 px-3 py-2 text-xs font-medium text-sage-900 hover:bg-sage-50"
                          onClick={() => setConfirmDeleteId(null)}
                          type="button"
                        >
                          Hủy
                        </button>
                      </div>
                    ) : (
                      <button
                        className="inline-flex min-h-10 items-center justify-center rounded-full border border-peach-200 px-4 py-2 text-xs font-medium text-peach-700 transition-colors hover:bg-peach-50"
                        onClick={() => setConfirmDeleteId(invitation.id)}
                        type="button"
                      >
                        Xóa
                      </button>
                    )}
                  </div>
                </div>

                {isRsvpOpen ? (
                  <div className="mt-5 border-t border-sage-100 pt-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-sage-950">
                        Danh sách phản hồi khách mời (riêng tư)
                      </h3>
                      <div className="flex flex-wrap gap-2 text-xs">
                        <span className="rounded-full bg-emerald-50 px-3 py-1 font-medium text-emerald-800">
                          Dự kiến: {attendingGuests} khách
                        </span>
                        <span className="rounded-full bg-sage-50 px-3 py-1 font-medium text-sage-800">
                          {planLimits.maxRsvpsPerInvitation === null
                            ? `${rsvps.length} phản hồi`
                            : `${rsvps.length}/${planLimits.maxRsvpsPerInvitation} phản hồi`}{" "}
                          · {attending.length} xác nhận tham dự
                        </span>
                      </div>
                    </div>

                    {loadingRsvpId === invitation.id ? (
                      <p className="mt-3 text-xs text-sage-700">
                        Đang tải danh sách phản hồi...
                      </p>
                    ) : rsvps.length === 0 ? (
                      <p className="mt-3 text-xs text-sage-950/65">
                        Chưa có khách nào gửi phản hồi cho thiệp này.
                      </p>
                    ) : (
                      <ul className="mt-3 space-y-2">
                        {rsvps.map((rsvp) => (
                          <li
                            className="flex flex-col gap-2 rounded-2xl border border-sage-100 bg-sage-50/50 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                            key={rsvp.id}
                          >
                            <div>
                              <p className="font-semibold text-sage-950">
                                {rsvp.guest_name}{" "}
                                <span
                                  className={
                                    rsvp.attending
                                      ? "font-medium text-emerald-700"
                                      : "font-medium text-peach-700"
                                  }
                                >
                                  ·{" "}
                                  {rsvp.attending
                                    ? `Tham dự (${1 + rsvp.companions} người)`
                                    : "Không tham dự"}
                                </span>
                              </p>
                              {rsvp.note ? (
                                <p className="mt-1 text-sage-950/70">
                                  Ghi chú: {rsvp.note}
                                </p>
                              ) : null}
                            </div>
                            <button
                              className="self-start rounded-full border border-sage-200 bg-white px-3 py-1 text-[0.7rem] font-medium text-sage-800 hover:bg-sage-50 sm:self-center"
                              onClick={() =>
                                handleDeleteRsvp(invitation.id, rsvp.id)
                              }
                              type="button"
                            >
                              Xóa dòng
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: InvitationStatus }) {
  if (status === "published") {
    return (
      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
        Đang mở công khai
      </span>
    );
  }
  if (status === "disabled") {
    return (
      <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
        Đang tạm tắt link
      </span>
    );
  }
  return (
    <span className="rounded-full bg-peach-100 px-3 py-1 text-xs font-semibold text-peach-700">
      Bản nháp
    </span>
  );
}
