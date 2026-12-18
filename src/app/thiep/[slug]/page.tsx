import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { InvitationPreview } from "@/components/invitations/invitation-preview";
import { isCanvasBlock, type InvitationConfig } from "@/lib/invitation-config";
import { purgeExpiredInvitations } from "@/lib/invitations-cleanup";
import { getPlanLimits, isInvitationExpired } from "@/lib/plans";
import type { SavedInvitation } from "../../../lib/invitations-repo";
import { createSupabaseAdminClient } from "../../../lib/supabase/admin";
import { getSupabaseEnv } from "../../../lib/supabase/config";
import { createSupabaseServerClient } from "../../../lib/supabase/server";

type PublicInvitationPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ to?: string | string[] }>;
};

function isShareableImageUrl(url?: string | null): url is string {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    (trimmed.startsWith("/") && !trimmed.startsWith("//"))
  );
}

function extractOgImageUrl(config?: InvitationConfig | null): string | undefined {
  if (!config) return undefined;

  if (isShareableImageUrl(config.content?.imageDataUrl)) {
    return config.content.imageDataUrl.trim();
  }

  if (config.layered?.version === 1) {
    for (const block of config.layered.blocks) {
      if (!isCanvasBlock(block)) continue;
      if (isShareableImageUrl(block.backgroundImage?.src)) {
        return block.backgroundImage.src.trim();
      }
      for (const layer of block.layers) {
        if (layer.kind === "image" && isShareableImageUrl(layer.image?.src)) {
          return layer.image.src.trim();
        }
      }
    }
  }

  return undefined;
}

export async function generateMetadata({
  params,
}: Pick<PublicInvitationPageProps, "params">): Promise<Metadata> {
  const { slug } = await params;
  const env = getSupabaseEnv();

  if (!env) {
    return {
      robots: { follow: false, index: false },
      title: "Thiệp mời sinh nhật",
    };
  }

  let row: Pick<SavedInvitation, "title" | "config"> | null = null;
  try {
    const res = await fetch(
      `${env.url}/rest/v1/invitations?select=title,config&slug=eq.${encodeURIComponent(slug)}&status=eq.published&limit=1`,
      {
        cache: "no-store",
        headers: {
          apikey: env.anonKey,
          Authorization: `Bearer ${env.anonKey}`,
        },
      },
    );
    if (res.ok) {
      const rows = (await res.json()) as Pick<
        SavedInvitation,
        "title" | "config"
      >[];
      row = rows[0] ?? null;
    }
  } catch {
    row = null;
  }

  if (!row) {
    return {
      description: "Mời bạn xem thiệp mời sinh nhật và xác nhận tham dự.",
      robots: { follow: false, index: false },
      title: "Thiệp mời sinh nhật",
    };
  }

  const name = (row.config?.content?.name ?? "").trim() || row.title;
  const headline =
    (row.config?.content?.headline ?? "").trim() || "Mừng sinh nhật!";
  const venue = (row.config?.content?.venue ?? "").trim();
  const descriptionParts = [headline, venue].filter(Boolean);
  const ogImageUrl = extractOgImageUrl(row.config);

  return {
    description:
      descriptionParts.join(" · ") ||
      "Mời bạn mở thiệp và xác nhận tham dự.",
    openGraph: {
      description:
        descriptionParts.join(" · ") ||
        "Mời bạn mở thiệp và xác nhận tham dự.",
      title: `Thiệp mời sinh nhật ${name}`,
      ...(ogImageUrl ? { images: [{ url: ogImageUrl }] } : {}),
    },
    robots: { follow: false, index: false },
    title: `Thiệp mời sinh nhật ${name}`,
  };
}

