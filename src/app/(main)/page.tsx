import Link from "next/link";
import { HomeHero } from "@/components/home-hero";
import { categories } from "@/lib/invitation-catalog";

export default function Home() {
  return (
    <main>
      <HomeHero />

      <section
        aria-labelledby="categories-title"
        className="mx-auto max-w-6xl px-5 pb-20 pt-8 sm:px-8 sm:pb-28 sm:pt-12"
        id="danh-muc"
      >
        <div className="mb-7 max-w-xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-rose-700">
            Dành cho mọi độ tuổi
          </p>
          <h2
            className="mt-3 text-2xl font-semibold tracking-tight text-rose-950 sm:text-3xl"
            id="categories-title"
          >
            Bạn đang chuẩn bị sinh nhật cho ai?
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Link
              aria-label={`Xem mẫu thiệp dành cho ${category.name.toLowerCase()}`}
              className="rounded-3xl border border-rose-100 bg-white p-6 shadow-[0_8px_30px_rgba(115,45,67,0.04)] transition hover:-translate-y-1 hover:shadow-[0_12px_35px_rgba(115,45,67,0.1)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose-700"
              href={`/mau?danhMuc=${category.slug}`}
              key={category.slug}
            >
              <div className="flex items-center justify-between">
                <span className="flex size-11 items-center justify-center rounded-full bg-rose-50 text-sm font-semibold text-rose-700">
                  {category.number}
                </span>
                <span className="text-sm font-medium text-rose-700">
                  {category.age}
                </span>
              </div>
              <h3 className="mt-6 text-xl font-semibold text-rose-950">
                {category.name}
              </h3>
              <p className="mt-2 text-sm leading-6 text-rose-950/65">
                {category.description}
              </p>
              <span className="mt-5 inline-block text-sm font-semibold text-rose-700">
                Xem mẫu &rarr;
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
