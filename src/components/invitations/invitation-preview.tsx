"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  IFRAME_AUDIO_ALLOW_MESSAGE,
  IFRAME_AUDIO_STATE_MESSAGE,
  IFRAME_AUDIO_STOP_MESSAGE,
  IFRAME_AUDIO_SYNC_MESSAGE,
  IFRAME_AUDIO_TOGGLE_MESSAGE,
} from "@/lib/iframe-audio";
import {
  AUTO_SCROLL_SPEED_OPTIONS,
  ensureLayeredInvitation,
  resolveThemeColors,
  type EffectId,
  type InvitationConfig,
} from "@/lib/invitation-config";
import { submitPublicRsvp } from "@/lib/invitations-repo";
import { resolveInvitationMusicSrc } from "@/lib/studio-assets";
import { InvitationCornerControls } from "./invitation-corner-controls";
import { LayeredInvitationPreview } from "./layered-invitation-preview";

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
  autoPlayMusic = false,
  cardTitle,
  config,
  enableMusic = false,
  interactiveRsvp = false,
  invitationId,
  recipient,
  showBranding = true,
}: {
  autoPlayMusic?: boolean;
  cardTitle?: string;
  config: InvitationConfig;
  enableMusic?: boolean;
  interactiveRsvp?: boolean;
  invitationId?: string;
  recipient?: string;
  showBranding?: boolean;
}) {
  const colors = resolveThemeColors(config.theme);
  const isGuestView = Boolean(invitationId);
  const layered = ensureLayeredInvitation(config);
  const musicSrc = resolveInvitationMusicSrc(config.theme) ?? "";
  const hasMusic = enableMusic && Boolean(musicSrc);
  const showAutoScroll = config.theme.showAutoScroll !== false;
  const showMusicButton = hasMusic && config.theme.showMusicButton !== false;
  const autoScrollPxPerSec =
    AUTO_SCROLL_SPEED_OPTIONS.find(
      (opt) => opt.id === (config.theme.autoScrollSpeed ?? "normal"),
    )?.pxPerSec ?? 88;
  const effectiveAutoPlay =
    autoPlayMusic && config.theme.musicAutoPlay !== false;

  const [musicPlaying, setMusicPlaying] = useState(false);
  const [audioAllowed, setAudioAllowed] = useState(() => {
    if (!effectiveAutoPlay) return false;
    if (
      typeof window !== "undefined" &&
      window.self !== window.top &&
      (window.frameElement as HTMLElement | null)?.dataset.previewActive === "false"
    ) {
      return false;
    }
    return true;
  });
  const stoppedByParentRef = useRef(false);
  const [autoScrolling, setAutoScrolling] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const userPausedRef = useRef(false);
  const scrollFrameRef = useRef<number | null>(null);
  const cleanupScrollListenersRef = useRef<(() => void) | null>(null);

  const stopAutoScroll = useCallback((updateState = true) => {
    if (scrollFrameRef.current !== null) {
      window.cancelAnimationFrame(scrollFrameRef.current);
      scrollFrameRef.current = null;
    }
    if (cleanupScrollListenersRef.current) {
      cleanupScrollListenersRef.current();
      cleanupScrollListenersRef.current = null;
    }
    if (updateState) {
      setAutoScrolling(false);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (scrollFrameRef.current !== null) {
        window.cancelAnimationFrame(scrollFrameRef.current);
        scrollFrameRef.current = null;
      }
      if (cleanupScrollListenersRef.current) {
        cleanupScrollListenersRef.current();
        cleanupScrollListenersRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!hasMusic) return;

    const stopAudioNow = () => {
      const audio = audioRef.current;
      if (audio) {
        audio.muted = true;
        audio.pause();
        audio.currentTime = 0;
      }
      setMusicPlaying(false);
    };

    const getBridgeInfo = () => {
      if (window.self === window.top) {
        return { bridged: false, sessionId: "" };
      }
      const frameEl = window.frameElement as HTMLElement | null;
      return {
        bridged: frameEl?.dataset.audioBridge === "parent",
        sessionId: frameEl?.dataset.audioSession ?? "",
      };
    };

    function handleMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      const payload = event.data as {
        playing?: boolean;
        sessionId?: string;
        type?: string;
      } | null;
      const type = payload?.type;
      if (type === IFRAME_AUDIO_STOP_MESSAGE) {
        stoppedByParentRef.current = true;
        userPausedRef.current = true;
        setAudioAllowed(false);
        stopAudioNow();
      } else if (type === IFRAME_AUDIO_ALLOW_MESSAGE) {
        if (!effectiveAutoPlay) return;
        stoppedByParentRef.current = false;
        userPausedRef.current = false;
        setAudioAllowed(true);
      } else if (type === IFRAME_AUDIO_STATE_MESSAGE) {
        const bridge = getBridgeInfo();
        if (
          bridge.bridged &&
          (!bridge.sessionId || payload?.sessionId === bridge.sessionId)
        ) {
          setMusicPlaying(Boolean(payload?.playing));
        }
      }
    }

    const handlePageExit = () => {
      stoppedByParentRef.current = true;
      setAudioAllowed(false);
      stopAudioNow();
    };

    window.addEventListener("message", handleMessage);
    window.addEventListener("pagehide", handlePageExit);
    window.addEventListener("beforeunload", handlePageExit);

    const bridge = getBridgeInfo();
    if (bridge.bridged) {
      try {
        window.parent.postMessage(
          { sessionId: bridge.sessionId, type: IFRAME_AUDIO_SYNC_MESSAGE },
          window.location.origin,
        );
      } catch {
        // Ignore cross-origin errors
      }
    }

    return () => {
      window.removeEventListener("message", handleMessage);
      window.removeEventListener("pagehide", handlePageExit);
      window.removeEventListener("beforeunload", handlePageExit);
      stopAudioNow();
    };
  }, [effectiveAutoPlay, hasMusic]);

  useEffect(() => {
    const audio = audioRef.current;
    const isParentStopped = () => {
      if (stoppedByParentRef.current) return true;
      if (window.self !== window.top) {
        const frameEl = window.frameElement as HTMLElement | null;
        if (
          !frameEl ||
          !frameEl.isConnected ||
          frameEl.dataset.audioBridge === "parent" ||
          frameEl.dataset.previewActive === "false" ||
          frameEl.getAttribute("src") === "about:blank"
        ) {
          return true;
        }
      }
      return false;
    };

    if (!hasMusic || isParentStopped()) {
      if (audio && !audio.paused) {
        audio.muted = true;
        audio.pause();
        audio.currentTime = 0;
      }
      return;
    }
    if (!audioAllowed || !effectiveAutoPlay) {
      return;
    }
    if (!audio) return;

    let cancelled = false;

    const tryPlay = () => {
      if (cancelled || userPausedRef.current || isParentStopped()) return;
      audio.muted = false;
      audio
        .play()
        .then(() => {
          if (cancelled || isParentStopped()) {
            audio.muted = true;
            audio.pause();
            audio.currentTime = 0;
            setMusicPlaying(false);
            return;
          }
          setMusicPlaying(true);
        })
        .catch(() => {
          if (!cancelled) setMusicPlaying(false);
        });
    };

    tryPlay();

    const unlockOnGesture = () => {
      if (!cancelled && !userPausedRef.current && !isParentStopped() && audio.paused) {
        tryPlay();
      }
    };

    window.addEventListener("pointerdown", unlockOnGesture, { once: true });
    window.addEventListener("touchstart", unlockOnGesture, { once: true });

    return () => {
      cancelled = true;
      window.removeEventListener("pointerdown", unlockOnGesture);
      window.removeEventListener("touchstart", unlockOnGesture);
      audio.muted = true;
      audio.pause();
      audio.currentTime = 0;
    };
  }, [audioAllowed, effectiveAutoPlay, hasMusic, musicSrc]);

  function toggleMusic() {
    if (typeof window !== "undefined" && window.self !== window.top) {
      const frameEl = window.frameElement as HTMLElement | null;
      if (frameEl?.dataset.audioBridge === "parent") {
        try {
          window.parent.postMessage(
            {
              musicSrc,
              sessionId: frameEl.dataset.audioSession ?? "",
              type: IFRAME_AUDIO_TOGGLE_MESSAGE,
            },
            window.location.origin,
          );
        } catch {
          // Ignore cross-origin errors
        }
        return;
      }
    }

    const audio = audioRef.current;
    if (!audio) return;
    if (musicPlaying) {
      userPausedRef.current = true;
      audio.pause();
      setMusicPlaying(false);
    } else {
      userPausedRef.current = false;
      audio.muted = false;
      audio
        .play()
        .then(() => setMusicPlaying(true))
        .catch(() => setMusicPlaying(false));
    }
  }

  function findScrollContainer(el: HTMLElement | null): HTMLElement | null {
    let cur = el?.parentElement ?? null;
    while (cur) {
      if (cur === document.body || cur === document.documentElement) {
        break;
      }
      const style = window.getComputedStyle(cur);
      if (
        (style.overflowY === "auto" ||
          style.overflowY === "scroll" ||
          style.overflowY === "overlay") &&
        cur.scrollHeight > cur.clientHeight + 16
      ) {
        return cur;
      }
      cur = cur.parentElement;
    }
    return null;
  }

  function toggleAutoScroll() {
    if (autoScrolling) {
      stopAutoScroll();
      return;
    }

    stopAutoScroll(false);
    const container = findScrollContainer(rootRef.current);
    const scrollingEl =
      document.scrollingElement || document.documentElement;
    const getScrollTop = () =>
      container
        ? container.scrollTop
        : window.scrollY || scrollingEl.scrollTop || 0;
    const setScrollTop = (nextY: number) => {
      if (container) {
        container.scrollTop = nextY;
      } else {
        window.scrollTo({
          behavior: "instant" as ScrollBehavior,
          top: nextY,
        });
      }
    };
    const getMaxScroll = () =>
      container
        ? Math.max(0, container.scrollHeight - container.clientHeight)
        : Math.max(0, scrollingEl.scrollHeight - window.innerHeight);

    const maxScroll = getMaxScroll();
    if (maxScroll <= 8) return;

    const startScroll = getScrollTop();
    const distance = Math.max(0, maxScroll - startScroll);
    if (distance <= 4) return;

    const handleUserInterrupt = (event: Event) => {
      const target = event.target as Element | null;
      if (
        (event.type === "pointerdown" || event.type === "touchstart") &&
        target?.closest("[data-preview-control]")
      ) {
        return;
      }
      stopAutoScroll();
    };

    window.addEventListener("wheel", handleUserInterrupt, { passive: true });
    window.addEventListener("touchstart", handleUserInterrupt, {
      passive: true,
    });
    window.addEventListener("pointerdown", handleUserInterrupt, {
      passive: true,
    });
    window.addEventListener("keydown", handleUserInterrupt);

    cleanupScrollListenersRef.current = () => {
      window.removeEventListener("wheel", handleUserInterrupt);
      window.removeEventListener("touchstart", handleUserInterrupt);
      window.removeEventListener("pointerdown", handleUserInterrupt);
      window.removeEventListener("keydown", handleUserInterrupt);
    };

    setAutoScrolling(true);
    const prevScrollBehavior = container ? container.style.scrollBehavior : "";
    if (container) {
      container.style.scrollBehavior = "auto";
    }
    const pixelsPerSecond = autoScrollPxPerSec;
    const durationMs = Math.max(350, (distance / pixelsPerSecond) * 1000);
    let startTime: number | null = null;

    const step = (time: number) => {
      startTime ??= time;
      const elapsed = time - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      setScrollTop(startScroll + distance * progress);

      if (progress < 1) {
        scrollFrameRef.current = window.requestAnimationFrame(step);
      } else {
        if (container) {
          container.style.scrollBehavior = prevScrollBehavior;
        }
        stopAutoScroll();
      }
    };

    scrollFrameRef.current = window.requestAnimationFrame(step);
  }

  return (
    <div
      aria-label={`Thiệp ${cardTitle ?? (config.content.name || "sinh nhật")}`}
      className="relative mx-auto w-full max-w-md"
      ref={rootRef}
    >
      {recipient ? (
        <div className="mb-3 rounded-2xl border border-sage-200 bg-white/90 px-4 py-2 text-center text-xs font-medium text-sage-900 shadow-xs">
          Thân gửi: <span className="font-bold">{recipient}</span>
        </div>
      ) : null}

      {hasMusic ? (
        <audio loop preload="auto" ref={audioRef} src={musicSrc} />
      ) : null}

      <InvitationCornerControls
        autoScrollBg={config.theme.autoScrollBtnColor || "#ffffff"}
        autoScrolling={autoScrolling}
        musicBg={config.theme.musicBtnColor || "#2f5543"}
        musicPlaying={musicPlaying}
        onToggleAutoScroll={toggleAutoScroll}
        onToggleMusic={toggleMusic}
        showAutoScroll={showAutoScroll}
        showMusic={showMusicButton}
      />

      <LayeredInvitationPreview
        config={config}
        effects={<EffectLayer accent={colors.accent} effectId={config.theme.effectId} />}
        layout={layered}
        onToggleMusic={hasMusic ? toggleMusic : undefined}
        rsvp={
          <InvitationRsvp
            accent={colors.accent}
            interactive={interactiveRsvp || isGuestView}
            invitationId={invitationId}
            surface={colors.surface}
          />
        }
        showBranding={showBranding}
      />
    </div>
  );
}

