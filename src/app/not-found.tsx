import Link from "next/link";

export default function NotFound() {
  return (
    <main>
      <section className="mx-4 my-10 rounded-[2rem] border border-sage-100 bg-gradient-to-br from-peach-100/70 to-sage-50 px-5 py-14 text-center sm:mx-auto sm:max-w-2xl sm:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sage-700">
          404 · Không tìm thấy trang
        </p>
        <h1 className="mt-3 font-[family-name:var(--font-lora)] text-3xl font-bold tracking-tight text-sage-950 sm:text-4xl">
          Trang hoặc thiệp mời này không tồn tại
        </h1>
        <p className="mt-4 text-base leading-7 text-sage-950/70">
          Đường dẫn có thể đã bị thay đổi, thiệp đang ở chế độ nháp hoặc chủ
          thiệp đã gỡ bỏ liên kết này.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-sage-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sage-800"
            href="/"
          >
            Về trang chủ
          </Link>
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-sage-200 bg-white px-6 py-2.5 text-sm font-semibold text-sage-900 transition-colors hover:bg-sage-50"
            href="/mau"
          >
            Xem mẫu thiệp
          </Link>
        </div>
      </section>
    </main>
  );
}

