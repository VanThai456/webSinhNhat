import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { InvitationPreview } from "@/components/invitations/invitation-preview";
import { NangHongExperience } from "../../../components/nang-hong-experience";
import type { SavedInvitation } from "../../../lib/invitations-repo";
import { createSupabasePublicClient } from "../../../lib/supabase/public";
import { createSupabaseServerClient } from "../../../lib/supabase/server";

type PublicInvitationPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ to?: string | string[] }>;
};

export async function generateMetadata({
  params,
}: Pick<PublicInvitationPageProps, "params">): Promise<Metadata> {
  const { slug } = await params;
  const supabase = createSupabasePublicClient();

  if (!supabase) {
    return {
      title: "Thiệp mời sinh nhật | Thiệp Mời",
    };
  }

  const { data } = await supabase
    .from("invitations")
    .select("title, config")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  const row = data as Pick<SavedInvitation, "title" | "config"> | null;
  if (!row) {
    return {
      title: "Thiệp mời sinh nhật | Thiệp Mời",
      description: "Mời bạn xem thiệp mời sinh nhật và xác nhận tham dự.",
    };
  }

  const name = row.config.content.name.trim() || row.title;
  const headline = row.config.content.headline.trim() || "Mừng sinh nhật!";
  const venue = row.config.content.venue.trim();
  const descriptionParts = [headline, venue].filter(Boolean);
  const imageUrl = row.config.content.imageDataUrl;
  const hasHttpImage =
    typeof imageUrl === "string" &&
    (imageUrl.startsWith("https://") || imageUrl.startsWith("http://"));

  return {
    title: `Thiệp mời sinh nhật ${name} | Thiệp Mời`,
    description:
      descriptionParts.join(" · ") ||
      "Mời bạn mở thiệp và xác nhận tham dự.",
    openGraph: {
      title: `Thiệp mời sinh nhật ${name}`,
      description:
        descriptionParts.join(" · ") ||
        "Mời bạn mở thiệp và xác nhận tham dự.",
      ...(hasHttpImage ? { images: [{ url: imageUrl }] } : {}),
    },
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
  const { slug } = await params;
  const query = await searchParams;
  const recipient = Array.isArray(query.to) ? query.to[0] : query.to;
  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return (
      <section className="mx-auto max-w-2xl px-5 py-20 text-center sm:px-8">
        <h1 className="text-2xl font-semibold text-rose-950">
          Chưa cấu hình kết nối Supabase
        </h1>
        <p className="mt-3 text-sm leading-6 text-rose-950/70">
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

  if (!invitation) {
    const { data: state } = await supabase.rpc("get_invitation_public_state", {
      p_slug: slug,
    });

    if (state === "disabled") {
      return (
        <section className="mx-auto max-w-xl px-5 py-20 text-center sm:px-8">
          <div className="rounded-3xl border border-rose-100 bg-white p-8 shadow-[0_8px_30px_rgba(115,45,67,0.05)] sm:p-10">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-rose-700">
              Thiệp mời tạm đóng
            </p>
            <h1 className="mt-3 text-2xl font-semibold text-rose-950 sm:text-3xl">
              Đường link này hiện đang được chủ thiệp tạm tắt
            </h1>
            <p className="mt-3 text-sm leading-6 text-rose-950/70">
              Chủ nhân buổi tiệc đã tạm khóa hoặc kết thúc việc chia sẻ đường
              dẫn này. Nếu cần, bạn hãy liên hệ trực tiếp với người gửi thiệp.
            </p>
            <Link
              className="mt-7 inline-flex min-h-11 items-center justify-center rounded-full bg-rose-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-800"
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

  const isPublished = invitation.status === "published";

  if (isPublished && invitation.template_id === "ngay-dau-tien") {
    return (
      <NangHongExperience
        config={invitation.config}
        invitationId={invitation.id}
        recipient={recipient}
      />
    );
  }

  return (
    <section className="mx-auto max-w-4xl px-5 pb-16 pt-10 sm:px-8 sm:pb-24 sm:pt-14">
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
        cardTitle={invitation.title}
        config={invitation.config}
        invitationId={isPublished ? invitation.id : undefined}
      />
    </section>
  );
}

function PublicInvitationLoading() {
  return (
    <section className="mx-auto min-h-96 max-w-4xl px-5 py-20 text-center sm:px-8">
      <p className="text-sm font-medium text-rose-700">
        Đang mở thiệp mời sinh nhật...
      </p>
    </section>
  );
}

