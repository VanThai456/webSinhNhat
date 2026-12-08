"use client";

import { useState, type FormEvent } from "react";
import {
  getSafeHttpUrl,
  resolveFontFamily,
  resolveThemeColors,
  type EffectId,
  type FrameId,
  type InvitationConfig,
} from "@/lib/invitation-config";
import { submitPublicRsvp } from "@/lib/invitations-repo";

const CONFETTI_PIECES = [
  { delay: "0s", duration: "5.4s", left: "10%", size: 7 },
  { delay: "1.1s", duration: "6.2s", left: "24%", size: 6 },
  { delay: "0.4s", duration: "5.8s", left: "42%", size: 8 },
  { delay: "1.9s", duration: "6.5s", left: "61%", size: 6 },
  { delay: "0.8s", duration: "5.2s", left: "78%", size: 7 },
  { delay: "2.3s", duration: "6.1s", left: "90%", size: 6 },
];

const SPARKLE_POSITIONS = [
  { delay: "0s", left: "12%", top: "14%" },
  { delay: "0.9s", left: "84%", top: "16%" },
  { delay: "1.6s", left: "18%", top: "68%" },
  { delay: "0.5s", left: "86%", top: "58%" },
  { delay: "1.2s", left: "50%", top: "8%" },
];

const BUBBLE_POSITIONS = [
  { delay: "0s", left: "14%", size: 22 },
  { delay: "1.4s", left: "34%", size: 16 },
  { delay: "2.2s", left: "66%", size: 24 },
  { delay: "0.7s", left: "84%", size: 18 },
];

