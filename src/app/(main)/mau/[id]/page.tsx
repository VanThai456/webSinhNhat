import Link from "next/link";
import { notFound } from "next/navigation";
import { SamplePhoneMockup } from "@/components/sample-phone-mockup";
import { categories, sampleInvitations } from "@/lib/invitation-catalog";

type SamplePageProps = {
  params: Promise<{ id: string }>;
};

type FeatureIconId =
  | "rsvp"
  | "map"
  | "calendar"
  | "photos"
  | "music"
  | "download";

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
    description: "1 ảnh bìa nổi bật và tối đa 4 ảnh kỷ niệm",
    icon: "photos",
    title: "Ảnh có thể thay",
  },
  {
    description: "Phát giai điệu sinh nhật trực tiếp trên thiệp",
    icon: "music",
    title: "Nhạc nền",
  },
  {
    description: "Xuất thành ảnh tĩnh để chia sẻ nhanh",
    icon: "download",
    title: "Tải ảnh thiệp",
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

  return (
    <main>
      <section className="mx-auto max-w-6xl px-5 pb-20 pt-8 sm:px-8 sm:pt-10">
        <nav
          aria-label="Đường dẫn trang"
          className="flex flex-wrap items-center gap-2 text-sm text-rose-950/60"
        >
          <Link
            className="inline-flex items-center gap-1.5 transition-colors hover:text-rose-800"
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
          <Link className="transition-colors hover:text-rose-800" href="/mau">
            Mẫu thiệp
          </Link>
          <span aria-hidden="true">&rsaquo;</span>
          <Link
            className="transition-colors hover:text-rose-800"
            href={`/mau?danhMuc=${category.slug}`}
          >
            {category.name}
          </Link>
          <span aria-hidden="true">&rsaquo;</span>
          <span className="font-medium text-rose-950">{sample.name}</span>
        </nav>

        <div className="mt-8 grid items-start gap-12 lg:grid-cols-[1fr_minmax(0,360px)] lg:gap-14">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-rose-200 bg-white px-3.5 py-1 text-xs font-medium text-rose-900">
                {category.name} · {category.age}
              </span>
              <span className="rounded-full border border-rose-200 bg-white px-3.5 py-1 text-xs font-medium text-rose-900">
                Miễn phí
              </span>
              <span className="rounded-full border border-rose-200 bg-white px-3.5 py-1 text-xs font-medium text-rose-900">
                Mã mẫu {category.number}
              </span>
            </div>

            <h1 className="mt-5 text-3xl font-semibold tracking-tight text-rose-950 sm:text-5xl">
              {sample.name}
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-7 text-rose-950/75">
              Mẫu thiệp phong cách {category.name.toLowerCase()} với chủ đề{" "}
              <span className="font-medium text-rose-950">
                &ldquo;{sample.headline}&rdquo;
              </span>{" "}
              ({sample.ageLine}). Hỗ trợ tùy chỉnh nội dung, ảnh kỷ niệm, lịch
              đánh dấu ngày, bản đồ chỉ đường, nhạc nền và xác nhận tham dự.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-rose-700 px-7 py-3 text-sm font-semibold text-white shadow-[0_10px_25px_rgba(166,56,104,0.22)] transition-colors hover:bg-rose-800"
                href={`/tao-thiep/${sample.id}`}
              >
                <span>Dùng mẫu này</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
              <Link
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-rose-200 bg-white px-6 py-3 text-sm font-semibold text-rose-900 transition-colors hover:bg-rose-50"
                href={`/mau?danhMuc=${category.slug}`}
              >
                &larr; Xem mẫu khác
              </Link>
            </div>

            <div className="mt-10 border-t border-rose-100 pt-8">
              <h2 className="text-lg font-semibold text-rose-950">
                Có trong mẫu này
              </h2>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {TEMPLATE_FEATURES.map((feature) => (
                  <div
                    className="flex items-center gap-3.5 rounded-2xl border border-rose-100 bg-white p-3.5 shadow-[0_4px_18px_rgba(115,45,67,0.03)]"
                    key={feature.title}
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
                      <FeatureIcon icon={feature.icon} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-rose-950">
                        {feature.title}
                      </p>
                      <p className="mt-0.5 text-xs text-rose-950/65">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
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
    case "download":
      return (
        <svg {...props}>
          <path d="M12 3v12m0 0-4-4m4 4 4-4" />
          <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
        </svg>
      );
  }
}
