import type { Metadata } from "next";
import Link from "next/link";
import { advancedPlanOriginalPrice, advancedPlanPrice } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Bảng giá | Thiệp Mời",
  description: "Xem các gói tạo và chia sẻ thiệp mời sinh nhật.",
};

const pricingPlans = [
  {
    ctaHref: "/mau",
    ctaLabel: "Dùng thử ngay",
    description: "Phù hợp để trải nghiệm nhanh các mẫu thiệp minh họa và xem trước nội dung.",
    features: [
      "Xem toàn bộ danh mục theo độ tuổi",
      "Chỉnh sửa thông tin và xem trước trực tiếp",
      "Không giới hạn số lần thử mẫu",
    ],
    highlighted: false,
    name: "Cơ bản",
    price: "Miễn phí",
    subtitle: "Trải nghiệm tạo thiệp",
  },
  {
    ctaHref: "/thanh-toan",
    ctaLabel: "Chọn gói Nâng cao",
    description: "Dành cho buổi tiệc cần link chia sẻ riêng, lưu trữ và theo dõi khách mời.",
    features: [
      "Bao gồm toàn bộ tính năng gói Cơ bản",
      "Lưu thiệp và tạo liên kết chia sẻ riêng (dự kiến)",
      "Thu thập xác nhận tham dự RSVP (dự kiến)",
    ],
    highlighted: true,
    name: "Nâng cao",
    price: advancedPlanPrice,
    originalPrice: advancedPlanOriginalPrice,
    subtitle: "Phổ biến cho tiệc gia đình",
  },
  {
    ctaHref: "/lien-he",
    ctaLabel: "Liên hệ tư vấn",
    description: "Thiết kế giao diện, câu chữ và bố cục theo chủ đề riêng của sự kiện.",
    features: [
      "Thiết kế theo concept sinh nhật riêng",
      "Hỗ trợ chỉnh sửa nội dung và bố cục",
      "Tư vấn trực tiếp qua email hoặc Zalo",
    ],
    highlighted: false,
    name: "Thiết kế riêng",
    price: "Liên hệ",
    subtitle: "Theo yêu cầu sự kiện",
  },
];

export default function PricingPage() {
  return (
    <main>
      <section className="mx-auto max-w-6xl px-5 pb-16 pt-12 sm:px-8 sm:pb-24 sm:pt-16">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-rose-700">
          Bảng giá
        </p>
        <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-rose-950 sm:text-5xl">
          Lựa chọn gói phù hợp cho ngày vui của bạn
        </h1>
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {pricingPlans.map((plan) => (
            <article
              className={`flex flex-col rounded-3xl border p-7 shadow-[0_8px_30px_rgba(115,45,67,0.05)] ${
                plan.highlighted
                  ? "border-rose-300 bg-rose-50/70"
                  : "border-rose-100 bg-white"
              }`}
              key={plan.name}
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold uppercase tracking-[0.14em] text-rose-700">
                  {plan.name}
                </p>
                {plan.highlighted ? (
                  <span className="rounded-full bg-rose-700 px-3 py-1 text-xs font-semibold text-white">
                    Đề xuất
                  </span>
                ) : null}
              </div>

              <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <p className="text-3xl font-semibold tracking-tight text-rose-950">
                  {plan.originalPrice && <span className="sr-only">Giá ưu đãi </span>}
                  {plan.price}
                </p>
                {plan.originalPrice && (
                  <p className="text-sm font-medium text-rose-950/65">
                    <span className="sr-only">Giá gốc </span>
                    <del>{plan.originalPrice}</del>
                  </p>
                )}
              </div>
              <p className="mt-1 text-sm font-medium text-rose-950/60">
                {plan.subtitle}
              </p>
              <p className="mt-4 text-sm leading-6 text-rose-950/70">
                {plan.description}
              </p>

              <ul className="mt-6 flex-1 space-y-3 border-t border-rose-100 pt-6 text-sm text-rose-950/80">
                {plan.features.map((feature) => (
                  <li className="flex items-start gap-2.5" key={feature}>
                    <span
                      aria-hidden="true"
                      className="mt-1 size-2 shrink-0 rounded-full bg-rose-600"
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Link
                className={`mt-8 inline-flex min-h-11 items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                  plan.highlighted
                    ? "bg-rose-700 text-white hover:bg-rose-800"
                    : "border border-rose-200 bg-white text-rose-900 hover:bg-rose-50"
                }`}
                href={plan.ctaHref}
              >
                {plan.ctaLabel}
              </Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