export function InvitationPreview({
  cardTitle,
  config,
  interactiveRsvp = false,
  invitationId,
}: {
  cardTitle?: string;
  config: InvitationConfig;
  interactiveRsvp?: boolean;
  invitationId?: string;
}) {
  const colors = resolveThemeColors(config.theme);
  const fontFamily = resolveFontFamily(config.theme.fontId);
  const { content, sections, theme } = config;
  const isGuestView = Boolean(invitationId);

  const displayName = content.name.trim() || "Tên nhân vật chính";
  const displayHeadline = content.headline.trim() || "Mừng sinh nhật!";
  const displayAge = content.age.trim() || "Tuổi mới thật rực rỡ";
  const displayDate = content.date ? formatDate(content.date) : "Ngày tổ chức";
  const displayVenue = content.venue.trim() || "Địa điểm tổ chức";
  const displayMessage =
    content.message.trim() || "Thân mời bạn đến chung vui cùng gia đình.";
  const safeMapUrl = getSafeHttpUrl(content.mapUrl);

  const isEditorial = theme.layoutId === "editorial-split";
  const isPhotoHero = theme.layoutId === "photo-hero";
  const isMinimal = theme.layoutId === "minimal-card";

  const shouldShowImageBlock =
    sections.showImage && (!isGuestView || Boolean(content.imageDataUrl));
  const shouldShowMapBlock =
    sections.showVenueMap && (!isGuestView || Boolean(safeMapUrl));

  return (
    <article
      aria-label={`Bản xem trước thiệp ${cardTitle ?? displayName}`}
      className="relative mx-auto w-full max-w-md overflow-hidden rounded-[2rem] border border-white/80 shadow-[0_20px_60px_rgba(80,35,60,0.12)]"
      style={{
        backgroundColor: colors.background,
        color: colors.text,
        fontFamily,
      }}
    >
      <EffectLayer accent={colors.accent} effectId={theme.effectId} />
      <FrameLayer accent={colors.accent} frameId={theme.frameId} />

      <div
        className={`relative z-10 flex min-h-[30rem] flex-col ${
          isPhotoHero ? "px-6 pb-8 pt-6 sm:px-7" : "px-7 py-10 sm:px-8"
        } ${isEditorial ? "text-left" : "items-center text-center"}`}
      >
        {isPhotoHero && shouldShowImageBlock ? (
          <div className="mb-6 w-full">
            <PhotoBlock
              accent={colors.accent}
              imageDataUrl={content.imageDataUrl}
              tall
            />
          </div>
        ) : null}

        <p
          className="text-[0.68rem] font-semibold uppercase tracking-[0.24em]"
          style={{ color: colors.accent }}
        >
          Thiệp mời sinh nhật
        </p>

        {isMinimal ? (
          <h2
            className="mt-6 text-4xl font-semibold leading-tight tracking-tight"
            style={{ color: colors.accent }}
          >
            {displayName}
          </h2>
        ) : (
          <h2
            className="mt-5 text-3xl font-semibold leading-tight"
            style={{ color: colors.accent }}
          >
            {displayName}
          </h2>
        )}

        {sections.showAge ? (
          <p className="mt-2 text-sm opacity-80">{displayAge}</p>
        ) : null}

        {isEditorial ? (
          <div
            className="my-5 h-0.5 w-14 rounded-full opacity-40"
            style={{ backgroundColor: colors.accent }}
          />
        ) : (
          <div
            className="my-5 h-px w-16 opacity-30"
            style={{ backgroundColor: colors.accent }}
          />
        )}

        <p
          className="text-2xl font-semibold leading-snug"
          style={{ color: colors.accent }}
        >
          {displayHeadline}
        </p>

        {!isPhotoHero && shouldShowImageBlock ? (
          <div className="mt-5 w-full">
            <PhotoBlock
              accent={colors.accent}
              imageDataUrl={content.imageDataUrl}
            />
          </div>
        ) : null}

        {isEditorial ? (
          <div className="mt-6 grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
            <div
              className="rounded-2xl border p-3.5"
              style={{
                backgroundColor: colors.surface,
                borderColor: `${colors.accent}25`,
              }}
            >
              <p
                className="text-[0.65rem] font-semibold uppercase tracking-[0.16em]"
                style={{ color: colors.accent }}
              >
                Thời gian
              </p>
              <p className="mt-1 text-sm font-medium">
                {displayDate}
                {content.time ? ` · ${content.time}` : ""}
              </p>
            </div>
            <div
              className="rounded-2xl border p-3.5"
              style={{
                backgroundColor: colors.surface,
                borderColor: `${colors.accent}25`,
              }}
            >
              <p
                className="text-[0.65rem] font-semibold uppercase tracking-[0.16em]"
                style={{ color: colors.accent }}
              >
                Địa điểm
              </p>
              <p className="mt-1 text-sm font-medium">{displayVenue}</p>
            </div>
          </div>
        ) : isMinimal ? (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs font-medium">
            <span
              className="rounded-full border px-3.5 py-1.5"
              style={{
                backgroundColor: colors.surface,
                borderColor: `${colors.accent}30`,
                color: colors.accent,
              }}
            >
              {displayDate}
              {content.time ? ` · ${content.time}` : ""}
            </span>
            <span
              className="rounded-full border px-3.5 py-1.5"
              style={{
                backgroundColor: colors.surface,
                borderColor: `${colors.accent}30`,
                color: colors.accent,
              }}
            >
              {displayVenue}
            </span>
          </div>
        ) : (
          <div className="mt-5 space-y-1 text-sm">
            <p className="font-medium">
              {displayDate}
              {content.time ? ` · ${content.time}` : ""}
            </p>
            <p className="opacity-85">{displayVenue}</p>
          </div>
        )}

        {shouldShowMapBlock ? (
          <div className={`mt-3 ${isEditorial ? "" : "flex justify-center"}`}>
            {safeMapUrl ? (
              <a
                className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition hover:opacity-80"
                href={safeMapUrl}
                rel="noopener noreferrer"
                style={{
                  backgroundColor: colors.surface,
                  borderColor: `${colors.accent}40`,
                  color: colors.accent,
                }}
                target="_blank"
              >
                <span>Mở bản đồ chỉ đường</span>
                <span aria-hidden="true">&nearr;</span>
              </a>
            ) : (
              <span
                className="inline-flex items-center rounded-full border border-dashed px-3.5 py-1 text-[0.7rem] opacity-65"
                style={{ borderColor: `${colors.accent}45` }}
              >
                Nút chỉ đường Google Maps (hiển thị khi dán link)
              </span>
            )}
          </div>
        ) : null}

        {sections.showMessage ? (
          <p
            className={`mt-6 whitespace-pre-wrap text-sm leading-6 opacity-90 ${
              isEditorial ? "max-w-none" : "max-w-xs"
            }`}
          >
            {displayMessage}
          </p>
        ) : null}

        {sections.showRsvp ? (
          <InvitationRsvp
            accent={colors.accent}
            interactive={interactiveRsvp || isGuestView}
            invitationId={invitationId}
            surface={colors.surface}
          />
        ) : null}
      </div>
    </article>
  );
}