export default function PublicInvitationPage({
  params,
  searchParams,
}: PublicInvitationPageProps) {
  return (
    <main>
      <Suspense fallback={<PublicInvitationLoading />}>
        <PublicInvitationLoader params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function PublicInvitationLoader({
  params,
  searchParams,
}: PublicInvitationPageProps) {
  await connection();
  const { slug } = await params;
  const query = await searchParams;
  const recipient = Array.isArray(query.to) ? query.to[0] : query.to;
  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return (
      <section className="mx-auto max-w-2xl px-5 py-20 text-center sm:px-8">
        <h1 className="text-2xl font-semibold text-sage-950">
          Chưa cấu hình kết nối Supabase
        </h1>
        <p className="mt-3 text-sm leading-6 text-sage-950/70">
          Vui lòng thêm thông tin Supabase vào <code>.env.local</code> để hiển
          thị thiệp mời.
        </p>
      </section>
    );
  }

  const { data } = await supabase
    .from("invitations")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  const invitation = data as SavedInvitation | null;

  if (invitation && isInvitationExpired(invitation.expires_at)) {
    await purgeExpiredInvitations(invitation.user_id);
    notFound();
  }

  if (!invitation) {
    const { data: state } = await supabase.rpc("get_invitation_public_state", {
      p_slug: slug,
    });

    if (state === "disabled") {
      return (
        <section className="mx-auto max-w-xl px-5 py-20 text-center sm:px-8">
          <div className="rounded-3xl border border-sage-100 bg-white p-8 shadow-[0_8px_30px_rgba(34,58,48,0.05)] sm:p-10">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sage-700">
              Thiệp mời tạm đóng
            </p>
            <h1 className="mt-3 text-2xl font-semibold text-sage-950 sm:text-3xl">
              Đường link này hiện đang được chủ thiệp tạm tắt
            </h1>
            <p className="mt-3 text-sm leading-6 text-sage-950/70">
              Chủ nhân buổi tiệc đã tạm khóa hoặc kết thúc việc chia sẻ đường
              dẫn này. Nếu cần, bạn hãy liên hệ trực tiếp với người gửi thiệp.
            </p>
            <Link
              className="mt-7 inline-flex min-h-11 items-center justify-center rounded-full bg-sage-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sage-800"
              href="/"
            >
              Về trang chủ
            </Link>
          </div>
        </section>
      );
    }

    notFound();
  }

  const admin = createSupabaseAdminClient();
  let showBranding = true;
  if (admin) {
    const { data: ownerProfile } = await admin
      .from("profiles")
      .select("plan_tier")
      .eq("id", invitation.user_id)
      .maybeSingle();
    showBranding = getPlanLimits(
      (ownerProfile as { plan_tier?: string } | null)?.plan_tier,
    ).showBrandingWatermark;
  }

  const isPublished = invitation.status === "published";
  const rawContent = invitation.config?.content;
  const safeConfig = {
    ...invitation.config,
    content: {
      age: rawContent?.age ?? "",
      date: rawContent?.date ?? "",
      galleryImages: rawContent?.galleryImages ?? [],
      headline: rawContent?.headline ?? "",
      imageDataUrl: rawContent?.imageDataUrl ?? "",
      mapUrl: rawContent?.mapUrl ?? "",
      message: rawContent?.message ?? "",
      name: rawContent?.name ?? "",
      time: rawContent?.time ?? "",
      venue: rawContent?.venue ?? "",
    },
  };

  return (
    <section className="mx-auto max-w-4xl px-3 pb-16 pt-6 sm:px-8 sm:pb-24 sm:pt-12">
      {!isPublished ? (
        <div className="mx-auto mb-6 max-w-md rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-950">
          <p className="font-semibold">
            {invitation.status === "disabled"
              ? "Link thiệp đang tạm tắt (chế độ xem của chủ thiệp)"
              : "Thiệp đang ở trạng thái Bản nháp (chế độ xem của chủ thiệp)"}
          </p>
          <p className="mt-1">
            Khách mời mở link này sẽ chưa xem được thiệp cho tới khi bạn bật
            trạng thái công khai trong{" "}
            <Link className="font-semibold underline" href="/thiep-cua-toi">
              Thiệp của tôi
            </Link>
            .
          </p>
        </div>
      ) : null}

      <InvitationPreview
        autoPlayMusic={isPublished}
        cardTitle={invitation.title}
        config={safeConfig}
        enableMusic
        invitationId={isPublished ? invitation.id : undefined}
        recipient={recipient}
        showBranding={showBranding}
      />
    </section>
  );
}

function PublicInvitationLoading() {
  return (
    <section className="mx-auto min-h-96 max-w-4xl px-5 py-20 text-center sm:px-8">
      <p className="text-sm font-medium text-sage-700">
        Đang mở thiệp mời sinh nhật...
      </p>
    </section>
  );
}

