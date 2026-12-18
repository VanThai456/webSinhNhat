import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GsapStaggerGroup } from "@/components/gsap-stagger-group";
import { InteriorHeading } from "@/components/interior-heading";
import { TemplateGalleryGrid } from "@/components/template-gallery-grid";
import { categories, sampleInvitations } from "@/lib/invitation-catalog";

type TemplatesPageProps = {
  searchParams: Promise<{ danhMuc?: string }>;
};

export async function generateMetadata({
  searchParams,
}: TemplatesPageProps): Promise<Metadata> {
  const { danhMuc } = await searchParams;
  const selectedCategory = categories.find(
    (category) => category.slug === danhMuc,
  );

  if (selectedCategory) {
    return {
      alternates: {
        canonical: `/mau?danhMuc=${selectedCategory.slug}`,
      },
      description: `Khám phá các mẫu thiệp mời sinh nhật online chủ đề ${selectedCategory.name} (${selectedCategory.age}): dễ đổi ảnh, lời chúc, nhạc nền và gửi link qua Zalo.`,
      openGraph: {
        description: `Bộ sưu tập mẫu thiệp sinh nhật ${selectedCategory.name} (${selectedCategory.age}) tại LiveBday.`,
        title: `Mẫu thiệp sinh nhật ${selectedCategory.name} (${selectedCategory.age})`,
        url: `/mau?danhMuc=${selectedCategory.slug}`,
      },
      title: `Mẫu thiệp ${selectedCategory.name} (${selectedCategory.age})`,
    };
  }

  return {
    alternates: {
      canonical: "/mau",
    },
    description:
      "Thư viện 25 mẫu thiệp mời sinh nhật online đẹp theo từng độ tuổi (Thôi nôi, Trẻ em, Thiếu niên, Trẻ trung, Người lớn), xem thử trực tiếp và tùy chỉnh ngay.",
    openGraph: {
      description:
        "25 mẫu thiệp mời sinh nhật trực tuyến có nhạc nền, Google Maps và phản hồi khách mời.",
      title: "Thư viện 25 mẫu thiệp mời sinh nhật online | LiveBday",
      url: "/mau",
    },
    title: "Mẫu thiệp sinh nhật online",
  };
}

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

  const customBuilderHref = selectedCategory
    ? `/tao-thiep/tu-tao?danhMuc=${selectedCategory.slug}`
    : "/tao-thiep/tu-tao";

  return (
    <>
      <InteriorHeading
        action={
          <Link
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-sage-950 shadow-sm transition-colors hover:bg-peach-50"
            data-gsap-btn="light"
            href={customBuilderHref}
            prefetch={false}
          >
            <span data-gsap-plus="true">+</span>
            <span>Tự phối thiệp từ đầu</span>
          </Link>
        }
        description="Bấm vào từng thiệp để xem trước giao diện thực tế, quét mã QR mở trên điện thoại hoặc chọn tùy chỉnh theo ý thích của bạn."
        maxWidthClass="max-w-7xl"
        title={
          selectedCategory
            ? `Dành cho ${selectedCategory.name.toLowerCase()}`
            : "Chọn phong cách bạn yêu thích"
        }
      />

      <section className="mx-auto max-w-7xl px-5 pb-16 pt-8 sm:px-8 sm:pb-24 sm:pt-10">
        <nav
          aria-label="Lọc mẫu theo danh mục"
          className="flex gap-2 overflow-x-auto pb-2"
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

        <GsapStaggerGroup itemSelector="article" stagger={0.055}>
          <TemplateGalleryGrid samples={visibleSamples} />
        </GsapStaggerGroup>
      </section>
    </>
  );
}

function TemplatesLoading() {
  return (
    <section
      aria-label="Đang tải mẫu thiệp"
      className="mx-auto min-h-96 max-w-7xl px-5 py-16 sm:px-8"
    >
      <p className="text-sm font-medium text-sage-700">Đang tải mẫu thiệp...</p>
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
          ? "bg-sage-700 text-white shadow-xs"
          : "border border-sage-200 bg-white text-sage-900 hover:bg-sage-50"
      }`}
      data-gsap-btn={selected ? "primary" : "subtle"}
      href={href}
    >
      {label}
    </Link>
  );
}
