import type { Metadata } from "next";
import { Suspense } from "react";
import { InvitationPreview } from "@/components/invitations/invitation-preview";
import { sampleInvitations } from "@/lib/invitation-catalog";
import { createDemoConfigForSample } from "@/lib/sample-experience";

export const metadata: Metadata = {
  description: "Bản trải nghiệm mẫu thiệp thôi nôi Nắng hồng.",
  robots: { follow: false, index: false },
  title: "Xem thử Nắng hồng",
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
  const resolved = await searchParams;
  const recipient = Array.isArray(resolved.to) ? resolved.to[0] : resolved.to;
  const autoplayParam = Array.isArray(resolved.autoplay)
    ? resolved.autoplay[0]
    : resolved.autoplay;

  return (
    <main className="min-h-screen bg-[#faf8f4] px-3 py-5 sm:py-8">
      <InvitationPreview
        autoPlayMusic={autoplayParam !== "0"}
        cardTitle={nangHongSample.name}
        config={createDemoConfigForSample(nangHongSample)}
        enableMusic
        interactiveRsvp
        recipient={recipient}
      />
    </main>
  );
}

function DemoLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#faf8f4] text-sm text-sage-900">
      Đang mở thiệp mẫu...
    </main>
  );
}
