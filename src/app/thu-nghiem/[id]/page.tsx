import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { InvitationPreview } from "@/components/invitations/invitation-preview";
import { sampleInvitations } from "@/lib/invitation-catalog";
import { createDemoConfigForSample } from "@/lib/sample-experience";

type SampleExperiencePageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ autoplay?: string | string[]; to?: string | string[] }>;
};

export function generateStaticParams() {
  return sampleInvitations.map((sample) => ({ id: sample.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const sample = sampleInvitations.find((item) => item.id === id);

  if (!sample) {
    return {
      robots: { follow: false, index: false },
      title: "Xem thử mẫu thiệp",
    };
  }

  return {
    description: `Bản trải nghiệm mẫu thiệp ${sample.name} — ${sample.ageLine}.`,
    robots: { follow: false, index: false },
    title: `Xem thử ${sample.name}`,
  };
}

export default function SampleExperiencePage({
  params,
  searchParams,
}: SampleExperiencePageProps) {
  return (
    <Suspense fallback={<DemoLoading />}>
      <SampleExperienceLoader params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function SampleExperienceLoader({
  params,
  searchParams,
}: SampleExperiencePageProps) {
  const [{ id }, resolvedSearch] = await Promise.all([params, searchParams]);
  const sample = sampleInvitations.find((item) => item.id === id);

  if (!sample) {
    notFound();
  }

  const recipient = Array.isArray(resolvedSearch.to)
    ? resolvedSearch.to[0]
    : resolvedSearch.to;
  const autoplayParam = Array.isArray(resolvedSearch.autoplay)
    ? resolvedSearch.autoplay[0]
    : resolvedSearch.autoplay;

  return (
    <main className="min-h-screen bg-[#faf8f4] px-3 py-5 sm:py-8">
      <InvitationPreview
        autoPlayMusic={autoplayParam !== "0"}
        cardTitle={sample.name}
        config={createDemoConfigForSample(sample)}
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
