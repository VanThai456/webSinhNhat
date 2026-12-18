import type { Metadata } from "next";
import Link from "next/link";
import { GsapStaggerGroup } from "@/components/gsap-stagger-group";
import { InteriorHeading } from "@/components/interior-heading";
import { JsonLd } from "@/components/json-ld";
import { PricingPlansSection } from "@/components/pricing-plans-section";

export const metadata: Metadata = {
  alternates: {
    canonical: "/bang-gia",
  },
  description:
    "Bảng giá tạo thiệp mời sinh nhật online LiveBday: Gói Free (0đ, 1 tuần), Gói Basic (49.000 đ, 2 tháng) và Gói Pro (99.000 đ, 1 năm, phản hồi không giới hạn).",
  openGraph: {
    description:
      "So sánh quyền lợi gói Free, Basic (49k) và Pro (99k) để tạo và chia sẻ thiệp mời sinh nhật trực tuyến.",
    title: "Bảng giá gói Free, Basic (49k) & Pro (99k) | LiveBday",
    url: "/bang-gia",
  },
  title: "Bảng giá gói tạo thiệp",
};

const INCLUDED_FEATURES = [
  "Hiển thị đẹp trên cả điện thoại lẫn máy tính",
  "Nhúng bản đồ Google Maps & lưu lịch sự kiện",
  "Lịch tháng mini làm nổi bật ngày tổ chức",
  "Nhạc nền sinh nhật bật/tắt linh hoạt",
];

const PRICING_FAQS = [
  {
    answer:
      "Gói Free cho phép bạn tạo 1 thiệp từ mẫu có sẵn (thời hạn 1 tuần), chỉnh ảnh/chữ và nhận tối đa 10 phản hồi thật từ khách mời trước khi quyết định nâng cấp.",
    question: "Gói Free dùng được những gì và lưu giữ bao lâu?",
  },
  {
    answer:
      "Sau khi chuyển khoản đúng chính xác số tiền của gói (49.000 ₫ cho Basic hoặc 99.000 ₫ cho Pro) và đúng mã đơn, hệ thống tự động nâng cấp tài khoản và gia hạn các thiệp đang có.",
    question: "Thanh toán ngân hàng được kích hoạt như thế nào?",
  },
  {
    answer:
      "Sau khi hết hạn (1 tuần với Free, 2 tháng với Basic, 1 năm với Pro), thiệp và ảnh đính kèm sẽ tự động được xóa khỏi cơ sở dữ liệu để giải phóng dung lượng và lượt tạo thiệp mới.",
    question: "Khi thiệp hết thời hạn lưu giữ sẽ ra sao?",
  },
];

export default function PricingPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: PRICING_FAQS.map((faq) => ({
      "@type": "Question",
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
      name: faq.question,
    })),
  };

  return (
    <main>
      <JsonLd data={faqJsonLd} />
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
        description="Lựa chọn linh hoạt giữa gói Free dùng thử, gói Basic cho tiệc gia đình và gói Pro đầy đủ quyền lợi."
        title="Chi phí rõ ràng, dễ lựa chọn"
      />

      <section className="mx-auto max-w-6xl px-5 pb-16 pt-10 sm:px-8 sm:pb-24 sm:pt-12">
        <PricingPlansSection />

        <div className="mt-12 rounded-[2rem] border border-sage-100 bg-white p-6 shadow-[0_8px_30px_rgba(34,58,48,0.04)] sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sage-700">
            Tiêu chuẩn có sẵn
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-lora)] text-2xl font-bold tracking-tight text-sage-950">
            Đi kèm trên mỗi tấm thiệp
          </h2>
          <GsapStaggerGroup
            className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
            stagger={0.06}
          >
            {INCLUDED_FEATURES.map((item) => (
              <div
                className="flex items-center gap-2.5 rounded-2xl border border-sage-100 bg-[#faf8f4] px-4 py-3 text-sm font-medium text-sage-950"
                data-gsap-item="true"
                key={item}
              >
                <span
                  aria-hidden="true"
                  className="size-2 shrink-0 rounded-full bg-peach-500"
                />
                <span>{item}</span>
              </div>
            ))}
          </GsapStaggerGroup>
        </div>

        <GsapStaggerGroup className="mt-10 grid gap-5 md:grid-cols-3" stagger={0.08}>
          {PRICING_FAQS.map((faq) => (
            <article
              className="rounded-3xl border border-sage-100 bg-white p-6 shadow-[0_6px_24px_rgba(34,58,48,0.03)]"
              data-gsap-item="true"
              key={faq.question}
            >
              <h3 className="font-semibold text-sage-950">{faq.question}</h3>
              <p className="mt-2 text-sm leading-6 text-sage-950/70">
                {faq.answer}
              </p>
            </article>
          ))}
        </GsapStaggerGroup>
      </section>
    </main>
  );
}
