import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { NangHongExperience } from "@/components/nang-hong-experience";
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
      title: "Xem thử mẫu thiệp | Thiệp Mời",
    };
  }

  return {
    title: `Xem thử ${sample.name} | Thiệp Mời`,
    description: `Bản trải nghiệm mẫu thiệp ${sample.name} — ${sample.ageLine}.`,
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
    <NangHongExperience
      autoPlayMusic={autoplayParam !== "0"}
      config={createDemoConfigForSample(sample)}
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
