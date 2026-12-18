import Link from "next/link";

export function CustomTemplateUpgradeGate() {
  return (
    <section className="flex min-h-dvh items-center justify-center px-5 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-sage-200 bg-white p-7 text-center shadow-[0_12px_36px_rgba(34,58,48,0.08)] sm:p-9">
        <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
          ★ Tính năng gói Basic / Pro
        </span>
        <h1 className="mt-4 text-2xl font-bold text-sage-950">
          Tự phối thiệp từ đầu dành cho gói Basic &amp; Pro
        </h1>
        <p className="mt-3 text-sm leading-6 text-sage-950/75">
          Tài khoản của bạn hiện đang ở <strong>Gói Free</strong> (chỉ hỗ trợ
          tạo thiệp từ 25 mẫu có sẵn). Hãy nâng cấp lên{" "}
          <strong>Basic (49.000 ₫)</strong> hoặc{" "}
          <strong>Pro (99.000 ₫)</strong> để tự phối bố cục, hiệu ứng và tiện
          ích từ trang trắng.
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-peach-500 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-peach-600"
            data-gsap-btn="primary"
            href="/bang-gia"
          >
            Xem bảng giá &amp; nâng cấp &rarr;
          </Link>
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-sage-200 bg-white px-6 py-2.5 text-sm font-semibold text-sage-900 transition-colors hover:bg-sage-50"
            data-gsap-btn="light"
            href="/mau"
          >
            Chọn từ mẫu có sẵn
          </Link>
        </div>
      </div>
    </section>
  );
}
