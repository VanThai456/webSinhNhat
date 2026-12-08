import { Suspense } from "react";
import { notFound } from "next/navigation";
import { InvitationBuilder } from "@/components/invitations/invitation-builder";
import {
  categories,
  CUSTOM_TEMPLATE_ID,
  createBlankInvitationConfig,
  createConfigFromSample,
  sampleInvitations,
  type CategorySlug,
} from "@/lib/invitation-catalog";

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
    <main>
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
  const { templateId } = await params;
  const { danhMuc, id } = await searchParams;

  if (templateId === CUSTOM_TEMPLATE_ID) {
    const validCategory = categories.find((item) => item.slug === danhMuc);
    const categorySlug: CategorySlug = validCategory?.slug ?? "tre-trung";

    return (
      <InvitationBuilder
        backHref={id ? "/thiep-cua-toi" : "/mau"}
        backLabel={id ? "Về Thiệp của tôi" : "Về thư viện mẫu"}
        defaultConfig={createBlankInvitationConfig(categorySlug)}
        editId={id}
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
      backLabel={id ? "Về Thiệp của tôi" : "Quay lại mẫu"}
      defaultConfig={createConfigFromSample(sample)}
      editId={id}
      templateLabel={`Bắt đầu từ mẫu: ${sample.name}`}
    />
  );
}

function BuilderLoading() {
  return (
    <section className="mx-auto min-h-96 max-w-6xl px-5 py-16 sm:px-8">
      <p className="text-sm font-medium text-rose-700">
        Đang chuẩn bị trình thiết kế thiệp...
      </p>
    </section>
  );
}
