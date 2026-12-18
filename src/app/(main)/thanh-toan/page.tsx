import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CheckoutPanel } from "@/components/checkout-panel";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  description:
    "Thanh toán qua mã QR ngân hàng cho gói Basic (49.000 ₫) hoặc gói Pro (99.000 ₫) với hiệu lực 10 phút cho từng giao dịch.",
  robots: { follow: false, index: false },
  title: "Thanh toán nâng cấp gói",
};

type CheckoutPageProps = {
  searchParams: Promise<{ goi?: string | string[] }>;
};

export default function CheckoutPage({ searchParams }: CheckoutPageProps) {
  return (
    <main className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
      <Link
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-sage-700 hover:underline"
        data-gsap-btn="subtle"
        href="/bang-gia"
      >
        <span aria-hidden="true" data-gsap-arrow-left="true">
          &larr;
        </span>
        <span>Quay lại bảng giá</span>
      </Link>
      <Suspense
        fallback={
          <p className="mt-5 text-sm text-sage-950/75" role="status">
            Đang kiểm tra đăng nhập…
          </p>
        }
      >
        <CheckoutDetails searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function CheckoutDetails({ searchParams }: CheckoutPageProps) {
  await connection();
  const resolvedSearch = await searchParams;
  const rawGoi = Array.isArray(resolvedSearch.goi)
    ? resolvedSearch.goi[0]
    : resolvedSearch.goi;
  const initialPlanTier = rawGoi === "pro" ? "pro" : "basic";

  const supabase = await createSupabaseServerClient();
  const session = await supabase?.auth.getUser();
  const user = session?.data.user;

  if (!user) {
    const target = encodeURIComponent(`/thanh-toan?goi=${initialPlanTier}`);
    redirect(`/dang-nhap?redirect=${target}`);
  }

  return (
    <CheckoutPanel
      initialPlanTier={initialPlanTier}
      userEmail={user.email}
    />
  );
}
