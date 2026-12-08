"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import heroPlaceholderBg from "@/assets/image/nenhero.png";

// Thay file ảnh nền hero tại đây khi có ảnh mới
const HERO_BACKGROUND_IMAGE = heroPlaceholderBg;

type HighlightIcon = "templates" | "customize" | "share" | "guests";

const HERO_HIGHLIGHTS: {
  description: string;
  icon: HighlightIcon;
  title: string;
}[] = [
  {
    description: "Nhiều phong cách cho mọi độ tuổi",
    icon: "templates",
    title: "Mẫu thiệp đa dạng",
  },
  {
    description: "Đổi ảnh, lời chúc, nhạc nền",
    icon: "customize",
    title: "Tùy chỉnh dễ dàng",
  },
  {
    description: "Chia sẻ nhanh qua Zalo, Facebook",
    icon: "share",
    title: "Gửi link tức thì",
  },
  {
    description: "Theo dõi xác nhận tham dự",
    icon: "guests",
    title: "Quản lý khách mời",
  },
];

export function HomeHero() {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const scrollFrameRef = useRef<number | null>(null);
  const cleanupListenersRef = useRef<(() => void) | null>(null);

  const stopAutoScroll = useCallback(() => {
    if (scrollFrameRef.current !== null) {
      window.cancelAnimationFrame(scrollFrameRef.current);
      scrollFrameRef.current = null;
    }
    if (cleanupListenersRef.current) {
      cleanupListenersRef.current();
      cleanupListenersRef.current = null;
    }
  }, []);

  useEffect(() => () => stopAutoScroll(), [stopAutoScroll]);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    let frame: number | null = null;

    const updateEnvelope = () => {
      frame = null;
      const scrollY = window.scrollY;
      setShowBackToTop(scrollY > 200);
      const progress = Math.min(
        1,
        Math.max(0, scrollY / (hero.offsetHeight * 0.4)),
      );
      hero.style.setProperty("--envelope-offset", `${(1 - progress) * 64}%`);
    };

    const scheduleUpdate = () => {
      if (frame === null) {
        frame = window.requestAnimationFrame(updateEnvelope);
      }
    };

    updateEnvelope();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);

  function scrollToTop() {
    stopAutoScroll();
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "instant" : "smooth" });
  }

  function startAutoScroll() {
    stopAutoScroll();

    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    const startScroll = window.scrollY;
    const distance = Math.max(0, maxScroll - startScroll);

    if (distance <= 4) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.scrollTo({ behavior: "auto", top: maxScroll });
      return;
    }

    const handleUserInterrupt = (event: Event) => {
      const target = event.target as Element | null;
      if (event.type === "pointerdown" && target?.closest("[data-hero-start]")) {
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

    cleanupListenersRef.current = () => {
      window.removeEventListener("wheel", handleUserInterrupt);
      window.removeEventListener("touchstart", handleUserInterrupt);
      window.removeEventListener("pointerdown", handleUserInterrupt);
      window.removeEventListener("keydown", handleUserInterrupt);
    };

    // Tốc độ cuộn chậm đều (~110px/giây) từ trên xuống cuối trang
    const pixelsPerSecond = 110;
    const durationMs = Math.max(2500, (distance / pixelsPerSecond) * 1000);
    let startTime: number | null = null;

    const step = (time: number) => {
      if (startTime === null) {
        startTime = time;
      }

      const elapsed = time - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      const currentMaxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const nextY = Math.min(
        startScroll + (currentMaxScroll - startScroll) * progress,
        currentMaxScroll,
      );

      window.scrollTo(0, nextY);

      if (progress >= 1 || nextY >= currentMaxScroll) {
        stopAutoScroll();
        return;
      }

      scrollFrameRef.current = window.requestAnimationFrame(step);
    };

    scrollFrameRef.current = window.requestAnimationFrame(step);
  }

  return (
    <div className="flex min-h-svh flex-col">
      <section
        aria-labelledby="hero-title"
        className="relative flex min-h-[clamp(380px,62svh,480px)] flex-1 items-center justify-center overflow-hidden bg-[#2b1720] px-5 pb-24 pt-28 text-center sm:min-h-[clamp(420px,66svh,600px)] sm:px-8 sm:pb-28 sm:pt-32"
        ref={heroRef}
      >
        <Image
          alt=""
          aria-hidden="true"
          className="object-cover object-center"
          fill
          priority
          sizes="100vw"
          src={HERO_BACKGROUND_IMAGE}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/65"
        />

        <div className="relative z-10 mx-auto max-w-4xl">
          <h1
            className="font-[family-name:var(--font-lora)] text-[clamp(2.75rem,8vw,7rem)] font-bold leading-[1.05] tracking-tight text-amber-100 drop-shadow-[0_3px_12px_rgba(43,23,32,0.75)]"
            id="hero-title"
          >
            Thiệp xinh,{" "}
            <span className="block italic text-amber-300">tiệc vui!</span>
          </h1>
          <div className="mt-6 flex justify-center">
            <button
              className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full bg-rose-700 px-8 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(166,56,104,0.4)] transition hover:-translate-y-0.5 hover:bg-rose-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              data-hero-start="true"
              onClick={startAutoScroll}
              type="button"
            >
              Bắt đầu
            </button>
          </div>
        </div>

        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full motion-reduce:hidden"
          preserveAspectRatio="none"
          style={{ transform: "translateY(var(--envelope-offset, 64%))" }}
          viewBox="0 0 100 100"
        >
          <polygon fill="#f3a6be" points="0,36 50,64 100,36 100,100 0,100" />
          <polygon fill="#fffaf6" points="0,40 50,68 100,40 100,100 0,100" />
        </svg>

        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full motion-reduce:hidden"
          preserveAspectRatio="none"
          style={{ transform: "translateY(calc(0% - var(--envelope-offset, 64%)))" }}
          viewBox="0 0 100 100"
        >
          <polygon fill="#f8cedb" points="0,0 100,0 100,36 50,64 0,36" />
        </svg>
      </section>

      <section
        aria-label="Điểm nổi bật"
        className="relative overflow-hidden bg-[#fffaf6] py-4 sm:py-5"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-4 left-0 hidden w-28 opacity-50 lg:block"
          style={{
            backgroundImage:
              "radial-gradient(#f3c6d4 1.3px, transparent 1.3px)",
            backgroundSize: "12px 12px",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-4 right-0 hidden w-28 opacity-50 lg:block"
          style={{
            backgroundImage:
              "radial-gradient(#f3c6d4 1.3px, transparent 1.3px)",
            backgroundSize: "12px 12px",
          }}
        />

        <div className="relative mx-auto grid max-w-6xl grid-cols-2 gap-x-3 gap-y-4 px-4 sm:gap-x-5 sm:px-8 lg:grid-cols-4">
          {HERO_HIGHLIGHTS.map((item) => (
            <div className="text-center" key={item.title}>
              <span className="mx-auto flex size-9 items-center justify-center rounded-xl border border-rose-100 bg-rose-50 text-rose-600 shadow-xs">
                <HighlightGlyph icon={item.icon} />
              </span>
              <h2 className="mt-2 text-xs font-bold uppercase tracking-[0.1em] text-rose-950">
                {item.title}
              </h2>
              <p className="mt-1 text-xs leading-4 text-rose-950/65">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {showBackToTop && (
        <button
          aria-label="Về đầu trang"
          className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 grid size-11 cursor-pointer place-items-center rounded-full bg-rose-700 text-white shadow-lg transition-colors hover:bg-rose-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700 sm:right-6"
          onClick={scrollToTop}
          type="button"
        >
          <svg
            aria-hidden="true"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path d="M12 19V5m-6 6 6-6 6 6" />
          </svg>
        </button>
      )}
    </div>
  );
}

function HighlightGlyph({ icon }: { icon: HighlightIcon }) {
  const props = {
    "aria-hidden": true as const,
    className: "size-5",
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeWidth: 1.8,
    viewBox: "0 0 24 24",
  };

  switch (icon) {
    case "templates":
      return (
        <svg {...props}>
          <rect
            height="14"
            rx="2"
            transform="rotate(-8 12 12)"
            width="10"
            x="7"
            y="5"
          />
          <circle cx="11.5" cy="9.5" r="1" />
        </svg>
      );
    case "customize":
      return (
        <svg {...props}>
          <path d="M12 3a9 9 0 0 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.3-.5-.8-.5-1.2 0-1.1.9-2 2-2h2.2A3.8 3.8 0 0 0 21 10.7C21 6.4 17 3 12 3z" />
          <circle cx="7.5" cy="10.5" r="1" />
          <circle cx="10.5" cy="7.5" r="1" />
          <circle cx="14.5" cy="7.5" r="1" />
        </svg>
      );
    case "share":
      return (
        <svg {...props}>
          <path d="M22 2 11 13" />
          <path d="M22 2 15 22l-4-9-9-4 20-7z" />
        </svg>
      );
    case "guests":
      return (
        <svg {...props}>
          <rect height="16" rx="2" width="16" x="4" y="4" />
          <path d="M8 9h8M8 13h5M8 17h3" />
          <path d="m15 16 1.5 1.5L19 15" />
        </svg>
      );
  }
}
