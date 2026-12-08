import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TemplateGalleryGrid } from "@/components/template-gallery-grid";
import { categories, sampleInvitations } from "@/lib/invitation-catalog";

type TemplatesPageProps = {
  searchParams: Promise<{ danhMuc?: string }>;
};

export default function TemplatesPage({ searchParams }: TemplatesPageProps) {
  return (
    <main>
      <Suspense fallback={<TemplatesLoading />}>
        <TemplateGallery searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function TemplateGallery({ searchParams }: TemplatesPageProps) {
  const { danhMuc } = await searchParams;
  const selectedCategory = categories.find(
    (category) => category.slug === danhMuc,
  );

  if (danhMuc && !selectedCategory) {
    notFound();
  }

  const visibleSamples = selectedCategory
    ? sampleInvitations.filter(
        (sample) => sample.categorySlug === selectedCategory.slug,
      )
    : sampleInvitations;

  return (
    <section className="mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 sm:pb-20 sm:pt-16">
      <Link
        className="text-sm font-medium text-rose-700 hover:text-rose-900"
        href="/#danh-muc"
      >
        &larr; Về danh mục
      </Link>
      <p className="mt-8 text-sm font-semibold uppercase tracking-[0.18em] text-rose-700">
        Mẫu thiệp sinh nhật
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-rose-950 sm:text-5xl">
        {selectedCategory
          ? `Dành cho ${selectedCategory.name.toLowerCase()}`
          : "Chọn phong cách bạn yêu thích"}
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-7 text-rose-950/70">
        Các thiết kế dưới đây là mẫu minh họa ban đầu. Bạn có thể chọn một mẫu
        để tùy chỉnh tiếp, hoặc tự phối bố cục, màu sắc và khung ngay từ đầu.
      </p>

      <div className="mt-6 flex flex-col gap-3 rounded-3xl border border-rose-100 bg-white p-5 shadow-[0_8px_30px_rgba(115,45,67,0.04)] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-rose-950">
            Muốn tự phối mọi thành phần theo ý thích?
          </p>
          <p className="mt-1 text-sm text-rose-950/65">
            Tự chọn bố cục, bảng màu, font chữ, khung viền, hiệu ứng và bật/tắt
            từng phần trên thiệp.
          </p>
        </div>
        <Link
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-rose-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-800"
          href={
            selectedCategory
              ? `/tao-thiep/tu-tao?danhMuc=${selectedCategory.slug}`
              : "/tao-thiep/tu-tao"
          }
        >
          Tự phối thiệp từ đầu
        </Link>
      </div>

      <nav
        aria-label="Lọc mẫu theo danh mục"
        className="mt-8 flex gap-2 overflow-x-auto pb-2"
      >
        <CategoryFilter href="/mau" label="Tất cả" selected={!danhMuc} />
        {categories.map((category) => (
          <CategoryFilter
            href={`/mau?danhMuc=${category.slug}`}
            key={category.slug}
            label={category.name}
            selected={danhMuc === category.slug}
          />
        ))}
      </nav>

      <TemplateGalleryGrid samples={visibleSamples} />
    </section>
  );
}

function TemplatesLoading() {
  return (
    <section
      aria-label="Đang tải mẫu thiệp"
      className="mx-auto min-h-96 max-w-7xl px-5 py-16 sm:px-8"
    >
      <p className="text-sm font-medium text-rose-700">Đang tải mẫu thiệp...</p>
    </section>
  );
}

function CategoryFilter({
  href,
  label,
  selected,
}: {
  href: string;
  label: string;
  selected: boolean;
}) {
  return (
    <Link
      aria-current={selected ? "page" : undefined}
      className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
        selected
          ? "bg-rose-700 text-white"
          : "border border-rose-200 bg-white text-rose-900 hover:bg-rose-50"
      }`}
      href={href}
    >
      {label}
    </Link>
  );
}
