import type { Metadata } from "next";
import Link from "next/link";
import { InteriorHeading } from "@/components/interior-heading";
import { MyInvitationsDashboard } from "@/components/invitations/my-invitations-dashboard";

export const metadata: Metadata = {
  description:
    "Quản lý thiệp mời đã lưu, theo dõi hạn còn lại, bật tắt link chia sẻ và xem phản hồi của khách mời.",
  robots: { follow: false, index: false },
  title: "Thiệp của tôi",
};

export default function MyInvitationsPage() {
  return (
    <main>
      <InteriorHeading
        action={
          <Link
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-sage-950 shadow-sm transition-colors hover:bg-peach-50"
            data-gsap-btn="light"
            href="/mau"
          >
            <span data-gsap-plus="true">+</span>
            <span>Tạo thiệp mới</span>
          </Link>
        }
        description="Quản lý bản nháp, hạn lưu trữ còn lại, link chia sẻ và phản hồi của khách mời."
        title="Thiệp của tôi"
      />

      <section className="mx-auto max-w-6xl px-5 pb-16 pt-10 sm:px-8 sm:pb-24 sm:pt-12">
        <MyInvitationsDashboard />
      </section>
    </main>
  );
}
