import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { advancedPlanOriginalPrice, advancedPlanPrice } from "@/lib/pricing";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Thanh toán gói Nâng cao | Thiệp Mời",
};

export default function CheckoutPage() {
  return (
    <main className="mx-auto max-w-xl px-5 py-12 sm:px-8 sm:py-16">
      <Link className="text-sm font-semibold text-rose-700 hover:underline" href="/bang-gia">
        Quay lại bảng giá
      </Link>
      <Suspense
        fallback={
          <p className="mt-5 text-sm text-rose-950/75" role="status">
            Đang kiểm tra đăng nhập…
          </p>
        }
      >
        <CheckoutDetails />
      </Suspense>
    </main>
  );
}

async function CheckoutDetails() {
  const supabase = await createSupabaseServerClient();
  const session = await supabase?.auth.getUser();
  const user = session?.data.user;

  if (!user) {
    redirect("/dang-nhap?redirect=%2Fthanh-toan");
  }

  return (
    <section className="mt-5 rounded-3xl border border-rose-100 bg-white p-6 sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight text-rose-950 sm:text-3xl">
        Thanh toán gói Nâng cao
      </h1>
      <p className="mt-2 break-words text-sm text-rose-950/75">
        Nâng cấp toàn bộ tài khoản{user.email ? ` ${user.email}` : ""}.
      </p>
      <div className="mt-6 flex flex-wrap items-baseline gap-3">
        <p className="text-3xl font-bold text-rose-950">{advancedPlanPrice}</p>
        <p className="text-sm text-rose-950/65">
          <span className="sr-only">Giá gốc </span>
          <del>{advancedPlanOriginalPrice}</del>
        </p>
      </div>
      <div className="mt-6 rounded-2xl bg-rose-50 p-4 text-sm leading-6 text-rose-950">
        Thanh toán qua mã QR sẽ khả dụng khi hệ thống thanh toán được kết nối.
      </div>
    </section>
  );
}
