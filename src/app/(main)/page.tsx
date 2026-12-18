import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import lon1 from "@/assets/image/Lon.jpeg";
import sn1 from "@/assets/image/SN1.jpeg";
import thoiNoi1 from "@/assets/image/ThoiNoi.png";
import tre1 from "@/assets/image/Tre1.jpeg";
import treTrung1 from "@/assets/image/TreTrung.jpeg";
import treTrung2 from "@/assets/image/TreTrung2.jpeg";
import { HomeGsapChoreography } from "@/components/home-gsap-choreography";
import { HomeHero } from "@/components/home-hero";
import { JsonLd } from "@/components/json-ld";
import { TemplateGalleryGrid } from "@/components/template-gallery-grid";
import {
  categories,
  sampleInvitations,
  type CategorySlug,
} from "@/lib/invitation-catalog";
import { getSiteUrl, SITE_NAME } from "@/lib/seo";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  description:
    "Tạo thiệp mời sinh nhật online miễn phí gửi qua Zalo, Messenger trong vài phút. Hơn 25 mẫu theo mọi độ tuổi (thôi nôi, trẻ em, thiếu niên, người lớn), có nhạc nền, Google Maps và bảng theo dõi phản hồi khách mời.",
  openGraph: {
    description:
      "Chọn mẫu thiệp sinh nhật online theo độ tuổi hoặc tự phối bố cục, gắn nhạc nền, bản đồ Google Maps và nhận xác nhận tham dự.",
    title: "LiveBday — Tạo Thiệp Mời Sinh Nhật Online Đẹp & Có Nhạc Nền",
    type: "website",
    url: "/",
  },
  title: {
    absolute: "LiveBday — Tạo Thiệp Mời Sinh Nhật Online Đẹp & Miễn Phí",
  },
};

// Thay 5 ảnh cho 5 độ tuổi + ảnh khung Tự phối tại đây khi bạn gửi ảnh mới
const CUSTOM_BUILDER_PREVIEW_IMAGE = treTrung2;

const CATEGORY_CARD_CONFIG: Record<
  CategorySlug,
  {
    aspectClass: string;
    badgeClass: string;
    chevronClass: string;
    colSpanClass: string;
    ctaTextClass: string;
    hoverBorderClass: string;
    image: StaticImageData;
    showCtaText: boolean;
  }
> = {
  "thoi-noi": {
    aspectClass: "aspect-[16/10]",
    badgeClass: "bg-peach-500 text-white",
    chevronClass: "bg-peach-50 text-peach-600 group-hover:bg-peach-500 group-hover:text-white",
    colSpanClass: "lg:col-span-4",
    ctaTextClass: "text-peach-600",
    hoverBorderClass: "hover:border-peach-200",
    image: thoiNoi1,
    showCtaText: true,
  },
  "tre-em": {
    aspectClass: "aspect-[16/10]",
    badgeClass: "bg-amber-600 text-white",
    chevronClass: "bg-amber-50 text-amber-700 group-hover:bg-amber-600 group-hover:text-white",
    colSpanClass: "lg:col-span-4",
    ctaTextClass: "text-amber-700",
    hoverBorderClass: "hover:border-amber-200",
    image: sn1,
    showCtaText: true,
  },
  "thieu-nien": {
    aspectClass: "aspect-[16/10]",
    badgeClass: "bg-sage-600 text-white",
    chevronClass: "bg-sage-50 text-sage-700 group-hover:bg-sage-600 group-hover:text-white",
    colSpanClass: "lg:col-span-4",
    ctaTextClass: "text-sage-700",
    hoverBorderClass: "hover:border-sage-200",
    image: treTrung1,
    showCtaText: true,
  },
  "tre-trung": {
    aspectClass: "aspect-[4/3]",
    badgeClass: "bg-sage-700 text-white",
    chevronClass: "bg-sage-50 text-sage-700 group-hover:bg-sage-700 group-hover:text-white",
    colSpanClass: "lg:col-span-3",
    ctaTextClass: "text-sage-700",
    hoverBorderClass: "hover:border-sage-200",
    image: tre1,
    showCtaText: false,
  },
  "nguoi-lon": {
    aspectClass: "aspect-[4/3]",
    badgeClass: "bg-stone-700 text-white",
    chevronClass: "bg-stone-100 text-stone-700 group-hover:bg-stone-700 group-hover:text-white",
    colSpanClass: "lg:col-span-3",
    ctaTextClass: "text-stone-700",
    hoverBorderClass: "hover:border-stone-300",
    image: lon1,
    showCtaText: false,
  },
};

