import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { InteriorHeading } from "@/components/interior-heading";
import { contactInfo } from "@/lib/site-navigation";

export const metadata: Metadata = {
  alternates: {
    canonical: "/lien-he",
  },
  description:
    "Liên hệ hỗ trợ tạo thiệp mời sinh nhật online, gắn bản đồ Google Maps, thanh toán nâng cấp hoặc đặt thiết kế thiệp riêng tại LiveBday.",
  openGraph: {
    description:
      "Thông tin liên hệ, Zalo, email và biểu mẫu hỗ trợ khách hàng của LiveBday.",
    title: "Liên hệ & Hỗ trợ | LiveBday",
    url: "/lien-he",
  },
  title: "Liên hệ",
};

const SUPPORT_NOTES = [
  "Tên mẫu thiệp hoặc đường link thiệp bạn đang chỉnh sửa (nếu có).",
  "Nội dung cần hỗ trợ: đổi bố cục, thêm thông tin tiệc hoặc tư vấn thiết kế riêng.",
  "Số Zalo hoặc email để đội ngũ phản hồi nhanh nhất.",
];

export default function ContactPage() {
  return (
    <main>
      <InteriorHeading
        action={
          <Link
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-2.5 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20"
            data-gsap-btn="soft"
            href="/mau"
          >
            <span>Xem mẫu thiệp</span>
            <span aria-hidden="true" data-gsap-arrow="true">
              &rarr;
            </span>
          </Link>
        }
        description="Cần trợ giúp khi tạo thiệp, gắn bản đồ, chia sẻ link cho khách mời hoặc đặt thiết kế theo chủ đề riêng?"
        title="Liên hệ với LiveBday"
      />

      <section className="mx-auto max-w-6xl px-5 pb-16 pt-10 sm:px-8 sm:pb-24 sm:pt-12">
        <div className="grid items-start gap-8 lg:grid-cols-[0.88fr_1.12fr] lg:gap-10">
          <div className="space-y-6">
            <div className="rounded-3xl border border-sage-100 bg-white p-6 shadow-[0_8px_30px_rgba(34,58,48,0.04)] sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sage-700">
                Thông tin trực tiếp
              </p>
              <h2 className="mt-2 text-xl font-semibold text-sage-950">
                Kênh hỗ trợ
              </h2>

              <dl className="mt-5 space-y-4 text-sm">
                <div className="rounded-2xl border border-sage-100 bg-[#faf8f4] p-4">
                  <dt className="text-xs font-medium text-sage-950/60">Email</dt>
                  <dd className="mt-1 font-semibold text-sage-950">
                    <a
                      className="hover:text-sage-700"
                      href={`mailto:${contactInfo.email}`}
                    >
                      {contactInfo.email}
                    </a>
                  </dd>
                </div>
                <div className="rounded-2xl border border-sage-100 bg-[#faf8f4] p-4">
                  <dt className="text-xs font-medium text-sage-950/60">
                    Hotline / Zalo
                  </dt>
                  <dd className="mt-1 font-semibold text-sage-950">
                    <a
                      className="hover:text-sage-700"
                      href={`tel:${contactInfo.phone.replace(/\s+/g, "")}`}
                    >
                      {contactInfo.phone}
                    </a>
                  </dd>
                </div>
                <div className="rounded-2xl border border-sage-100 bg-[#faf8f4] p-4">
                  <dt className="text-xs font-medium text-sage-950/60">
                    Thời gian hỗ trợ
                  </dt>
                  <dd className="mt-1 font-semibold text-sage-950">
                    {contactInfo.hours}
                  </dd>
                </div>
                <div className="rounded-2xl border border-sage-100 bg-[#faf8f4] p-4">
                  <dt className="text-xs font-medium text-sage-950/60">
                    Địa chỉ
                  </dt>
                  <dd className="mt-1 font-semibold text-sage-950">
                    {contactInfo.address}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-3xl border border-sage-100 bg-gradient-to-br from-sage-50 to-white p-6">
              <h3 className="text-sm font-semibold text-sage-950">
                Để được hỗ trợ nhanh hơn, bạn có thể ghi chú:
              </h3>
              <ul className="mt-3 space-y-2 text-xs leading-5 text-sage-950/75">
                {SUPPORT_NOTES.map((note) => (
                  <li className="flex items-start gap-2" key={note}>
                    <span
                      aria-hidden="true"
                      className="mt-1.5 size-1.5 shrink-0 rounded-full bg-peach-500"
                    />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <ContactForm />
        </div>
      </section>
    </main>
  );
}
