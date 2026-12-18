"use client";

import Link from "next/link";
import { useAuth } from "@/components/auth-provider";
import { GsapStaggerGroup } from "@/components/gsap-stagger-group";
import { getPlanLimits, normalizePlanTier, type PlanTier } from "@/lib/plans";
import {
  basicPlanOriginalPrice,
  basicPlanPrice,
  proPlanOriginalPrice,
  proPlanPrice,
} from "@/lib/pricing";

type PricingPlanCard = {
  ctaHref: string;
  ctaLabel: string;
  description: string;
  features: string[];
  highlighted: boolean;
  id: PlanTier;
  name: string;
  originalPrice?: string;
  price: string;
  subtitle: string;
};

const PRICING_PLANS: PricingPlanCard[] = [
  {
    ctaHref: "/mau",
    ctaLabel: "Dùng thử miễn phí",
    description:
      "Phù hợp để trải nghiệm mẫu thiệp có sẵn, xuất bản thử 1 thiệp dùng trong 1 tuần và nhận phản hồi từ khách mời.",
    features: [
      "Tạo tối đa 1 thiệp (dùng mẫu có sẵn, không tự tạo từ đầu)",
      "Thời hạn lưu giữ 1 tuần · tự động xóa khi hết hạn",
      "Nhận phản hồi khách mời thật tối đa 10 lượt",
      "Tải lên tối đa 3 ảnh kỷ niệm / thiệp",
      "Giữ nguyên các tiện ích mặc định của mẫu thiệp",
    ],
    highlighted: false,
    id: "free",
    name: "Free",
    price: "Miễn phí",
    subtitle: "Dùng thử · Hạn 1 tuần",
  },
  {
    ctaHref: "/thanh-toan?goi=basic",
    ctaLabel: "Chọn gói Basic",
    description:
      "Dành cho tiệc gia đình cần tạo nhiều thiệp hơn, tự phối từ đầu và tùy chỉnh đầy đủ các khối tiện ích.",
    features: [
      "Tạo & lưu tối đa 2 thiệp · Thời hạn lưu giữ 2 tháng",
      "Nhận phản hồi khách mời tối đa 100 lượt / thiệp",
      "Tải lên tối đa 10 ảnh kỷ niệm / thiệp",
      "Được tự tạo thiệp từ đầu & tùy chỉnh đầy đủ 5 tiện ích",
      "Mở hiệu ứng hạt, chuyển động & đầy đủ kho nhạc LiveBday",
    ],
    highlighted: false,
    id: "basic",
    name: "Basic",
    originalPrice: basicPlanOriginalPrice,
    price: basicPlanPrice,
    subtitle: "Phổ biến · Hạn 2 tháng",
  },
  {
    ctaHref: "/thanh-toan?goi=pro",
    ctaLabel: "Chọn gói Pro",
    description:
      "Gói cao cấp lưu giữ thiệp trọn 1 năm, phản hồi không giới hạn, tải nhạc riêng và bỏ nhãn LiveBday cuối thiệp.",
    features: [
      "Tạo & lưu tối đa 6 thiệp · Thời hạn lưu giữ 1 năm",
      "Nhận phản hồi khách mời không giới hạn",
      "Tải lên tối đa 30 ảnh kỷ niệm / thiệp",
      "Tự tạo thiệp, mở full hiệu ứng & tải nhạc MP3 riêng",
      "Ẩn nhãn LiveBday cuối thiệp & ưu tiên hỗ trợ qua Zalo",
    ],
    highlighted: true,
    id: "pro",
    name: "Pro",
    originalPrice: proPlanOriginalPrice,
    price: proPlanPrice,
    subtitle: "Tốt nhất · Hạn 1 năm",
  },
];

const PLAN_RANK: Record<PlanTier, number> = {
  free: 0,
  basic: 1,
  pro: 2,
};

