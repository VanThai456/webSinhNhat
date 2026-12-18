import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GsapStaggerGroup } from "@/components/gsap-stagger-group";
import { JsonLd } from "@/components/json-ld";
import { SamplePhoneMockup } from "@/components/sample-phone-mockup";
import { categories, sampleInvitations } from "@/lib/invitation-catalog";
import { buildAbsoluteUrl } from "@/lib/seo";
import { getTemplateCover } from "@/lib/template-covers";

type SamplePageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: SamplePageProps): Promise<Metadata> {
  const { id } = await params;
  const sample = sampleInvitations.find((item) => item.id === id);

  if (!sample) {
    return {
      title: "Mẫu thiệp sinh nhật",
    };
  }

  const category = categories.find((item) => item.slug === sample.categorySlug);
  const cover = sample.coverImage ?? getTemplateCover(sample.id);
  const categoryLabel = category
    ? `${category.name} (${category.age})`
    : "Thiệp sinh nhật";
  const description = `Xem thử và tùy chỉnh mẫu thiệp sinh nhật online "${sample.name}" thuộc nhóm ${categoryLabel} — "${sample.headline}". Hỗ trợ đổi ảnh, nhạc nền, Google Maps và phản hồi khách mời.`;

  return {
    alternates: {
      canonical: `/mau/${sample.id}`,
    },
    description,
    openGraph: {
      description,
      images: [
        {
          alt: `Mẫu thiệp ${sample.name} - ${categoryLabel}`,
          height: cover.height,
          url: cover.src,
          width: cover.width,
        },
      ],
      title: `Mẫu thiệp ${sample.name} (${categoryLabel}) | LiveBday`,
      type: "website",
      url: `/mau/${sample.id}`,
    },
    title: `Mẫu thiệp ${sample.name} — ${categoryLabel}`,
  };
}

type FeatureIconId =
  | "rsvp"
  | "map"
  | "calendar"
  | "photos"
  | "music"
  | "share";

const TEMPLATE_FEATURES: {
  description: string;
  icon: FeatureIconId;
  title: string;
}[] = [
  {
    description: "Khách xác nhận tham dự & gửi lời chúc",
    icon: "rsvp",
    title: "Xác nhận & lời chúc",
  },
  {
    description: "Mở Google Maps và lưu sự kiện vào lịch",
    icon: "map",
    title: "Bản đồ chỉ đường",
  },
  {
    description: "Bảng lịch tháng làm nổi bật ngày tiệc",
    icon: "calendar",
    title: "Lịch đánh dấu ngày",
  },
  {
    description: "Đổi ảnh kỷ niệm linh hoạt (3–30 ảnh tùy gói)",
    icon: "photos",
    title: "Ảnh có thể thay",
  },
  {
    description: "Phát giai điệu sinh nhật trực tiếp trên thiệp",
    icon: "music",
    title: "Nhạc nền",
  },
  {
    description: "Nhận link riêng và mã QR để gửi qua Zalo, Messenger",
    icon: "share",
    title: "Chia sẻ link & mã QR",
  },
];

export function generateStaticParams() {
  return sampleInvitations.map((sample) => ({ id: sample.id }));
}

