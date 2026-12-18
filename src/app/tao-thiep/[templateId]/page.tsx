import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { GsapButtonEnhancer } from "@/components/gsap-button-enhancer";
import { CustomTemplateUpgradeGate } from "@/components/invitations/custom-template-upgrade-gate";
import { InvitationBuilder } from "@/components/invitations/invitation-builder";
import { PreviewAudioRouteGuard } from "@/components/preview-audio-route-guard";
import {
  categories,
  CUSTOM_TEMPLATE_ID,
  createBlankInvitationConfig,
  createConfigFromSample,
  sampleInvitations,
  type CategorySlug,
} from "@/lib/invitation-catalog";
import { getPlanLimits, normalizePlanTier } from "@/lib/plans";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  description: "Trình thiết kế và chỉnh sửa thiệp mời sinh nhật trực tuyến LiveBday.",
  robots: { follow: false, index: false },
  title: "Thiết kế thiệp mời",
};

type InvitationBuilderPageProps = {
  params: Promise<{ templateId: string }>;
  searchParams: Promise<{ danhMuc?: string; id?: string }>;
};

export function generateStaticParams() {
  return [
    ...sampleInvitations.map((sample) => ({ templateId: sample.id })),
    { templateId: CUSTOM_TEMPLATE_ID },
  ];
}

export default function InvitationBuilderPage({
  params,
  searchParams,
}: InvitationBuilderPageProps) {
  return (
    <main className="h-dvh overflow-hidden bg-[#eef2ef]">
      <Suspense fallback={null}>
        <PreviewAudioRouteGuard />
      </Suspense>
      <GsapButtonEnhancer />
      <Suspense fallback={<BuilderLoading />}>
        <BuilderResolver params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function BuilderResolver({
  params,
  searchParams,
}: InvitationBuilderPageProps) {
  await connection();
  const [{ templateId }, { danhMuc, id }, supabase] = await Promise.all([
    params,
    searchParams,
    createSupabaseServerClient(),
  ]);

  let initialPlanTier: "free" | "basic" | "pro" = "free";
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      const query = new URLSearchParams();
      if (danhMuc) query.set("danhMuc", danhMuc);
      if (id) query.set("id", id);
      const target = `/tao-thiep/${templateId}${query.size ? `?${query.toString()}` : ""}`;
      redirect(`/dang-nhap?redirect=${encodeURIComponent(target)}`);
    }

    const { data: profileData } = await supabase
      .from("profiles")
      .select("plan_tier")
      .eq("id", user.id)
      .maybeSingle();
    initialPlanTier = normalizePlanTier(
      (profileData as { plan_tier?: string } | null)?.plan_tier,
    );
  }

  if (templateId === CUSTOM_TEMPLATE_ID) {
    if (!id && !getPlanLimits(initialPlanTier).canUseCustomTemplate) {
      return <CustomTemplateUpgradeGate />;
    }

    const validCategory = categories.find((item) => item.slug === danhMuc);
    const categorySlug: CategorySlug = validCategory?.slug ?? "tre-trung";

    return (
      <InvitationBuilder
        backHref={id ? "/thiep-cua-toi" : "/mau"}
        backLabel={id ? "Thiệp của tôi" : "Thư viện mẫu"}
        defaultConfig={createBlankInvitationConfig(categorySlug)}
        editId={id}
        initialPlanTier={initialPlanTier}
        templateLabel="Tự phối thiệp từ đầu"
      />
    );
  }

  const sample = sampleInvitations.find((item) => item.id === templateId);
  if (!sample) {
    notFound();
  }

  return (
    <InvitationBuilder
      backHref={id ? "/thiep-cua-toi" : `/mau/${sample.id}`}
      backLabel={id ? "Thiệp của tôi" : "Quay lại mẫu"}
      defaultConfig={createConfigFromSample(sample)}
      editId={id}
      initialPlanTier={initialPlanTier}
      templateLabel={`Mẫu: ${sample.name}`}
    />
  );
}

function BuilderLoading() {
  return (
    <section className="flex min-h-dvh items-center justify-center px-5">
      <p className="text-sm font-medium text-sage-700">
        Đang chuẩn bị trình thiết kế thiệp...
      </p>
    </section>
  );
}