export function PricingPlansSection() {
  const { isLoading, user } = useAuth();
  const currentTier = !isLoading && user ? normalizePlanTier(user.planTier) : null;
  const currentLimits = currentTier ? getPlanLimits(currentTier) : null;

  return (
    <>
      {user && currentLimits ? (
        <div className="mb-8 flex flex-col gap-3 rounded-3xl border border-emerald-200 bg-gradient-to-r from-emerald-50/90 via-white to-sage-50/70 p-5 shadow-[0_8px_24px_rgba(34,58,48,0.04)] sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-emerald-600 px-3 py-0.5 text-xs font-bold text-white">
                Đang ở gói {currentLimits.name}
              </span>
              <span className="text-sm font-semibold text-sage-950">
                {user.name}
              </span>
              <span className="text-xs text-sage-950/60">({user.email})</span>
            </div>
            <p className="text-xs text-sage-950/75 sm:text-sm">
              Quyền lợi hiện tại: tối đa{" "}
              <strong>{currentLimits.maxInvitations} thiệp</strong> · lưu{" "}
              <strong>{currentLimits.retentionLabel}</strong> ·{" "}
              <strong>
                {currentLimits.maxRsvpsPerInvitation === null
                  ? "không giới hạn"
                  : `${currentLimits.maxRsvpsPerInvitation} lượt`}
              </strong>{" "}
              phản hồi · <strong>{currentLimits.maxImagesPerInvitation} ảnh</strong>
              /thiệp.
            </p>
          </div>
          <Link
            className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-full border border-emerald-200 bg-white px-5 py-2 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-50"
            data-gsap-btn="light"
            href="/thiep-cua-toi"
          >
            Quản lý thiệp của tôi &rarr;
          </Link>
        </div>
      ) : null}

      <GsapStaggerGroup className="grid gap-6 lg:grid-cols-3" stagger={0.1}>
        {PRICING_PLANS.map((plan) => {
          const isCurrentPlan = currentTier === plan.id;
          const isLowerThanCurrent =
            currentTier !== null &&
            PLAN_RANK[plan.id] < PLAN_RANK[currentTier];
          const isHigherThanCurrent =
            currentTier !== null &&
            PLAN_RANK[plan.id] > PLAN_RANK[currentTier];

          return (
            <article
              className={`flex flex-col rounded-3xl border p-5 shadow-[0_10px_32px_rgba(34,58,48,0.05)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_18px_42px_rgba(34,58,48,0.1)] sm:p-7 ${
                isCurrentPlan
                  ? "border-emerald-400 bg-gradient-to-b from-emerald-50/70 to-white ring-2 ring-emerald-200/80"
                  : plan.highlighted
                    ? "border-sage-300 bg-gradient-to-b from-sage-50/90 to-white ring-1 ring-sage-200/80"
                    : "border-sage-100 bg-white"
              }`}
              data-gsap-item="true"
              key={plan.id}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold uppercase tracking-[0.14em] text-sage-700">
                  {plan.name}
                </p>
                <div className="flex items-center gap-1.5">
                  {isCurrentPlan ? (
                    <span className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white">
                      Gói hiện tại ✓
                    </span>
                  ) : null}
                  {plan.highlighted && !isCurrentPlan ? (
                    <span className="rounded-full bg-peach-500 px-3 py-1 text-xs font-semibold text-white">
                      Đề xuất
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <p className="text-3xl font-bold tracking-tight text-sage-950">
                  {plan.originalPrice ? (
                    <span className="sr-only">Giá ưu đãi </span>
                  ) : null}
                  {plan.price}
                </p>
                {plan.originalPrice ? (
                  <p className="text-sm font-medium text-sage-950/55">
                    <span className="sr-only">Giá gốc </span>
                    <del>{plan.originalPrice}</del>
                  </p>
                ) : null}
              </div>
              <p className="mt-1 text-sm font-medium text-sage-950/60">
                {plan.subtitle}
              </p>
              <p className="mt-4 text-sm leading-6 text-sage-950/75">
                {plan.description}
              </p>

              <ul className="mt-6 flex-1 space-y-3 border-t border-sage-100 pt-6 text-sm text-sage-950/80">
                {plan.features.map((feature) => (
                  <li className="flex items-start gap-2.5" key={feature}>
                    <svg
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0 text-sage-600"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.2}
                      viewBox="0 0 24 24"
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              {isCurrentPlan ? (
                <Link
                  className="mt-8 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-5 py-2.5 text-sm font-semibold text-emerald-900 transition-colors hover:bg-emerald-100"
                  data-gsap-btn="light"
                  href="/thiep-cua-toi"
                >
                  <span>Đang sử dụng gói này ✓</span>
                </Link>
              ) : isLowerThanCurrent ? (
                <div className="mt-8 inline-flex min-h-11 items-center justify-center rounded-full border border-sage-200 bg-sage-50 px-5 py-2.5 text-sm font-medium text-sage-700">
                  Đã bao gồm trong gói hiện tại
                </div>
              ) : (
                <Link
                  className={`mt-8 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                    plan.highlighted
                      ? "bg-sage-700 text-white shadow-sm hover:bg-sage-800"
                      : "border border-sage-200 bg-white text-sage-900 hover:bg-sage-50"
                  }`}
                  data-gsap-btn={plan.highlighted ? "primary" : "light"}
                  href={plan.ctaHref}
                >
                  <span>
                    {isHigherThanCurrent
                      ? `Nâng cấp lên ${plan.name}`
                      : plan.ctaLabel}
                  </span>
                  <span aria-hidden="true" data-gsap-arrow="true">
                    &rarr;
                  </span>
                </Link>
              )}
            </article>
          );
        })}
      </GsapStaggerGroup>
    </>
  );
}
