import type { Metadata } from "next";
import Link from "next/link";
import { MyInvitationsDashboard } from "@/components/invitations/my-invitations-dashboard";

export const metadata: Metadata = {
  title: "Thiệp của tôi | Thiệp Mời",
  description:
    "Quản lý thiệp mời đã lưu, bật tắt link chia sẻ và theo dõi danh sách khách RSVP.",
};

export default function MyInvitationsPage() {
  return (
    <main>
      <section className="mx-auto max-w-6xl px-5 pb-16 pt-10 sm:px-8 sm:pb-24 sm:pt-14">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-rose-700">
              Quản lý cá nhân
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-rose-950 sm:text-5xl">
              Thiệp của tôi
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-rose-950/70">
              Xem lại thiệp đã tạo, chỉnh sửa nội dung, bật hoặc tạm tắt link
              chia sẻ công khai và kiểm tra danh sách RSVP riêng tư.
            </p>
          </div>

          <Link
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-rose-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-800"
            href="/mau"
          >
            + Tạo thiệp mới
          </Link>
        </div>

        <div className="mt-8">
          <MyInvitationsDashboard />
        </div>
      </section>
    </main>
  );
}