function InvitationRsvp({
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
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!interactive || !guestName.trim() || submitting) {
      return;
    }

    setSubmitError("");
    if (isLive && invitationId) {
      setSubmitting(true);
      try {
        await submitPublicRsvp({
          attending: attending === "yes",
          companions: attending === "yes" ? Number(companions) : 0,
          guestName: guestName.trim(),
          invitationId,
          note: note.trim() || undefined,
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
      return;
    }

    setSubmitted(true);
  }

  return (
    <div
      className="w-full rounded-2xl border p-4 text-left shadow-xs"
      style={{
        backgroundColor: surface,
        borderColor: `${accent}30`,
      }}
    >
      <p
        className="text-xs font-semibold uppercase tracking-[0.16em]"
        style={{ color: accent }}
      >
        Xác nhận tham dự
      </p>

      {submitted ? (
        <div className="mt-2 space-y-2 text-xs">
          <p className="font-medium">
            {isLive
              ? `Cảm ơn ${guestName}! Phản hồi tham dự của bạn đã được gửi tới chủ tiệc.`
              : `Cảm ơn ${guestName}! Phản hồi mẫu đã được ghi nhận (${
                  attending === "yes"
                    ? `tham dự${companions !== "0" ? ` + ${companions} người` : ""}`
                    : "không tham dự"
                }).`}
          </p>
          {!isLive ? (
            <button
              className="font-semibold underline"
              onClick={() => {
                setSubmitted(false);
                setGuestName("");
                setNote("");
              }}
              style={{ color: accent }}
              type="button"
            >
              Thử lại
            </button>
          ) : null}
        </div>
      ) : (
        <form className="mt-2.5 space-y-2" onSubmit={handleSubmit}>
          <input
            aria-label="Tên khách mời"
            className="w-full rounded-xl border bg-white/95 px-3 py-2 text-xs text-[#162620] placeholder:text-[#162620]/50 outline-none"
            disabled={!interactive || submitting}
            onChange={(event) => setGuestName(event.target.value)}
            placeholder="Tên của bạn"
            required={interactive}
            style={{ borderColor: `${accent}30` }}
            type="text"
            value={guestName}
          />

          <div className="grid grid-cols-2 gap-2 text-[11px] sm:text-xs">
            <button
              className="whitespace-nowrap rounded-xl border px-2 py-2 font-medium transition"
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
              className="whitespace-nowrap rounded-xl border px-2 py-2 font-medium transition"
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
              <span className="shrink-0 opacity-85">Số người đi cùng:</span>
              <select
                className="min-w-0 rounded-xl border bg-white/95 px-2.5 py-1.5 text-xs text-[#162620] outline-none"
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
              className="w-full rounded-xl border bg-white/95 px-3 py-2 text-xs text-[#162620] placeholder:text-[#162620]/50 outline-none"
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
        className="pointer-events-none absolute inset-0 z-20 overflow-hidden motion-reduce:hidden"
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
        className="pointer-events-none absolute inset-0 z-20 overflow-hidden motion-reduce:hidden"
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
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden motion-reduce:hidden"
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