const CREATION_STEPS = [
  {
    description:
      "Chọn nhanh mẫu phù hợp theo độ tuổi hoặc tự phối bố cục, bảng màu, font chữ và khung viền ngay từ đầu.",
    number: "01",
    title: "Chọn phong cách yêu thích",
  },
  {
    description:
      "Nhập tên nhân vật chính, ngày giờ, địa điểm kèm link Google Maps, lời chúc thân tình và tải ảnh kỷ niệm lên thiệp.",
    number: "02",
    title: "Tùy chỉnh nội dung & ảnh",
  },
  {
    description:
      "Xuất bản để nhận đường link riêng gửi qua Zalo, Messenger và theo dõi phản hồi khách mời trong Thiệp của tôi.",
    number: "03",
    title: "Gửi link & quản lý khách mời",
  },
];

const EXPERIENCE_PILLARS = [
  {
    detail: "Bật/tắt nhạc nền trực tiếp khi mở thiệp",
    label: "Nhạc nền sinh nhật",
  },
  {
    detail: "Lịch tháng thu nhỏ làm nổi bật ngày tiệc",
    label: "Lịch đánh dấu ngày",
  },
  {
    detail: "Hiển thị ảnh bìa và dải ảnh kỷ niệm",
    label: "Album ảnh kỷ niệm",
  },
  {
    detail: "Mở Google Maps & lưu lịch .ics nhanh chóng",
    label: "Chỉ đường & Lưu lịch",
  },
  {
    detail: "Thu thập lời chúc, số người đi cùng và phản hồi theo thời gian thực",
    label: "Phản hồi khách mời",
  },
  {
    detail: "Gửi link thiệp riêng qua Zalo, Messenger hoặc quét mã QR mở trên điện thoại",
    label: "Chia sẻ link & mã QR",
  },
];

const HOME_FAQS = [
  {
    answer:
      "Có. Bạn có thể vào mục Thiệp của tôi bất cứ lúc nào để cập nhật lại ngày giờ, địa điểm, ảnh hoặc tạm tắt/bật lại link chia sẻ mà không cần tạo lại thiệp mới.",
    question: "Tôi có sửa lại được thông tin sau khi đã gửi link không?",
  },
  {
    answer:
      "Không. Khách mời chỉ cần mở đường link bạn gửi trên điện thoại hoặc máy tính là xem được toàn bộ thiệp và gửi xác nhận tham dự ngay.",
    question: "Khách mời có cần tạo tài khoản để xem thiệp không?",
  },
  {
    answer:
      "Bạn có thể xem thử trực tiếp tất cả 25 mẫu thiệp mà không cần đăng nhập. Khi bấm Dùng mẫu này hoặc Tự phối từ đầu để mở trình thiết kế, hệ thống sẽ yêu cầu đăng nhập để áp dụng đúng gói và quyền hạn tài khoản của bạn.",
    question: "Tôi có cần đăng nhập trước khi thử tạo thiệp không?",
  },
  {
    answer:
      "Tất cả phản hồi của khách (tên khách, tham dự hay không, số người đi cùng và lời chúc) đều được tổng hợp gọn gàng trong bảng quản lý của mục Thiệp của tôi.",
    question: "Xem danh sách khách xác nhận tham dự ở đâu?",
  },
];

