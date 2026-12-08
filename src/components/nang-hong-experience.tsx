"use client";

import { toPng } from "html-to-image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  IFRAME_AUDIO_ALLOW_MESSAGE,
  IFRAME_AUDIO_STOP_MESSAGE,
} from "@/lib/iframe-audio";
import {
  getSafeHttpUrl,
  resolveFontFamily,
  resolveThemeColors,
  type InvitationConfig,
} from "../lib/invitation-config";
import { InvitationRsvp } from "./invitations/invitation-preview";

const MELODY = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46];
const NOTE_STEP_SECONDS = 0.48;
const DEMO_GALLERY_CAPTIONS = [
  "Dòng sông dưới tán rừng",
  "Dọc theo dòng nước",
  "Một chuyến đi bên nhau",
  "Cùng ngắm miền xanh",
];
const BUBBLE_DECORATIONS = [
  { delay: "0s", duration: "5.2s", left: "7%", size: 26 },
  { delay: "0.8s", duration: "4.6s", left: "88%", size: 30 },
  { delay: "1.5s", duration: "5.8s", left: "18%", size: 19 },
  { delay: "0.4s", duration: "4.9s", left: "76%", size: 24 },
  { delay: "1.1s", duration: "5.5s", left: "48%", size: 20 },
];

export function NangHongExperience({
  autoPlayMusic = true,
  config,
  isDemo = false,
  invitationId,
  recipient,
}: {
  autoPlayMusic?: boolean;
  config: InvitationConfig;
  isDemo?: boolean;
  invitationId?: string;
  recipient?: string;
}) {
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [audioError, setAudioError] = useState("");
  const [downloadError, setDownloadError] = useState("");
  const [isDownloading, setIsDownloading] = useState(false);
  const [guestName] = useState(
    recipient?.trim().slice(0, 80) || "Bạn thân mến",
  );
  const [isScrollButtonVisible, setIsScrollButtonVisible] = useState(true);
  const [isEventSectionVisible, setIsEventSectionVisible] = useState(false);
  const [dateSpotlightStyle, setDateSpotlightStyle] =
    useState<CSSProperties | null>(null);
  const dateSpotlightTimerRef = useRef<number | null>(null);
  const revealEventSection = useCallback(() => {
    const revealDateSpotlight = () => {
      dateSpotlightTimerRef.current = null;
      const section = document.getElementById("thong-tin");
      const eventDay = section?.querySelector<HTMLElement>(
        ".nang-hong-calendar-event-day",
      );
      if (section?.isConnected && eventDay?.isConnected) {
        const sectionRect = section.getBoundingClientRect();
        const eventDayRect = eventDay.getBoundingClientRect();
        setDateSpotlightStyle({
          "--spotlight-x": `${eventDayRect.left + eventDayRect.width / 2 - sectionRect.left}px`,
          "--spotlight-y": `${eventDayRect.top + eventDayRect.height / 2 - sectionRect.top}px`,
        } as CSSProperties);
      }
      setIsEventSectionVisible(true);
    };

    if (dateSpotlightTimerRef.current !== null) {
      window.clearTimeout(dateSpotlightTimerRef.current);
    }
    const revealDelay = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches
      ? 0
      : 900;
    dateSpotlightTimerRef.current = window.setTimeout(
      revealDateSpotlight,
      revealDelay,
    );
  }, []);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioElementRef = useRef<HTMLAudioElement>(null);
  const melodyTimerRef = useRef<number | null>(null);
  const userPausedMusicRef = useRef(false);
  const staticCardRef = useRef<HTMLDivElement>(null);
  const scrollButtonTimerRef = useRef<number | null>(null);
  const autoScrollFrameRef = useRef<number | null>(null);

  const colors = resolveThemeColors(config.theme);
  const fontFamily = resolveFontFamily(config.theme.fontId);
  const { content, sections } = config;
  const safeMapUrl = getSafeHttpUrl(content.mapUrl);
  const mapUrl =
    safeMapUrl ||
    (content.venue.trim()
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(content.venue.trim())}`
      : "");
  const galleryImages = content.galleryImages ?? [];
  const displayName = content.name.trim() || "Bé yêu";
  const displayAge = content.age.trim() || "Mừng bé tròn 1 tuổi";
  const ageNumber = displayAge.match(/\d+/)?.[0] ?? "1";
  const displayHeadline = content.headline.trim() || "Ngày đầu tiên";
  const displayVenue = content.venue.trim() || "Địa điểm tổ chức";
  const photos =
    isDemo && content.imageDataUrl
      ? [content.imageDataUrl]
      : galleryImages.length > 0
      ? galleryImages.map((image) => image.src)
      : content.imageDataUrl
        ? [content.imageDataUrl]
        : [];
  const INVITATION_DATA = {
    accent: colors.accent,
    background: colors.background,
    date: content.date,
    guestOfHonor: displayName,
    headline: displayHeadline,
    ink: colors.text,
    image: photos[0] ?? "",
    mapUrl,
    message: content.message,
    musicUrl: "/assets/music.mp3",
    time: content.time,
    venue: displayVenue,
  };

  useEffect(() => {
    const root = document.documentElement;
    const alreadyHidden = root.classList.contains("nang-hong-hide-scrollbar");
    root.classList.add("nang-hong-hide-scrollbar");

    return () => {
      if (!alreadyHidden) {
        root.classList.remove("nang-hong-hide-scrollbar");
      }
    };
  }, []);

  useEffect(() => {
    const section = document.getElementById("thong-tin");
    const eventDay = section?.querySelector<HTMLElement>(
      ".nang-hong-calendar-event-day",
    );

    const updateSpotlightPosition = () => {
      if (!section?.isConnected || !eventDay?.isConnected) {
        setDateSpotlightStyle(null);
        return;
      }
      const sectionRect = section.getBoundingClientRect();
      const eventDayRect = eventDay.getBoundingClientRect();
      setDateSpotlightStyle({
        "--spotlight-x": `${eventDayRect.left + eventDayRect.width / 2 - sectionRect.left}px`,
        "--spotlight-y": `${eventDayRect.top + eventDayRect.height / 2 - sectionRect.top}px`,
      } as CSSProperties);
    };

    const frame = window.requestAnimationFrame(updateSpotlightPosition);
    window.addEventListener("resize", updateSpotlightPosition, {
      passive: true,
    });
    void document.fonts.ready.then(updateSpotlightPosition);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", updateSpotlightPosition);
    };
  }, [content.date]);

  useEffect(
    () => () => {
      if (melodyTimerRef.current !== null) {
        window.clearInterval(melodyTimerRef.current);
      }
      if (scrollButtonTimerRef.current !== null) {
        window.clearTimeout(scrollButtonTimerRef.current);
      }
      if (dateSpotlightTimerRef.current !== null) {
        window.clearTimeout(dateSpotlightTimerRef.current);
      }
      if (autoScrollFrameRef.current !== null) {
        window.cancelAnimationFrame(autoScrollFrameRef.current);
      }
      void audioContextRef.current?.close();
    },
    [],
  );

  useEffect(() => {
    const audio = audioElementRef.current;
    if (!INVITATION_DATA.musicUrl || !audio || !autoPlayMusic) {
      return;
    }

    let active = true;
    let cleanupUnlock = () => {};

    const startAudio = () => {
      if (!active || userPausedMusicRef.current) {
        return;
      }
      audio.muted = false;
      audio
        .play()
        .then(() => {
          if (!active || userPausedMusicRef.current) {
            audio.pause();
            audio.currentTime = 0;
            return;
          }
          setIsMusicPlaying(true);
          setAudioError("");
        })
        .catch(() => {
          if (!active || userPausedMusicRef.current) {
            return;
          }

          const handleFirstInteraction = (event: Event) => {
            const target = event.target as Element | null;
            if (target?.closest("[data-music-toggle]")) {
              return;
            }
            cleanupUnlock();
            if (!active || userPausedMusicRef.current) {
              return;
            }
            audio.muted = false;
            audio
              .play()
              .then(() => {
                if (!active || userPausedMusicRef.current) {
                  audio.pause();
                  audio.currentTime = 0;
                  return;
                }
                setIsMusicPlaying(true);
                setAudioError("");
              })
              .catch(() => {});
          };

          window.addEventListener("pointerdown", handleFirstInteraction, {
            passive: true,
          });
          window.addEventListener("keydown", handleFirstInteraction, {
            passive: true,
          });
          window.addEventListener("touchstart", handleFirstInteraction, {
            passive: true,
          });
          cleanupUnlock = () => {
            window.removeEventListener("pointerdown", handleFirstInteraction);
            window.removeEventListener("keydown", handleFirstInteraction);
            window.removeEventListener("touchstart", handleFirstInteraction);
          };
        });
    };

    const stopEverything = () => {
      userPausedMusicRef.current = true;
      cleanupUnlock();
      audio.muted = true;
      audio.pause();
      audio.currentTime = 0;
      setIsMusicPlaying(false);
    };

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) {
        return;
      }
      if (event.data?.type === IFRAME_AUDIO_STOP_MESSAGE) {
        stopEverything();
      } else if (event.data?.type === IFRAME_AUDIO_ALLOW_MESSAGE) {
        userPausedMusicRef.current = false;
        startAudio();
      }
    };

    startAudio();

    const handlePageHide = () => {
      stopEverything();
    };
    window.addEventListener("message", handleMessage);
    window.addEventListener("pagehide", handlePageHide);

    return () => {
      active = false;
      cleanupUnlock();
      window.removeEventListener("message", handleMessage);
      window.removeEventListener("pagehide", handlePageHide);
      audio.pause();
    };
  }, [INVITATION_DATA.musicUrl, autoPlayMusic]);

  useEffect(() => {

    function showScrollButtonWhenIdle() {
      if (scrollButtonTimerRef.current !== null) {
        window.clearTimeout(scrollButtonTimerRef.current);
      }
      scrollButtonTimerRef.current = window.setTimeout(() => {
        const isAtBottom =
          window.scrollY + window.innerHeight >=
          document.documentElement.scrollHeight - 80;
        setIsScrollButtonVisible(!isAtBottom);
      }, 500);
    }

    function handleScroll() {
      setIsScrollButtonVisible(false);
      if (scrollButtonTimerRef.current !== null) {
        window.clearTimeout(scrollButtonTimerRef.current);
      }
      if (autoScrollFrameRef.current === null) {
        showScrollButtonWhenIdle();
      }
    }

    function stopAutoScroll() {
      if (autoScrollFrameRef.current !== null) {
        window.cancelAnimationFrame(autoScrollFrameRef.current);
        autoScrollFrameRef.current = null;
        showScrollButtonWhenIdle();
      }
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("wheel", stopAutoScroll, { passive: true });
    window.addEventListener("touchstart", stopAutoScroll, { passive: true });
    window.addEventListener("pointerdown", stopAutoScroll, { passive: true });
    window.addEventListener("keydown", stopAutoScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("wheel", stopAutoScroll);
      window.removeEventListener("touchstart", stopAutoScroll);
      window.removeEventListener("pointerdown", stopAutoScroll);
      window.removeEventListener("keydown", stopAutoScroll);
      if (scrollButtonTimerRef.current !== null) {
        window.clearTimeout(scrollButtonTimerRef.current);
      }
    };
  }, []);

  function playMelody(context: AudioContext) {
    const startAt = context.currentTime + 0.04;

    MELODY.forEach((frequency, index) => {
      const start = startAt + index * NOTE_STEP_SECONDS;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.045, start + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.39);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.42);
    });
  }

  async function startMusic() {
    try {
      if (INVITATION_DATA.musicUrl && audioElementRef.current) {
        audioElementRef.current.muted = false;
        await audioElementRef.current.play();
        setIsMusicPlaying(true);
        setAudioError("");
        return;
      }

      const context =
        audioContextRef.current ??
        (audioContextRef.current = new window.AudioContext());
      await context.resume();
      playMelody(context);

      if (melodyTimerRef.current !== null) {
        window.clearInterval(melodyTimerRef.current);
      }
      melodyTimerRef.current = window.setInterval(
        () => playMelody(context),
        MELODY.length * NOTE_STEP_SECONDS * 1000,
      );
      setIsMusicPlaying(true);
      setAudioError("");
    } catch {
      setIsMusicPlaying(false);
      setAudioError("Không thể phát âm thanh trên trình duyệt này.");
    }
  }

  async function toggleMusic() {
    const audio = audioElementRef.current;
    if (INVITATION_DATA.musicUrl && audio) {
      if (!audio.paused || isMusicPlaying) {
        userPausedMusicRef.current = true;
        audio.pause();
        setIsMusicPlaying(false);
        return;
      }
      userPausedMusicRef.current = false;
      await startMusic();
      return;
    }

    const context = audioContextRef.current;
    if (!context || !isMusicPlaying) {
      userPausedMusicRef.current = false;
      await startMusic();
      return;
    }

    try {
      userPausedMusicRef.current = true;
      await context.suspend();
      if (melodyTimerRef.current !== null) {
        window.clearInterval(melodyTimerRef.current);
        melodyTimerRef.current = null;
      }
      setIsMusicPlaying(false);
      setAudioError("");
    } catch {
      setAudioError("Không thể tạm dừng nhạc trên trình duyệt này.");
    }
  }

  function startAutoScrollToEnd() {
    if (autoScrollFrameRef.current !== null) {
      return;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    if (reducedMotion) {
      window.scrollTo({ top: maxScroll, behavior: "auto" });
      return;
    }

    const startScroll = window.scrollY;
    const distance = Math.max(0, maxScroll - startScroll);
    const durationMs = Math.max(900, (distance / 100) * 1000);
    let startTime: number | null = null;
    const scrollFrame = (time: number) => {
      if (startTime === null) {
        startTime = time;
      }

      const progress = Math.min((time - startTime) / durationMs, 1);
      const easedProgress = 1 - (1 - progress) ** 2;
      const currentMaxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const nextScroll = Math.min(
        startScroll + (currentMaxScroll - startScroll) * easedProgress,
        currentMaxScroll,
      );
      window.scrollTo(0, nextScroll);

      if (progress >= 1 || nextScroll >= currentMaxScroll) {
        autoScrollFrameRef.current = null;
        return;
      }
      autoScrollFrameRef.current = window.requestAnimationFrame(scrollFrame);
    };

    autoScrollFrameRef.current = window.requestAnimationFrame(scrollFrame);
  }

  async function downloadStaticImage() {
    const node = staticCardRef.current;
    if (!node) {
      setDownloadError("Không thể chuẩn bị ảnh thiệp để tải xuống.");
      return;
    }

    setIsDownloading(true);
    setDownloadError("");
    try {
      const dataUrl = await toPng(node, {
        cacheBust: true,
        pixelRatio: 1.5,
      });
      const anchor = document.createElement("a");
      anchor.download = `${slugify(displayName)}-thiep-moi.png`;
      anchor.href = dataUrl;
      anchor.click();
    } catch {
      setDownloadError(
        "Chưa thể xuất ảnh. Hãy thử lại hoặc tải ảnh sau khi mạng ổn định.",
      );
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f1ece5] text-[#352d2b]">
      <article className="relative mx-auto min-h-screen w-full max-w-[430px] overflow-hidden bg-[#fbf7f1] shadow-[0_0_60px_rgba(53,45,43,0.1)]">
        {INVITATION_DATA.musicUrl ? (
          <audio
            loop
            onPause={() => setIsMusicPlaying(false)}
            onPlay={() => setIsMusicPlaying(true)}
            preload={autoPlayMusic ? "auto" : "metadata"}
            ref={audioElementRef}
            src={INVITATION_DATA.musicUrl}
          />
        ) : null}

        <div>
          <div className="pointer-events-none fixed inset-x-0 top-0 z-40 mx-auto flex w-full max-w-[430px] justify-end p-3">
            <button
              aria-label={isMusicPlaying ? "Tắt nhạc" : "Bật nhạc"}
              aria-pressed={isMusicPlaying}
              className="pointer-events-auto inline-flex min-h-10 items-center gap-2 rounded-full border border-[#e7d8cb] bg-[#fffdf8]/95 px-4 py-2 text-xs font-semibold text-rose-900 shadow-sm backdrop-blur"
              data-music-toggle="true"
              onClick={toggleMusic}
              type="button"
            >
              <span aria-hidden="true">{isMusicPlaying ? "♫" : "♪"}</span>
              {isMusicPlaying ? "Tắt nhạc" : "Bật nhạc"}
            </button>
          </div>
          {isScrollButtonVisible ? (
            <div className="pointer-events-none fixed inset-x-0 top-0 z-40 mx-auto flex w-full max-w-[430px] justify-start p-3">
              <button
                aria-label="Tự cuộn chậm đến cuối thiệp"
                className="pointer-events-auto flex size-10 items-center justify-center rounded-full border border-[#e7d8cb] bg-[#fffdf8]/95 text-rose-900 shadow-sm backdrop-blur transition hover:scale-105 hover:bg-white"
                onClick={startAutoScrollToEnd}
                title="Tự cuộn chậm đến cuối thiệp"
                type="button"
              >
                <svg aria-hidden="true" className="size-4 fill-current" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </button>
            </div>
          ) : null}

          <section
            className="relative flex min-h-[88svh] flex-col items-center justify-center border-b border-[#e9ded2] px-7 pb-16 pt-20 text-center"
            style={{
              background: `radial-gradient(ellipse at 50% 20%, #fffdf9 0%, ${INVITATION_DATA.background} 68%, #f7eee7 100%)`,
              color: INVITATION_DATA.ink,
              fontFamily,
            }}
          >
            <ScrollReveal className="mx-auto flex w-full flex-col items-center" decoration="bubbles" delay={120}>
              {sections.showImage && INVITATION_DATA.image ? (
                <figure className="nang-hong-cover-poster relative mt-7 aspect-[4/4.5] w-full overflow-hidden rounded-[1.4rem] shadow-[0_20px_48px_rgba(145,60,82,0.24)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    alt={
                      isDemo
                        ? "Ảnh minh họa chuyến đi thuyền cùng gia đình"
                        : `Ảnh của ${INVITATION_DATA.guestOfHonor}`
                    }
                    className="nang-hong-cover-image absolute left-[7%] top-[29%] z-0 h-[57%] w-[86%] object-cover object-center"
                    src={INVITATION_DATA.image}
                  />
                  <div aria-hidden="true" className="nang-hong-cover-shade absolute inset-0" />
                  <p className="nang-hong-poster-kicker absolute left-0 right-0 top-[5%] z-10 text-center">
                    MỘT NGÀY ĐONG ĐẦY NIỀM VUI
                  </p>
                  <p
                    className="nang-hong-poster-title absolute left-0 right-0 top-[10%] z-10 text-center"
                  >
                    Birthday
                  </p>
                  <span className="nang-hong-poster-sparkle left-[8%] top-[25%]" aria-hidden="true">
                    ✦
                  </span>
                  <span className="nang-hong-poster-sparkle right-[8%] top-[30%]" aria-hidden="true">
                    ✧
                  </span>
                  <span className="nang-hong-poster-side-note" aria-hidden="true">
                    MADE WITH LOVE
                  </span>
                  <div className="nang-hong-poster-age absolute bottom-[3%] left-[4%] z-10">
                    <span>{ageNumber}</span>
                    <span className="mb-3 text-xs font-bold tracking-[0.18em]">TUỔI</span>
                  </div>
                  <figcaption className="nang-hong-poster-name absolute bottom-[6%] right-[5%] z-10 max-w-[52%] truncate text-right">
                    <span className="nang-hong-poster-greeting">Happy</span>
                    {displayName}
                  </figcaption>
                </figure>
              ) : (
                <div className="nang-hong-cover-poster relative mt-7 flex aspect-[4/4.5] w-full flex-col items-center justify-center overflow-hidden px-8 text-center">
                  <span className="text-4xl text-white" aria-hidden="true">✳</span>
                  <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.22em] text-white">
                    Ảnh nhân vật chính
                  </p>
                  <p className="mt-2 max-w-[210px] text-xs leading-5 text-white/85">
                    Ảnh bé sẽ xuất hiện tại đây khi chủ thiệp thêm ảnh.
                  </p>
                </div>
              )}
              <SectionEyebrow accent={INVITATION_DATA.accent}>01 / NGÀY ĐẦU TIÊN</SectionEyebrow>
              <h1
                className="mt-5 text-[42px] font-medium leading-[1.08] tracking-tight"
                id="nang-hong-title"
                style={{ color: INVITATION_DATA.ink, fontFamily: "var(--font-lora), Georgia, serif" }}
              >
                {INVITATION_DATA.headline}
              </h1>
              <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.22em] text-[#8a6e66]">
                MỪNG SINH NHẬT THÔI NÔI
              </p>
              <p className="mt-5 text-[30px] font-medium leading-tight text-rose-900" style={{ fontFamily: "var(--font-lora), Georgia, serif" }}>
                {INVITATION_DATA.guestOfHonor}
              </p>
              {sections.showAge ? (
                <p className="mt-2 text-sm text-[#765b55]">{displayAge}</p>
              ) : null}
              {sections.showMessage && INVITATION_DATA.message.trim() ? (
                <p className="mt-5 max-w-sm whitespace-pre-wrap text-sm leading-6 text-[#665551]">
                  {INVITATION_DATA.message}
                </p>
              ) : null}
              <a
                aria-label="Cuộn đến lời mời"
                className="mt-8 flex size-10 items-center justify-center rounded-full border border-[#d7b6a8] text-lg text-rose-900 transition hover:bg-white/60"
                href="#loi-moi"
              >
                <span aria-hidden="true">↓</span>
              </a>
            </ScrollReveal>
          </section>

          <section
            className="flex min-h-[48svh] flex-col justify-center border-b border-[#e9ded2] bg-[#fffdf9] px-7 py-14"
            id="loi-moi"
            style={{ color: INVITATION_DATA.ink, fontFamily }}
          >
            <ScrollReveal delay={180}>
              <SectionEyebrow accent={INVITATION_DATA.accent}>02 / LỜI MỜI</SectionEyebrow>
              <div className="nang-hong-letter-paper mt-7">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#92786e]">
                  Thân gửi
                </p>
                <h2 className="mt-2 text-[34px] font-medium leading-tight" style={{ color: INVITATION_DATA.accent, fontFamily: "var(--font-lora), Georgia, serif" }}>
                  {guestName}
                </h2>
                <p className="mt-5 text-[15px] leading-7 text-[#675650]">
                  Gia đình trân trọng mời bạn đến chung vui trong ngày đặc biệt của {displayName}. Sự hiện diện của bạn sẽ làm ngày vui của bé thêm ấm áp và đáng nhớ.
                </p>
                <div className="nang-hong-wish-note mt-7 border-t border-[#dfcec0] pt-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#92786e]">
                    Một tuổi thật đáng yêu
                  </p>
                  <p className="mt-2 text-sm leading-6 text-[#675650]">
                    Chúc {displayName} luôn khỏe mạnh, hay cười và lớn lên trong thật nhiều yêu thương.
                  </p>
                </div>
                <p className="mt-5 font-serif text-lg italic text-[#94746a]" style={{ fontFamily: "var(--font-lora), Georgia, serif" }}>
                  Mong được gặp bạn!
                </p>
              </div>
            </ScrollReveal>
          </section>

          <section
            className="relative isolate min-h-[78svh] overflow-hidden border-b border-[#e9ded2] bg-[#f6eee7] px-6 py-14"
            id="thong-tin"
            style={{ fontFamily }}
          >
            {dateSpotlightStyle ? (
              <div
                aria-hidden="true"
                className={`nang-hong-date-flash ${isEventSectionVisible ? "is-visible" : ""}`}
                style={dateSpotlightStyle}
              />
            ) : null}
            <ScrollReveal
              className="nang-hong-date-reveal"
              decoration="bubbles"
              delay={240}
              onVisible={revealEventSection}
            >
              <SectionEyebrow accent={INVITATION_DATA.accent}>03 / THỜI GIAN & ĐỊA ĐIỂM</SectionEyebrow>
              <h2
                className="mt-4 text-center text-[32px] font-medium"
                style={{ color: INVITATION_DATA.ink, fontFamily: "var(--font-lora), Georgia, serif" }}
              >
                Hẹn gặp bạn nhé
              </h2>
              <CalendarMini
                date={INVITATION_DATA.date}
                isSpotlightActive={isEventSectionVisible}
              />
              <div className="mt-5 border-y border-[#dfcec0] py-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#92786e]">Đón khách</p>
                <p className="mt-1 text-[15px] font-medium text-[#403532]">
                  {formatEventTime(INVITATION_DATA.date, INVITATION_DATA.time)}
                </p>
                <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#92786e]">Địa điểm</p>
                <p className="mt-1 text-[15px] font-medium leading-6 text-[#403532]">
                  {INVITATION_DATA.venue}
                </p>
              </div>
              {sections.showVenueMap && INVITATION_DATA.mapUrl ? (
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <a
                    className="inline-flex min-h-12 items-center justify-center bg-rose-800 px-3 text-center text-xs font-semibold text-white transition hover:bg-rose-900"
                    href={INVITATION_DATA.mapUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    Chỉ đường Google Maps
                  </a>
                  <button
                    className="inline-flex min-h-12 items-center justify-center border border-[#cda9a0] bg-transparent px-3 text-center text-xs font-semibold text-rose-900 transition hover:bg-white/60"
                    disabled={!INVITATION_DATA.date}
                    onClick={() => downloadCalendarEvent(content)}
                    type="button"
                  >
                    Lưu lịch
                  </button>
                </div>
              ) : INVITATION_DATA.date ? (
                <button
                  className="mt-5 inline-flex min-h-12 w-full items-center justify-center bg-rose-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-rose-900"
                  onClick={() => downloadCalendarEvent(content)}
                  type="button"
                >
                  Lưu lịch
                </button>
              ) : null}
              {galleryImages.length > 0 ? (
                <div className="nang-hong-gallery mt-9">
                  <p className="text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-[#92786e]">
                    {isDemo ? "Những chuyến đi cùng gia đình" : `Kỷ niệm của ${displayName}`}
                  </p>
                  <div className="nang-hong-filmstrip mt-4">
                    <div className="nang-hong-film-loop">
                      {[0, 1].map((copyIndex) => (
                        <div
                          aria-hidden={copyIndex === 1}
                          className="nang-hong-film-track"
                          key={`film-track-${copyIndex}`}
                        >
                          {galleryImages.slice(0, 4).map((image, index) => (
                            <figure
                              className="nang-hong-film-frame"
                              key={`${image.storagePath ?? image.src}-${index}`}
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                alt={
                                  isDemo
                                    ? `Ảnh minh họa chuyến đi cùng gia đình ${index + 1}`
                                    : `Khoảnh khắc ${index + 1} của ${displayName}`
                                }
                                className="aspect-[4/3] w-full object-cover"
                                loading="lazy"
                                src={image.src}
                              />
                              <figcaption className="pt-2 text-center font-serif text-xs italic text-[#765b55]">
                                {isDemo
                                  ? DEMO_GALLERY_CAPTIONS[index] ?? `Chuyến đi ${index + 1}`
                                  : `Kỷ niệm ${index + 1}`}
                              </figcaption>
                            </figure>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}
            </ScrollReveal>
          </section>

          <section
            className="min-h-[70svh] bg-[#fffdf9] px-6 pb-14 pt-14"
            id="xac-nhan"
            style={{ fontFamily }}
          >
            <ScrollReveal delay={300}>
              <SectionEyebrow accent={INVITATION_DATA.accent}>04 / XÁC NHẬN & LỜI CHÚC</SectionEyebrow>
              <h2
                className="mt-4 text-center text-[32px] font-medium"
                style={{ color: INVITATION_DATA.ink, fontFamily: "var(--font-lora), Georgia, serif" }}
              >
                Bạn sẽ đến chứ?
              </h2>
              <p className="mx-auto mt-2 max-w-xs text-center text-sm leading-6 text-[#765b55]">
                Hãy xác nhận để gia đình chuẩn bị đón tiếp chu đáo nhé.
              </p>
              <div className="nang-hong-cake-finale my-6 flex items-center justify-center gap-3 border-y border-[#eadbd0] py-4">
                <span className="nang-hong-cake-finale__icon text-4xl" aria-hidden="true">🎂</span>
                <p className="max-w-[170px] text-left font-serif text-base italic leading-6 text-rose-900">
                  Cùng thổi nến mừng ngày vui của {displayName} nhé!
                </p>
              </div>
              {sections.showRsvp ? (
                <div className="mt-5 border-y border-[#e9ded2] py-2">
                  <InvitationRsvp
                    accent={INVITATION_DATA.accent}
                    interactive
                    invitationId={invitationId}
                    surface="#fffdf9"
                  />
                </div>
              ) : (
                <p className="mt-5 text-center text-sm text-[#765b55]">
                  Chủ thiệp hiện chưa bật xác nhận tham dự.
                </p>
              )}
              <div className="mt-6 text-center">
                <button
                  className="inline-flex min-h-10 items-center justify-center border border-[#cda9a0] px-5 py-2 text-sm font-semibold text-rose-900 transition hover:bg-rose-50 disabled:opacity-60"
                  disabled={isDownloading}
                  onClick={downloadStaticImage}
                  type="button"
                >
                  {isDownloading ? "Đang tạo ảnh..." : "Tải ảnh thiệp"}
                </button>
                {downloadError ? (
                  <p className="mt-2 text-xs font-medium text-red-700" role="alert">
                    {downloadError}
                  </p>
                ) : null}
              </div>
            </ScrollReveal>
          </section>

          {audioError ? (
            <p
              className="fixed bottom-16 left-1/2 z-40 -translate-x-1/2 rounded-full bg-white px-4 py-2 text-xs text-rose-800 shadow"
              role="status"
            >
              {audioError}
            </p>
          ) : null}
        </div>
      </article>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-[-10000px] top-0 flex h-[1200px] w-[900px] flex-col items-center justify-center overflow-hidden px-20 py-16 text-center"
        ref={staticCardRef}
        style={{
          background: `radial-gradient(ellipse at 50% 15%, #fffdf9 0%, ${INVITATION_DATA.background} 70%, #f7eee7 100%)`,
          color: INVITATION_DATA.ink,
          fontFamily,
        }}
      >
        <p className="text-2xl font-semibold uppercase tracking-[0.28em]" style={{ color: INVITATION_DATA.accent }}>
          Thiệp mời thôi nôi
        </p>
        <p className="mt-12 font-serif text-7xl font-semibold" style={{ color: INVITATION_DATA.accent }}>
          {INVITATION_DATA.headline}
        </p>
        <p className="mt-8 text-5xl font-semibold">{INVITATION_DATA.guestOfHonor}</p>
        <p className="mt-5 text-3xl">{displayAge}</p>
        {sections.showImage && INVITATION_DATA.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            alt=""
            className="mt-10 size-[420px] border-[12px] border-white object-cover shadow-2xl"
            crossOrigin="anonymous"
            src={INVITATION_DATA.image}
          />
        ) : null}
        <div className="mt-10 space-y-4 text-3xl">
          <p>{formatEventTime(INVITATION_DATA.date, INVITATION_DATA.time)}</p>
          <p>{INVITATION_DATA.venue}</p>
        </div>
        {sections.showMessage && INVITATION_DATA.message.trim() ? (
          <p className="mt-8 max-w-2xl whitespace-pre-wrap text-2xl leading-relaxed">
            {INVITATION_DATA.message}
          </p>
        ) : null}
        <p className="mt-10 text-xl font-semibold uppercase tracking-[0.2em]">
          Thân mời bạn đến chung vui
        </p>
      </div>
    </main>
  );
}

function ScrollReveal({
  children,
  className = "",
  delay = 0,
  decoration,
  onVisible,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  decoration?: "bubbles";
  onVisible?: () => void;
}) {
  const elementRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = elementRef.current;
    if (!element || !("IntersectionObserver" in window)) {
      setIsVisible(true);
      onVisible?.();
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          onVisible?.();
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [onVisible]);

  return (
    <div
      className={`nang-hong-reveal ${isVisible ? "is-visible" : ""} ${className}`}
      ref={elementRef}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {isVisible && decoration ? (
        <div aria-hidden="true" className="nang-hong-scroll-decoration">
          {BUBBLE_DECORATIONS.map((bubble, index) => (
            <span
              className="nang-hong-bubble"
              key={`bubble-${index}`}
              style={{
                animationDelay: bubble.delay,
                animationDuration: bubble.duration,
                height: bubble.size * 1.25,
                left: bubble.left,
                width: bubble.size,
              }}
            />
          ))}
        </div>
      ) : null}
      <div className="nang-hong-stagger">{children}</div>
    </div>
  );
}

function CalendarMini({
  date,
  isSpotlightActive,
}: {
  date: string;
  isSpotlightActive: boolean;
}) {
  const parsedDate = date ? new Date(`${date}T00:00:00`) : null;
  const hasValidDate =
    parsedDate !== null && !Number.isNaN(parsedDate.getTime());
  const calendarDate = hasValidDate ? parsedDate : new Date();
  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();
  const firstDayOffset = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days = [
    ...Array.from({ length: firstDayOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  const monthLabel = new Intl.DateTimeFormat("vi-VN", {
    month: "long",
    year: "numeric",
  }).format(calendarDate);

  return (
    <div className="mx-auto mt-6 max-w-[300px] border-y border-[#dfcec0] py-4">
      <p className="mb-3 text-center text-sm font-semibold capitalize text-[#403532]">
        {monthLabel}
      </p>
      <div className="grid grid-cols-7 gap-y-1 text-center text-[11px]">
        {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((day) => (
          <span className="pb-1 font-medium text-[#947b71]" key={day}>
            {day}
          </span>
        ))}
        {days.map((day, index) => {
          const isEventDay =
            day !== null && hasValidDate && day === parsedDate?.getDate();

          return (
            <span
              className={`mx-auto flex size-8 items-center justify-center ${
                isEventDay
                  ? `nang-hong-calendar-event-day rounded-full font-semibold ${
                      isSpotlightActive ? "text-white" : "text-rose-900"
                    }`
                  : "text-[#514641]"
              }`}
              key={`${day ?? "empty"}-${index}`}
            >
              {isEventDay ? (
                <span className="nang-hong-calendar-event-number">{day}</span>
              ) : (
                day ?? ""
              )}
            </span>
          );
        })}
      </div>
      {!hasValidDate ? (
        <p className="mt-2 text-center text-[11px] text-[#92786e]">
          Ngày tổ chức sẽ được cập nhật
        </p>
      ) : null}
    </div>
  );
}

function SectionEyebrow({
  accent,
  children,
}: {
  accent: string;
  children: ReactNode;
}) {
  return (
    <p
      className="text-center text-xs font-semibold uppercase tracking-[0.24em]"
      style={{ color: accent }}
    >
      {children}
    </p>
  );
}

function formatEventTime(date: string, time: string) {
  if (!date) {
    return "Ngày tổ chức";
  }
  const [year, month, day] = date.split("-").map(Number);
  if (!year || !month || !day) {
    return date;
  }
  const formattedDate = new Intl.DateTimeFormat("vi-VN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
  return time ? `${time} · ${formattedDate}` : formattedDate;
}

function downloadCalendarEvent(content: InvitationConfig["content"]) {
  if (!content.date) {
    return;
  }
  const start = new Date(`${content.date}T${content.time || "00:00"}:00`);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const formatUtc = (date: Date) =>
    date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const escapeIcsText = (value: string) =>
    value.replace(/\\/g, "\\\\").replace(/,/g, "\\,").replace(/;/g, "\\;").replace(/\n/g, "\\n");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Thiep Moi//Birthday Invitation//VI",
    "BEGIN:VEVENT",
    `DTSTAMP:${formatUtc(new Date())}`,
    `DTSTART:${formatUtc(start)}`,
    `DTEND:${formatUtc(end)}`,
    `SUMMARY:${escapeIcsText(content.headline || "Mừng sinh nhật!")}`,
    `LOCATION:${escapeIcsText(content.venue || "")}`,
    `DESCRIPTION:${escapeIcsText(content.message || "Thân mời bạn đến chung vui.")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  const blob = new Blob([lines.join("\r\n")], {
    type: "text/calendar;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "lich-thoi-noi.ics";
  anchor.click();
  URL.revokeObjectURL(url);
}

function slugify(value: string) {
  return (
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/gi, "d")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "be-yeu"
  );
}
