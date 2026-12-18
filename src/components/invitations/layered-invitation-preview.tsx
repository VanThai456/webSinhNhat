import Link from "next/link";
import type { ReactNode } from "react";
import {
  getSafeHttpUrl,
  isCanvasBlock,
  type InvitationConfig,
  type LayeredInvitation,
} from "@/lib/invitation-config";
import { StudioCanvas } from "./studio-canvas";

export function LayeredInvitationPreview({
  config,
  effects,
  layout,
  onToggleMusic,
  rsvp,
  showBranding = true,
}: {
  config: InvitationConfig;
  effects?: ReactNode;
  layout: LayeredInvitation;
  onToggleMusic?: () => void;
  rsvp: ReactNode;
  showBranding?: boolean;
}) {
  const { content, sections } = config;
  const mapUrl = getSafeHttpUrl(content.mapUrl);
  const formattedDate = content.date
    ? content.date.split("-").reverse().join("/")
    : "";

  return (
    <article className="relative mx-auto w-full max-w-md overflow-hidden rounded-[2rem] border border-sage-200/80 bg-white text-sage-950 shadow-[0_22px_60px_rgba(22,38,32,0.14)] [container-type:inline-size]">
      {effects}
      <div className="relative">
        {layout.blocks.map((block, index) => {
          if (isCanvasBlock(block)) {
            if (
              block.layers.length === 0 &&
              !block.backgroundImage?.src &&
              layout.blocks.length > 1
            ) {
              return null;
            }
            return (
              <StudioCanvas
                block={block}
                content={content}
                isFirstBlock={index === 0}
                key={block.id}
                onToggleMusic={onToggleMusic}
                rsvpSlot={rsvp}
                sections={sections}
              />
            );
          }

          if (block.id === "rsvp") {
            return sections.showRsvp ? (
              <div
                className="relative z-0 p-4 sm:p-6"
                key={block.id}
                style={{ background: block.background || "#faf8f4" }}
              >
                {rsvp}
              </div>
            ) : null;
          }

          const accent = block.accentColor || "#2f5543";
          const text = block.textColor || "#162620";

          return (
            <section
              className="relative z-0 space-y-3 px-6 py-8 text-center break-words"
              key={block.id}
              style={{
                background: block.background || "#ffffff",
                color: text,
              }}
            >
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.2em]"
                style={{ color: accent }}
              >
                Trân trọng kính mời
              </p>
              <h2 className="font-[family-name:var(--font-lora)] text-xl font-bold">
                Thông tin buổi tiệc
              </h2>
              <p className="text-sm font-semibold">
                {[content.time, formattedDate].filter(Boolean).join(" · ") ||
                  "Thời gian tổ chức sẽ được cập nhật"}
              </p>
              <p className="text-sm opacity-85">
                {content.venue || "Địa điểm tổ chức"}
              </p>
              {sections.showMessage && content.message ? (
                <p className="mx-auto max-w-sm whitespace-pre-wrap pt-1 text-sm leading-6 opacity-80">
                  {content.message}
                </p>
              ) : null}
              {sections.showVenueMap && mapUrl ? (
                <div className="pt-2">
                  <a
                    className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition hover:opacity-80"
                    href={mapUrl}
                    rel="noreferrer"
                    style={{
                      borderColor: `${accent}45`,
                      color: accent,
                    }}
                    target="_blank"
                  >
                    <span>Mở Google Maps chỉ đường</span>
                    <span aria-hidden="true">&nearr;</span>
                  </a>
                </div>
              ) : null}
            </section>
          );
        })}
      </div>
      {showBranding ? (
        <div className="border-t border-sage-100/80 bg-[#faf8f4]/90 px-4 py-2 text-center text-[11px] font-medium text-sage-900/60">
          <Link
            className="inline-flex items-center gap-1 transition-colors hover:text-sage-950"
            href="/"
            rel="noopener noreferrer"
            target="_blank"
          >
            <span>Thiết kế thiệp trực tuyến miễn phí tại</span>
            <span className="font-semibold text-sage-800 underline decoration-sage-300 underline-offset-2">
              LiveBday
            </span>
          </Link>
        </div>
      ) : null}
    </article>
  );
}