export default function Home() {
  const softwareJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    applicationCategory: "DesignApplication",
    description:
      "Công cụ thiết kế và chia sẻ thiệp mời sinh nhật trực tuyến với 25 mẫu sẵn theo độ tuổi, nhạc nền, Google Maps và phản hồi khách mời.",
    inLanguage: "vi-VN",
    name: SITE_NAME,
    offers: {
      "@type": "AggregateOffer",
      highPrice: "99000",
      lowPrice: "0",
      offerCount: "3",
      priceCurrency: "VND",
    },
    operatingSystem: "Web",
    url: getSiteUrl(),
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HOME_FAQS.map((faq) => ({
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
      <JsonLd data={softwareJsonLd} />
      <JsonLd data={faqJsonLd} />
      <HomeHero />

      <HomeGsapChoreography>
        <section
          aria-labelledby="categories-title"
          className="mx-auto max-w-6xl px-5 pb-16 pt-6 sm:px-8 sm:pb-24 sm:pt-10"
          id="danh-muc"
        >
          <div
            className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            data-gsap="cat-header"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sage-700">
                Dành cho mọi độ tuổi
              </p>
              <h2
                className="mt-2 font-[family-name:var(--font-lora)] text-2xl font-bold tracking-tight text-sage-950 sm:text-4xl"
                id="categories-title"
              >
                Bạn đang chuẩn bị sinh nhật{" "}
                <span className="italic text-peach-600">cho ai?</span>
              </h2>
            </div>
            <Link
              className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 self-start rounded-full border border-sage-200 bg-white px-5 py-2 text-sm font-semibold text-sage-950 shadow-xs transition-colors hover:bg-sage-50 sm:self-auto"
              data-gsap-btn="light"
              href="/mau"
            >
              <span>Xem tất cả mẫu</span>
              <span aria-hidden="true" data-gsap-arrow="true">
                &rarr;
              </span>
            </Link>
          </div>

          <div
            className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-12"
            data-gsap="cat-grid"
          >
            {categories.map((category) => {
              const cardStyle = CATEGORY_CARD_CONFIG[category.slug];

              return (
                <Link
                  aria-label={`Xem mẫu thiệp dành cho ${category.name.toLowerCase()}`}
                  className={`group flex flex-col justify-between overflow-hidden rounded-[1.75rem] border border-sage-100 bg-white p-3.5 shadow-[0_8px_28px_rgba(34,58,48,0.05)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(34,58,48,0.11)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sage-700 ${cardStyle.hoverBorderClass} ${cardStyle.colSpanClass}`}
                  data-gsap="cat-card"
                  href={`/mau?danhMuc=${category.slug}`}
                  key={category.slug}
                >
                  <div
                    className={`relative w-full overflow-hidden rounded-2xl bg-sage-50 ${cardStyle.aspectClass}`}
                  >
                    <Image
                      alt={`Mẫu thiệp ${category.name}`}
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      fill
                      sizes="(max-width: 1024px) 50vw, 33vw"
                      src={cardStyle.image}
                    />
                    <div
                      className="absolute left-3 top-3 flex items-center gap-1.5"
                      data-gsap="cat-badge"
                    >
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-xs ${cardStyle.badgeClass}`}
                      >
                        {category.number}
                      </span>
                      <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-sage-950 shadow-xs backdrop-blur-xs">
                        {category.age}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 px-1.5 pb-1 pt-3.5">
                    <h3 className="font-[family-name:var(--font-lora)] text-lg font-bold text-sage-950 sm:text-xl">
                      {category.name}
                    </h3>
                    <span className="inline-flex items-center gap-2">
                      {cardStyle.showCtaText ? (
                        <span
                          className={`text-xs font-semibold sm:text-sm ${cardStyle.ctaTextClass}`}
                        >
                          Xem mẫu
                        </span>
                      ) : null}
                      <span
                        aria-hidden="true"
                        className={`flex size-7 items-center justify-center rounded-full text-sm font-bold transition-all duration-200 group-hover:translate-x-0.5 ${cardStyle.chevronClass}`}
                      >
                        &rsaquo;
                      </span>
                    </span>
                  </div>
                </Link>
              );
            })}

            <Link
              className="group flex flex-col justify-between overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#192a23] via-[#243b31] to-[#13201b] p-5 text-white shadow-[0_14px_38px_rgba(22,38,32,0.28)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_20px_46px_rgba(22,38,32,0.36)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sage-700 sm:col-span-2 lg:col-span-6 lg:p-6"
              data-gsap="cat-card"
              href="/tao-thiep/tu-tao"
              prefetch={false}
            >
              <div className="grid h-full items-center gap-5 sm:grid-cols-[1.05fr_0.95fr]">
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2" data-gsap="cat-badge">
                      <span className="flex size-8 items-center justify-center rounded-lg bg-peach-500 text-sm font-bold text-white shadow-xs transition-transform duration-300 group-hover:rotate-90">
                        +
                      </span>
                      <span className="rounded-full border border-white/15 bg-white/10 px-3 py-0.5 text-xs font-semibold text-peach-100">
                        Tùy biến
                      </span>
                    </div>
                    <h3 className="mt-5 font-[family-name:var(--font-lora)] text-2xl font-bold tracking-tight text-white sm:text-[1.7rem]">
                      Tự phối từ đầu
                    </h3>
                    <p className="mt-2 text-xs leading-5 text-sage-100/80 sm:text-sm">
                      Tự chọn bố cục, màu sắc, font chữ và khung theo ý riêng.
                    </p>
                  </div>

                  <div className="mt-5">
                    <span
                      className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-semibold text-sage-950 shadow-sm transition-colors group-hover:bg-peach-50 sm:text-sm"
                      data-gsap-btn="light"
                    >
                      <span>Bắt đầu tự phối</span>
                      <span aria-hidden="true" data-gsap-arrow="true">
                        &rarr;
                      </span>
                    </span>
                  </div>
                </div>

                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-black/20 ring-1 ring-white/10">
                  <Image
                    alt="Tự phối mẫu thiệp sinh nhật từ đầu"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    fill
                    sizes="(max-width: 1024px) 100vw, 25vw"
                    src={CUSTOM_BUILDER_PREVIEW_IMAGE}
                  />
                </div>
              </div>
            </Link>
          </div>
        </section>

        <section
          aria-labelledby="featured-templates-title"
          className="border-y border-sage-100 bg-gradient-to-b from-sage-50/75 to-[#faf8f4] py-16 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div
              className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
              data-gsap="templates-header"
            >
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sage-700">
                  Bộ sưu tập mẫu thiệp
                </p>
                <h2
                  className="mt-2.5 font-[family-name:var(--font-lora)] text-2xl font-bold tracking-tight text-sage-950 sm:text-4xl"
                  id="featured-templates-title"
                >
                  Chạm vào từng thiệp để xem thử ngay
                </h2>
                <p className="mt-2.5 text-sm leading-6 text-sage-950/70 sm:text-base">
                  Xem trực tiếp giao diện trên khung điện thoại, quét mã QR bằng
                  camera hoặc chọn dùng ngay để chỉnh sửa nội dung.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-sage-200 bg-white px-5 py-2 text-sm font-semibold text-sage-900 transition-colors hover:bg-sage-50"
                  data-gsap-btn="light"
                  href="/mau"
                >
                  Lọc theo độ tuổi
                </Link>
                <Link
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-sage-700 px-5 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-sage-800"
                  data-gsap-btn="primary"
                  href="/tao-thiep/tu-tao"
                  prefetch={false}
                >
                  <span data-gsap-plus="true">+</span>
                  <span>Tự phối thiệp</span>
                </Link>
              </div>
            </div>

            <div data-gsap="templates-scope">
              <TemplateGalleryGrid samples={sampleInvitations} />
            </div>
          </div>
        </section>

        <section
          aria-labelledby="workflow-title"
          className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24"
        >
          <div className="mx-auto max-w-2xl text-center" data-gsap="workflow-header">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sage-700">
              Nhanh gọn trong vài phút
            </p>
            <h2
              className="mt-2.5 font-[family-name:var(--font-lora)] text-2xl font-bold tracking-tight text-sage-950 sm:text-4xl"
              id="workflow-title"
            >
              Chỉ 3 bước để hoàn thiện tấm thiệp
            </h2>
            <p className="mt-3 text-sm leading-6 text-sage-950/70 sm:text-base">
              Không cần cài phần mềm hay biết thiết kế — mọi thay đổi đều hiển
              thị trực quan ngay lúc bạn chỉnh sửa.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3" data-gsap="workflow-grid">
            {CREATION_STEPS.map((step) => (
              <article
                className="rounded-3xl border border-sage-100 bg-white p-7 shadow-[0_8px_30px_rgba(34,58,48,0.04)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_14px_36px_rgba(34,58,48,0.09)]"
                data-gsap="step-card"
                key={step.number}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="inline-flex size-11 items-center justify-center rounded-2xl bg-sage-700 text-sm font-bold text-white shadow-xs"
                    data-gsap="step-num"
                  >
                    {step.number}
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-peach-600">
                    Bước {step.number}
                  </span>
                </div>
                <h3 className="mt-6 text-xl font-semibold text-sage-950">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-6 text-sage-950/70">
                  {step.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="capabilities-title"
          className="border-y border-sage-100 bg-white py-16 sm:py-20"
        >
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
            <div data-gsap="cap-left">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sage-700">
                Đầy đủ cho một buổi tiệc chu đáo
              </p>
              <h2
                className="mt-2.5 font-[family-name:var(--font-lora)] text-2xl font-bold tracking-tight text-sage-950 sm:text-4xl"
                id="capabilities-title"
              >
                Mọi tiện ích khách mời cần đều nằm gọn trên một đường link
              </h2>
              <p className="mt-3 text-sm leading-6 text-sage-950/70 sm:text-base sm:leading-7">
                Thiệp được tối ưu riêng cho màn hình điện thoại lẫn máy tính để
                người thân mở ra là xem ngay thông tin buổi tiệc, nghe nhạc, chỉ
                đường và gửi lời chúc.
              </p>

              <div className="mt-7 grid gap-3 sm:grid-cols-2" data-gsap="cap-grid">
                {EXPERIENCE_PILLARS.map((item) => (
                  <div
                    className="rounded-2xl border border-sage-100 bg-[#faf8f4] p-4 transition-colors hover:border-sage-200 hover:bg-sage-50/70"
                    data-gsap="cap-item"
                    key={item.label}
                  >
                    <p className="text-sm font-semibold text-sage-950">
                      {item.label}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-sage-950/65">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div
              className="rounded-[2rem] border border-sage-100 bg-gradient-to-br from-peach-50 via-white to-sage-50 p-7 shadow-[0_14px_40px_rgba(34,58,48,0.06)] sm:p-8"
              data-gsap="cap-panel"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-peach-600">
                Trải nghiệm hai chiều
              </p>
              <div className="mt-5 space-y-5">
                <div className="rounded-2xl border border-sage-100 bg-white p-5">
                  <p className="text-sm font-bold text-sage-950">
                    Dành cho chủ nhân buổi tiệc
                  </p>
                  <ul className="mt-3 space-y-2 text-sm text-sage-950/75">
                    <li>
                      &bull; Lưu nháp, chỉnh sửa nội dung và đổi ảnh bất kỳ lúc
                      nào
                    </li>
                    <li>
                      &bull; Chủ động bật công khai hoặc tạm tắt link thiệp trong
                      1 bấm
                    </li>
                    <li>
                      &bull; Tổng hợp danh sách khách tham dự, số người đi cùng và
                      lời chúc
                    </li>
                  </ul>
                </div>

                <div className="rounded-2xl border border-sage-100 bg-white p-5">
                  <p className="text-sm font-bold text-sage-950">
                    Dành cho khách mời
                  </p>
                  <ul className="mt-3 space-y-2 text-sm text-sage-950/75">
                    <li>
                      &bull; Mở link xem trực tiếp thiệp mời gọn đẹp, không cần
                      đăng nhập
                    </li>
                    <li>
                      &bull; Xem ngày giờ trên lịch thu nhỏ và mở Google Maps chỉ
                      đường
                    </li>
                    <li>
                      &bull; Xác nhận tham dự, gửi lời chúc và lưu ngày tiệc vào
                      lịch cá nhân
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="home-faq-title"
          className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20"
        >
          <div
            className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
            data-gsap="faq-header"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sage-700">
                Giải đáp nhanh
              </p>
              <h2
                className="mt-2 font-[family-name:var(--font-lora)] text-2xl font-bold tracking-tight text-sage-950 sm:text-3xl"
                id="home-faq-title"
              >
                Câu hỏi thường gặp
              </h2>
            </div>
            <Link
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sage-700 hover:text-sage-900"
              data-gsap-btn="subtle"
              href="/lien-he"
            >
              <span>Cần hỗ trợ thêm</span>
              <span aria-hidden="true" data-gsap-arrow="true">
                &rarr;
              </span>
            </Link>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2" data-gsap="faq-grid">
            {HOME_FAQS.map((faq) => (
              <article
                className="rounded-3xl border border-sage-100 bg-white p-6 shadow-[0_6px_24px_rgba(34,58,48,0.03)] transition-colors hover:border-sage-200"
                data-gsap="faq-card"
                key={faq.question}
              >
                <h3 className="text-base font-semibold text-sage-950">
                  {faq.question}
                </h3>
                <p className="mt-2 text-sm leading-6 text-sage-950/70">
                  {faq.answer}
                </p>
              </article>
            ))}
          </div>

          <div
            className="relative mt-12 overflow-hidden rounded-[2rem] border border-sage-200/70 bg-gradient-to-r from-sage-700 via-sage-700 to-sage-800 px-6 py-10 text-center text-white shadow-[0_18px_50px_rgba(34,58,48,0.22)] sm:px-12 sm:py-12"
            data-gsap="cta-banner"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-10 -top-10 size-44 rounded-full bg-peach-300/25 blur-2xl"
              data-gsap-float="orb"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-12 -right-8 size-48 rounded-full bg-sage-400/25 blur-2xl"
              data-gsap-float="orb"
            />
            <div className="relative">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-peach-100">
                Sẵn sàng gửi lời mời
              </p>
              <h2 className="mx-auto mt-3 max-w-2xl font-[family-name:var(--font-lora)] text-2xl font-bold tracking-tight sm:text-4xl">
                Tạo tấm thiệp sinh nhật thật riêng chỉ trong vài phút
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-sage-50/90 sm:text-base">
                Chọn ngay một mẫu phù hợp hoặc tự phối theo ý thích để gửi đến
                gia đình và bạn bè.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-semibold text-sage-900 shadow-sm transition-colors hover:bg-peach-50"
                  data-gsap-btn="light"
                  href="/mau"
                >
                  <span>Chọn mẫu thiệp ngay</span>
                  <span aria-hidden="true" data-gsap-arrow="true">
                    &rarr;
                  </span>
                </Link>
                <Link
                  className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full border border-white/40 bg-white/10 px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                  data-gsap-btn="soft"
                  href="/tao-thiep/tu-tao"
                  prefetch={false}
                >
                  <span data-gsap-plus="true">+</span>
                  <span>Tự phối từ đầu</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </HomeGsapChoreography>
    </main>
  );
}
