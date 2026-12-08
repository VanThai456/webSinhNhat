import type { Metadata } from "next";
import { Suspense } from "react";
import { NangHongExperience } from "@/components/nang-hong-experience";
import { sampleInvitations } from "@/lib/invitation-catalog";
import { createDemoConfigForSample } from "@/lib/sample-experience";

export const metadata: Metadata = {
  title: "Xem thử Nắng hồng | Thiệp Mời",
  description: "Bản trải nghiệm mẫu thiệp thôi nôi Nắng hồng.",
};

const nangHongSample = sampleInvitations[0];

export default async function NangHongDemoPage({
  searchParams,
}: {
  searchParams: Promise<{ autoplay?: string | string[]; to?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<DemoLoading />}>
      <NangHongDemoLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function NangHongDemoLoader({
  searchParams,
}: {
  searchParams: Promise<{ autoplay?: string | string[]; to?: string | string[] }>;
}) {
  const params = await searchParams;
  const recipient = Array.isArray(params.to) ? params.to[0] : params.to;
  const autoplayParam = Array.isArray(params.autoplay)
    ? params.autoplay[0]
    : params.autoplay;
  return (
    <NangHongExperience
      autoPlayMusic={autoplayParam !== "0"}
      config={createDemoConfigForSample(nangHongSample)}
      isDemo
      recipient={recipient}
    />
  );
}

function DemoLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fbf7f1] text-sm text-rose-900">
      Đang mở thiệp mẫu...
    </main>
  );
}
