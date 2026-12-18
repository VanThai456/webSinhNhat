"use client";

import { isLightHexColor } from "@/lib/invitation-config";

/**
 * Shared top-left auto-scroll & top-right music icon-only floating controls
 * used identically in both StudioEditor and live InvitationPreview.
 */
export function InvitationCornerControls({
  autoScrollBg = "#ffffff",
  autoScrolling,
  musicBg = "#2f5543",
  musicPlaying,
  onToggleAutoScroll,
  onToggleMusic,
  showAutoScroll,
  showMusic,
}: {
  autoScrollBg?: string;
  autoScrolling: boolean;
  musicBg?: string;
  musicPlaying: boolean;
  onToggleAutoScroll: () => void;
  onToggleMusic: () => void;
  showAutoScroll: boolean;
  showMusic: boolean;
}) {
  if (!showAutoScroll && !showMusic) {
    return null;
  }

  const scrollLightBg = isLightHexColor(autoScrollBg);
  const musicLightBg = isLightHexColor(musicBg);

  return (
    <div
      className="pointer-events-none sticky top-1.5 z-40 -mb-9 flex h-9 items-start justify-between px-2.5 pt-1"
      data-preview-control="true"
    >
      {showAutoScroll ? (
        <button
          aria-label={
            autoScrolling ? "Dừng tự động cuộn" : "Tự động cuộn xem thiệp"
          }
          aria-pressed={autoScrolling}
          className={`pointer-events-auto inline-flex size-8 items-center justify-center rounded-full border shadow-md backdrop-blur-md transition hover:scale-105 sm:size-9 ${
            autoScrolling
              ? "border-amber-200 bg-peach-500 text-white"
              : scrollLightBg
                ? "border-sage-950/15 text-sage-950"
                : "border-white/55 text-white"
          }`}
          onClick={onToggleAutoScroll}
          style={autoScrolling ? undefined : { backgroundColor: autoScrollBg }}
          title={autoScrolling ? "Dừng tự động cuộn" : "Tự động cuộn"}
          type="button"
        >
          {autoScrolling ? (
            <svg
              aria-hidden="true"
              className="size-3.5 sm:size-4"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <rect height="14" rx="1.5" width="4.5" x="6" y="5" />
              <rect height="14" rx="1.5" width="4.5" x="13.5" y="5" />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              className="size-3.5 translate-x-[1px] sm:size-4"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M7.5 5.25a1 1 0 0 1 1.52-.85l10 6.25a1 1 0 0 1 0 1.7l-10 6.25a1 1 0 0 1-1.52-.85V5.25Z" />
            </svg>
          )}
        </button>
      ) : (
        <span aria-hidden="true" />
      )}

      {showMusic ? (
        <button
          aria-label={musicPlaying ? "Tắt nhạc nền" : "Bật nhạc nền"}
          aria-pressed={musicPlaying}
          className={`pointer-events-auto relative inline-flex size-8 items-center justify-center rounded-full border shadow-md backdrop-blur-md transition hover:scale-105 sm:size-9 ${
            musicLightBg
              ? "border-sage-950/15 text-sage-950"
              : "border-white/55 text-white"
          }`}
          onClick={onToggleMusic}
          style={{ backgroundColor: musicBg }}
          title={musicPlaying ? "Tắt nhạc nền" : "Bật nhạc nền"}
          type="button"
        >
          <svg
            aria-hidden="true"
            className={`size-4 ${musicPlaying ? "animate-pulse" : ""}`}
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path d="M9 18V6l10-2v12" />
            <circle cx="6.5" cy="18" r="2.5" />
            <circle cx="16.5" cy="16" r="2.5" />
            {!musicPlaying ? (
              <path d="M4 4l16 16" strokeWidth="2.2" />
            ) : null}
          </svg>
        </button>
      ) : (
        <span aria-hidden="true" />
      )}
    </div>
  );
}