export default async function SamplePage({ params }: SamplePageProps) {
  const { id } = await params;
  const sample = sampleInvitations.find((item) => item.id === id);

  if (!sample) {
    notFound();
  }

  const category = categories.find(
    (item) => item.slug === sample.categorySlug,
  );

  if (!category) {
    notFound();
  }

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        item: buildAbsoluteUrl("/"),
        name: "Trang chủ",
        position: 1,
      },
      {
        "@type": "ListItem",
        item: buildAbsoluteUrl("/mau"),
        name: "Mẫu thiệp",
        position: 2,
      },
      {
        "@type": "ListItem",
        item: buildAbsoluteUrl(`/mau?danhMuc=${category.slug}`),
        name: category.name,
        position: 3,
      },
      {
        "@type": "ListItem",
        item: buildAbsoluteUrl(`/mau/${sample.id}`),
        name: sample.name,
        position: 4,
      },
    ],
  };

  return (
    <main>
      <JsonLd data={breadcrumbJsonLd} />
      <section className="mx-auto max-w-6xl px-5 pb-20 pt-8 sm:px-8 sm:pt-10">
        <nav
          aria-label="Đường dẫn trang"
          className="flex flex-wrap items-center gap-2 text-sm text-sage-950/60"
        >
          <Link
            className="inline-flex items-center gap-1.5 transition-colors hover:text-sage-800"
            href="/"
          >
            <svg
              aria-hidden="true"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.8}
              viewBox="0 0 24 24"
            >
              <path d="M3 10.5 12 3l9 7.5" />
              <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
            </svg>
            <span>Trang chủ</span>
          </Link>
          <span aria-hidden="true">&rsaquo;</span>
          <Link className="transition-colors hover:text-sage-800" href="/mau">
            Mẫu thiệp
          </Link>
          <span aria-hidden="true">&rsaquo;</span>
          <Link
            className="transition-colors hover:text-sage-800"
            href={`/mau?danhMuc=${category.slug}`}
          >
            {category.name}
          </Link>
          <span aria-hidden="true">&rsaquo;</span>
          <span className="font-medium text-sage-950">{sample.name}</span>
        </nav>

        <div className="mt-6 grid items-center gap-8 rounded-[2rem] border border-sage-100 bg-gradient-to-br from-white via-sage-50/70 to-peach-100/55 p-5 sm:p-8 lg:grid-cols-[1fr_minmax(0,360px)] lg:gap-12 lg:p-10">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-sage-200 bg-white px-3.5 py-1 text-xs font-medium text-sage-900">
                {category.name} · {category.age}
              </span>
              <span className="rounded-full border border-peach-200 bg-peach-50 px-3.5 py-1 text-xs font-medium text-peach-700">
                Dùng thử miễn phí
              </span>
              <span className="rounded-full border border-sage-200 bg-white px-3.5 py-1 text-xs font-medium text-sage-900">
                Mã mẫu {category.number}
              </span>
            </div>

            <h1 className="mt-5 font-[family-name:var(--font-lora)] text-3xl font-bold tracking-tight text-sage-950 sm:text-5xl">
              {sample.name}
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-7 text-sage-950/75">
              Mẫu thiệp phong cách {category.name.toLowerCase()} với chủ đề{" "}
              <span className="font-medium text-sage-950">
                &ldquo;{sample.headline}&rdquo;
              </span>{" "}
              ({sample.ageLine}). Hỗ trợ tùy chỉnh nội dung, ảnh kỷ niệm, lịch
              đánh dấu ngày, bản đồ chỉ đường, nhạc nền và xác nhận tham dự.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-sage-700 px-7 py-3 text-sm font-semibold text-white shadow-[0_10px_25px_rgba(47,85,67,0.22)] transition-colors hover:bg-sage-800"
                data-gsap-btn="primary"
                href={`/tao-thiep/${sample.id}`}
                prefetch={false}
              >
                <span>Dùng mẫu này</span>
                <span aria-hidden="true" data-gsap-arrow="true">
                  &rarr;
                </span>
              </Link>
              <Link
                className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full border border-sage-200 bg-white px-6 py-3 text-sm font-semibold text-sage-900 transition-colors hover:bg-sage-50"
                data-gsap-btn="light"
                href={`/mau?danhMuc=${category.slug}`}
              >
                <span aria-hidden="true" data-gsap-arrow-left="true">
                  &larr;
                </span>
                <span>Xem mẫu khác</span>
              </Link>
            </div>

            <div className="mt-10 border-t border-sage-100 pt-8">
              <h2 className="text-lg font-semibold text-sage-950">
                Có trong mẫu này
              </h2>

              <GsapStaggerGroup
                className="mt-4 grid gap-3 sm:grid-cols-2"
                stagger={0.055}
              >
                {TEMPLATE_FEATURES.map((feature) => (
                  <div
                    className="flex items-center gap-3.5 rounded-2xl border border-sage-100 bg-white p-3.5 shadow-[0_4px_18px_rgba(34,58,48,0.03)] transition-colors hover:border-sage-200"
                    data-gsap-item="true"
                    key={feature.title}
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sage-50 text-sage-700">
                      <FeatureIcon icon={feature.icon} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-sage-950">
                        {feature.title}
                      </p>
                      <p className="mt-0.5 text-xs text-sage-950/65">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                ))}
              </GsapStaggerGroup>
            </div>
          </div>

          <SamplePhoneMockup
            experienceHref={`/thu-nghiem/${sample.id}`}
            sampleName={sample.name}
          />
        </div>
      </section>
    </main>
  );
}

function FeatureIcon({ icon }: { icon: FeatureIconId }) {
  const props = {
    "aria-hidden": true as const,
    className: "size-5",
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.8,
    viewBox: "0 0 24 24",
  };

  switch (icon) {
    case "rsvp":
      return (
        <svg {...props}>
          <rect height="13" rx="2" width="18" x="3" y="8" />
          <path d="M12 8v13M3 12h18" />
          <path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5" />
        </svg>
      );
    case "map":
      return (
        <svg {...props}>
          <path d="M12 21s-6-5.4-6-10a6 6 0 1 1 12 0c0 4.6-6 10-6 10z" />
          <circle cx="12" cy="11" r="2.2" />
        </svg>
      );
    case "calendar":
      return (
        <svg {...props}>
          <rect height="17" rx="2" width="18" x="3" y="4" />
          <path d="M16 2v4M8 2v4M3 10h18M9.5 15.5l1.5 1.5 3.5-3.5" />
        </svg>
      );
    case "photos":
      return (
        <svg {...props}>
          <rect height="16" rx="2" width="18" x="3" y="4" />
          <circle cx="8.5" cy="9.5" r="1.5" />
          <path d="m21 16-5-5-6 6-2-2-5 5" />
        </svg>
      );
    case "music":
      return (
        <svg {...props}>
          <path d="M9 18V5l10-2v13" />
          <circle cx="6" cy="18" r="3" />
          <circle cx="16" cy="16" r="3" />
        </svg>
      );
    case "share":
      return (
        <svg {...props}>
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
        </svg>
      );
  }
}
