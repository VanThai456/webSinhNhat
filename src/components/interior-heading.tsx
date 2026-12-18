"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef, type ReactNode } from "react";

gsap.registerPlugin(useGSAP);

export function InteriorHeading({
  action,
  description,
  maxWidthClass = "max-w-6xl",
  title,
}: {
  action?: ReactNode;
  description?: string;
  maxWidthClass?: "max-w-6xl" | "max-w-7xl";
  title: string;
}) {
  const headerRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const header = headerRef.current;
      if (!header) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const items = header.querySelectorAll("[data-gsap-head]");
        if (items.length > 0) {
          gsap.from(items, {
            clearProps: "transform,opacity",
            duration: 0.65,
            ease: "power3.out",
            opacity: 0,
            stagger: 0.08,
            y: 16,
          });
        }

        const envelope = header.querySelector('[data-gsap-card="envelope"]');
        const inviteCard = header.querySelector('[data-gsap-card="invite"]');
        if (envelope) {
          gsap.to(envelope, {
            duration: 4,
            ease: "sine.inOut",
            repeat: -1,
            y: -5,
            yoyo: true,
          });
        }
        if (inviteCard) {
          gsap.to(inviteCard, {
            delay: 0.4,
            duration: 3.4,
            ease: "sine.inOut",
            repeat: -1,
            y: 6,
            yoyo: true,
          });
        }

        const orbs = header.querySelectorAll("[data-gsap-orb]");
        orbs.forEach((orb, index) => {
          gsap.to(orb, {
            duration: 3.8 + index * 0.7,
            ease: "sine.inOut",
            repeat: -1,
            scale: 1.08,
            x: index % 2 === 0 ? -8 : 10,
            y: index % 2 === 0 ? 8 : -8,
            yoyo: true,
          });
        });
      });

      return () => mm.revert();
    },
    { scope: headerRef },
  );

  return (
    <header
      className="relative isolate overflow-hidden border-b border-sage-900/15 bg-gradient-to-br from-[#12201b] via-[#1b3027] to-[#27392e] text-white"
      ref={headerRef}
    >
      {/* Subtle architectural grid lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage:
            "radial-gradient(ellipse 85% 90% at 55% 50%, #000 40%, transparent 100%)",
        }}
      />

      {/* Ambient sage & warm peach light washes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-16 size-72 rounded-full bg-sage-400/20 blur-3xl"
        data-gsap-orb="true"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-20 size-80 rounded-full bg-peach-400/25 blur-3xl"
        data-gsap-orb="true"
      />

      {/* Subtle sweeping curved horizon line */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full opacity-35"
        fill="none"
        preserveAspectRatio="none"
        viewBox="0 0 1440 280"
      >
        <path
          d="M-60 240 C 360 165, 860 230, 1500 65"
          stroke="url(#interior-arc-grad)"
          strokeWidth="1.2"
        />
        <defs>
          <linearGradient id="interior-arc-grad" x1="0" x2="1440" y1="0" y2="0">
            <stop offset="0%" stopColor="rgba(255,255,255,0)" />
            <stop offset="50%" stopColor="rgba(250,229,216,0.4)" />
            <stop offset="100%" stopColor="rgba(207,111,77,0.12)" />
          </linearGradient>
        </defs>
      </svg>

      <div
        className={`relative mx-auto grid ${maxWidthClass} items-center gap-4 px-5 py-7 sm:px-8 sm:py-8 lg:grid-cols-[1.35fr_0.65fr] lg:py-9`}
      >
        <div className="max-w-2xl">
          <h1
            className="font-[family-name:var(--font-lora)] text-2xl font-bold leading-[1.15] tracking-tight text-[#fdf9f3] sm:text-3xl lg:text-[2.25rem]"
            data-gsap-head="true"
          >
            {title}
          </h1>

          {description ? (
            <p
              className="mt-2 max-w-xl text-xs leading-5 text-sage-100/80 sm:text-sm sm:leading-6"
              data-gsap-head="true"
            >
              {description}
            </p>
          ) : null}

          {action ? (
            <div className="mt-4 flex flex-wrap items-center gap-3" data-gsap-head="true">
              {action}
            </div>
          ) : null}
        </div>

        {/* Right decorative open birthday envelope & invitation card */}
        <div
          aria-hidden="true"
          className="relative hidden h-36 items-center justify-center md:flex lg:h-40"
          data-gsap-head="true"
        >
          {/* Soft orbital halo */}
          <div className="absolute size-36 rounded-full border border-white/[0.07]" />
          <div className="absolute size-24 rounded-full border border-peach-200/12" />

          {/* Tiny glowing sparkles */}
          <span
            className="absolute left-12 top-2 text-xs text-peach-200/90 drop-shadow-[0_0_8px_rgba(244,203,182,0.85)]"
            data-gsap-orb="true"
          >
            ✦
          </span>
          <span
            className="absolute right-10 top-3 size-1.5 rounded-full bg-sage-300 shadow-[0_0_10px_rgba(159,192,172,0.9)]"
            data-gsap-orb="true"
          />
          <span
            className="absolute bottom-2 right-14 text-[11px] text-amber-200/90"
            data-gsap-orb="true"
          >
            ✦
          </span>

          {/* Open Cream Invitation Card rising out of an open envelope */}
          <div className="relative flex items-center justify-center">
            {/* Back Envelope Pocket & Open Triangle Flap */}
            <div
              className="relative -mr-7 mt-5 h-24 w-32 -rotate-8 rounded-b-xl rounded-t-sm border border-peach-200/30 bg-gradient-to-br from-[#2a473a] via-[#213a2f] to-[#1a2f26] shadow-xl"
              data-gsap-card="envelope"
            >
              {/* Pointed Open Envelope Flap */}
              <svg
                className="absolute -top-7 left-0 h-8 w-full overflow-visible"
                fill="none"
                preserveAspectRatio="none"
                viewBox="0 0 128 34"
              >
                <path
                  d="M2 34 L64 2 L126 34 Z"
                  fill="rgba(244, 203, 182, 0.16)"
                  stroke="rgba(250, 229, 216, 0.35)"
                  strokeWidth="1.2"
                />
              </svg>
              {/* Inner Envelope V-fold lines */}
              <svg
                className="size-full"
                fill="none"
                preserveAspectRatio="none"
                viewBox="0 0 128 96"
              >
                <path
                  d="M0 0 L64 52 L128 0"
                  stroke="rgba(250,229,216,0.4)"
                  strokeWidth="1.3"
                />
                <path
                  d="M0 96 L46 44 M128 96 L82 44"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="1"
                />
              </svg>
              {/* Peach Wax Seal */}
              <div className="absolute left-1/2 top-[56%] flex size-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-peach-100/60 bg-peach-500 text-[8px] text-white shadow-md">
                ♥
              </div>
            </div>

            {/* Upright Arched Cream Birthday Invitation Card */}
            <div
              className="relative z-10 flex h-32 w-26 rotate-6 flex-col items-center justify-between rounded-t-[2.25rem] rounded-b-xl border border-[#f5e7d9]/80 bg-gradient-to-b from-[#fffdf9] via-[#fbf5eb] to-[#f4e7da] p-2 text-center text-sage-950 shadow-[0_14px_34px_rgba(0,0,0,0.34)]"
              data-gsap-card="invite"
            >
              <div className="flex size-full flex-col items-center justify-between rounded-t-[1.85rem] rounded-b-lg border border-peach-300/65 px-2 pb-1.5 pt-2.5">
                <div className="flex flex-col items-center">
                  <div className="flex size-6 items-center justify-center rounded-full bg-peach-100 text-peach-600">
                    <svg
                      className="size-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.8}
                      viewBox="0 0 24 24"
                    >
                      <path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8" />
                      <path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1" />
                      <path d="M2 21h20" />
                      <path d="M12 7v4" />
                      <circle cx="12" cy="4.5" fill="#d97757" r="1.2" stroke="none" />
                    </svg>
                  </div>
                  <p className="mt-1 font-[family-name:var(--font-lora)] text-[11px] font-bold italic leading-tight text-sage-950">
                    Happy
                    <span className="block text-peach-600">Birthday</span>
                  </p>
                </div>

                <div className="w-full space-y-1 border-t border-peach-200/70 pt-1">
                  <div className="mx-auto h-1 w-12 rounded-full bg-sage-200" />
                  <div className="mx-auto h-2.5 w-12 rounded-full bg-sage-700 text-[6px] font-semibold leading-[10px] text-white">
                    Mở thiệp
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