function PhotoBlock({
  accent,
  imageDataUrl,
  tall = false,
}: {
  accent: string;
  imageDataUrl: string;
  tall?: boolean;
}) {
  if (imageDataUrl) {
    return (
      <div
        className={`overflow-hidden rounded-2xl border ${
          tall ? "h-52" : "mx-auto h-44 max-w-xs"
        }`}
        style={{ borderColor: `${accent}28` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt="Ảnh thiệp mời sinh nhật"
          className="size-full object-cover"
          src={imageDataUrl}
        />
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed px-4 text-center text-xs opacity-70 ${
        tall ? "h-44" : "mx-auto h-32 max-w-xs"
      }`}
      style={{ borderColor: `${accent}45` }}
    >
      <span className="font-semibold">Khung hình ảnh kỷ niệm</span>
      <span className="mt-1 text-[0.7rem]">
        Tải ảnh từ máy để xem trực tiếp tại đây
      </span>
    </div>
  );
}

export function InvitationRsvp({
  accent,
  interactive,
  invitationId,
  surface,
}: {
  accent: string;
  interactive: boolean;
  invitationId?: string;
  surface: string;
}) {
  const isLive = Boolean(invitationId);
  const [guestName, setGuestName] = useState("");
  const [attending, setAttending] = useState<"yes" | "no">("yes");
  const [companions, setCompanions] = useState("0");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!interactive) {
      return;
    }

    setSubmitError("");

    if (!invitationId) {
      setSubmitted(true);
      return;
    }

    setSubmitting(true);
    try {
      await submitPublicRsvp({
        attending: attending === "yes",
        companions: Number(companions) || 0,
        guestName,
        invitationId,
        note,
      });
      setSubmitted(true);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Không thể gửi xác nhận lúc này.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setSubmitted(false);
    setSubmitError("");
    if (isLive) {
      setGuestName("");
      setNote("");
      setCompanions("0");
      setAttending("yes");
    }
  }

  return (
    <div
      className="mt-7 w-full rounded-2xl border p-4 text-left"
      style={{
        backgroundColor: surface,
        borderColor: `${accent}26`,
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <p
          className="text-xs font-semibold uppercase tracking-[0.16em]"
          style={{ color: accent }}
        >
          Xác nhận tham dự (RSVP)
        </p>
        {!isLive ? (
          <span
            className="rounded-full px-2 py-0.5 text-[0.65rem] font-medium"
            style={{
              backgroundColor: `${accent}14`,
              color: accent,
            }}
          >
            Khung khách xem
          </span>
        ) : null}
      </div>

      {submitted ? (
        <div className="mt-3 space-y-2 text-xs leading-5">
          <p className="font-semibold" style={{ color: accent }}>
            {isLive
              ? attending === "yes"
                ? `Cảm ơn ${guestName}! Đã ghi nhận bạn sẽ tham dự (${1 + (Number(companions) || 0)} người).`
                : `Cảm ơn ${guestName}! Đã gửi phản hồi tới chủ nhân buổi tiệc.`
              : attending === "yes"
                ? `Đã ghi nhận thử: ${guestName || "Khách mời"} sẽ tham dự (đi cùng ${companions} người).`
                : `Đã ghi nhận thử: ${guestName || "Khách mời"} rất tiếc không tham dự được.`}
          </p>
          {!isLive ? (
            <p className="opacity-70">
              Đây là bản xem trước. Khi khách mở link công khai, phản hồi thật
              sẽ được gửi về danh sách riêng của bạn.
            </p>
          ) : null}
          <button
            className="rounded-full border px-3 py-1 text-[0.7rem] font-semibold"
            onClick={handleReset}
            style={{ borderColor: `${accent}40`, color: accent }}
            type="button"
          >
            {isLive ? "Gửi thêm phản hồi khác" : "Thử lại RSVP"}
          </button>
        </div>
      ) : (
        <form className="mt-3 space-y-2.5" onSubmit={handleSubmit}>
          <input
            aria-label="Tên khách mời"
            className="w-full rounded-xl border bg-white/90 px-3 py-2 text-xs outline-none"
            disabled={!interactive || submitting}
            onChange={(event) => setGuestName(event.target.value)}
            placeholder="Tên của bạn"
            required={interactive}
            style={{ borderColor: `${accent}30` }}
            type="text"
            value={guestName}
          />

          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              className="rounded-xl border px-2.5 py-2 font-medium transition"
              disabled={!interactive || submitting}
              onClick={() => setAttending("yes")}
              style={{
                backgroundColor: attending === "yes" ? accent : "transparent",
                borderColor: `${accent}45`,
                color: attending === "yes" ? "#ffffff" : accent,
              }}
              type="button"
            >
              Sẽ tham dự
            </button>
            <button
              className="rounded-xl border px-2.5 py-2 font-medium transition"
              disabled={!interactive || submitting}
              onClick={() => setAttending("no")}
              style={{
                backgroundColor: attending === "no" ? accent : "transparent",
                borderColor: `${accent}45`,
                color: attending === "no" ? "#ffffff" : accent,
              }}
              type="button"
            >
              Không tham dự
            </button>
          </div>

          {attending === "yes" ? (
            <label className="flex items-center justify-between gap-2 text-xs">
              <span className="opacity-80">Số người đi cùng thêm:</span>
              <select
                className="rounded-xl border bg-white/90 px-2.5 py-1.5 text-xs outline-none"
                disabled={!interactive || submitting}
                onChange={(event) => setCompanions(event.target.value)}
                style={{ borderColor: `${accent}30` }}
                value={companions}
              >
                <option value="0">0 (chỉ mình tôi)</option>
                <option value="1">+1 người</option>
                <option value="2">+2 người</option>
                <option value="3">+3 người</option>
                <option value="4">+4 người</option>
              </select>
            </label>
          ) : null}

          {isLive ? (
            <input
              aria-label="Lời chúc hoặc ghi chú"
              className="w-full rounded-xl border bg-white/90 px-3 py-2 text-xs outline-none"
              disabled={submitting}
              maxLength={300}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Lời chúc hoặc ghi chú (không bắt buộc)"
              style={{ borderColor: `${accent}30` }}
              type="text"
              value={note}
            />
          ) : null}

          {submitError ? (
            <p className="text-xs font-medium text-red-700">{submitError}</p>
          ) : null}

          <button
            className="w-full rounded-full py-2 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-75"
            disabled={!interactive || submitting}
            style={{ backgroundColor: accent }}
            type="submit"
          >
            {submitting
              ? "Đang gửi xác nhận..."
              : isLive
                ? "Gửi xác nhận tham dự"
                : interactive
                  ? "Gửi xác nhận thử"
                  : "Gửi xác nhận tham dự"}
          </button>
        </form>
      )}
    </div>
  );
}

function FrameLayer({
  accent,
  frameId,
}: {
  accent: string;
  frameId: FrameId;
}) {
  if (frameId === "none") {
    return null;
  }

  if (frameId === "double-line") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 rounded-[1.5rem] border"
        style={{ borderColor: `${accent}45` }}
      >
        <div
          className="absolute inset-1.5 rounded-[1.2rem] border"
          style={{ borderColor: `${accent}25` }}
        />
      </div>
    );
  }

  if (frameId === "dashed-stamp") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 rounded-[1.5rem] border-2 border-dashed"
        style={{ borderColor: `${accent}45` }}
      />
    );
  }

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <CornerFloral accent={accent} className="left-3 top-3" />
      <CornerFloral accent={accent} className="right-3 top-3 rotate-90" />
      <CornerFloral accent={accent} className="bottom-3 right-3 rotate-180" />
      <CornerFloral accent={accent} className="bottom-3 left-3 -rotate-90" />
    </div>
  );
}

function CornerFloral({
  accent,
  className,
}: {
  accent: string;
  className: string;
}) {
  return (
    <svg
      className={`absolute size-11 opacity-55 ${className}`}
      fill="none"
      viewBox="0 0 48 48"
    >
      <path
        d="M8 32C8 18 18 8 32 8"
        stroke={accent}
        strokeLinecap="round"
        strokeWidth="1.6"
      />
      <circle cx="14" cy="14" fill={accent} fillOpacity="0.35" r="3" />
      <circle cx="24" cy="10" fill={accent} fillOpacity="0.25" r="2" />
      <circle cx="10" cy="24" fill={accent} fillOpacity="0.25" r="2" />
    </svg>
  );
}

function EffectLayer({
  accent,
  effectId,
}: {
  accent: string;
  effectId: EffectId;
}) {
  if (effectId === "none") {
    return null;
  }

  if (effectId === "confetti") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden"
      >
        {CONFETTI_PIECES.map((piece, index) => (
          <span
            className="animate-invite-confetti absolute top-0 rounded-sm"
            key={index}
            style={{
              animationDelay: piece.delay,
              animationDuration: piece.duration,
              backgroundColor: index % 2 === 0 ? accent : `${accent}85`,
              height: piece.size * 1.4,
              left: piece.left,
              width: piece.size,
            }}
          />
        ))}
      </div>
    );
  }

  if (effectId === "sparkles") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden"
      >
        {SPARKLE_POSITIONS.map((item, index) => (
          <svg
            className="animate-invite-sparkle absolute size-4"
            fill={accent}
            key={index}
            style={{
              animationDelay: item.delay,
              left: item.left,
              top: item.top,
            }}
            viewBox="0 0 24 24"
          >
            <path d="M12 2l2.1 6.9L21 11l-6.9 2.1L12 20l-2.1-6.9L3 11l6.9-2.1L12 2z" />
          </svg>
        ))}
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden"
    >
      {BUBBLE_POSITIONS.map((bubble, index) => (
        <span
          className="animate-invite-bubble absolute bottom-0 rounded-full border"
          key={index}
          style={{
            animationDelay: bubble.delay,
            backgroundColor: `${accent}12`,
            borderColor: `${accent}35`,
            height: bubble.size,
            left: bubble.left,
            width: bubble.size,
          }}
        />
      ))}
    </div>
  );
}

function formatDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) {
    return value;
  }

  return new Intl.DateTimeFormat("vi-VN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}
