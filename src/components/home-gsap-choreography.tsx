"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, type ReactNode } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

function animateBatch(
  targets: Element[] | NodeListOf<Element>,
  options?: {
    duration?: number;
    ease?: string;
    start?: string;
    stagger?: number;
    y?: number;
    onEnterItem?: (el: Element, index: number) => void;
  },
) {
  const list = Array.from(targets);
  if (list.length === 0) {
    return;
  }

  const start = options?.start ?? "top 92%";
  const y = options?.y ?? 24;
  const duration = options?.duration ?? 0.6;
  const stagger = options?.stagger ?? 0.08;
  const ease = options?.ease ?? "power3.out";

  gsap.set(list, { opacity: 0, scale: 0.96, y });

  ScrollTrigger.batch(list, {
    once: true,
    onEnter: (batch) => {
      gsap.to(batch, {
        clearProps: "transform,opacity",
        duration,
        ease,
        opacity: 1,
        overwrite: true,
        scale: 1,
        stagger,
        y: 0,
      });

      if (options?.onEnterItem) {
        batch.forEach((el, index) => options.onEnterItem?.(el, index));
      }
    },
    start,
  });
}

/**
 * Coordinates GSAP ScrollTrigger reveals and batched card entrances across
 * homepage sections below the Hero for both desktop rows and stacked mobile lists.
 */
export function HomeGsapChoreography({ children }: { children: ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const headerSelectors = [
          '[data-gsap="cat-header"]',
          '[data-gsap="templates-header"]',
          '[data-gsap="workflow-header"]',
          '[data-gsap="cap-left"]',
          '[data-gsap="faq-header"]',
        ];

        headerSelectors.forEach((selector) => {
          const el = container.querySelector(selector);
          if (!el) return;

          gsap.from(el, {
            clearProps: "transform,opacity",
            duration: 0.68,
            ease: "power3.out",
            opacity: 0,
            scrollTrigger: {
              once: true,
              start: "top 90%",
              trigger: el,
            },
            y: 22,
          });
        });

        // Batched card reveals (ideal on narrow mobile screens where cards stack)
        animateBatch(container.querySelectorAll('[data-gsap="cat-card"]'), {
          onEnterItem: (card, index) => {
            const badges = card.querySelectorAll('[data-gsap="cat-badge"]');
            if (badges.length > 0) {
              gsap.fromTo(
                badges,
                { opacity: 0, scale: 0.78 },
                {
                  clearProps: "transform,opacity",
                  delay: 0.14 + index * 0.05,
                  duration: 0.45,
                  ease: "back.out(1.8)",
                  opacity: 1,
                  scale: 1,
                },
              );
            }
          },
          stagger: 0.08,
        });

        const templatesScope = container.querySelector(
          '[data-gsap="templates-scope"]',
        );
        if (templatesScope) {
          animateBatch(templatesScope.querySelectorAll("article"), {
            duration: 0.58,
            stagger: 0.06,
            y: 22,
          });
        }

        animateBatch(container.querySelectorAll('[data-gsap="step-card"]'), {
          duration: 0.65,
          onEnterItem: (card, index) => {
            const num = card.querySelector('[data-gsap="step-num"]');
            if (num) {
              gsap.fromTo(
                num,
                { opacity: 0, rotation: -12, scale: 0.65 },
                {
                  clearProps: "transform,opacity",
                  delay: 0.12 + index * 0.06,
                  duration: 0.5,
                  ease: "back.out(2)",
                  opacity: 1,
                  rotation: 0,
                  scale: 1,
                },
              );
            }
          },
          stagger: 0.1,
        });

        animateBatch(container.querySelectorAll('[data-gsap="cap-item"]'), {
          duration: 0.5,
          ease: "power2.out",
          stagger: 0.055,
          y: 16,
        });

        const capPanel = container.querySelector('[data-gsap="cap-panel"]');
        if (capPanel) {
          gsap.from(capPanel, {
            clearProps: "transform,opacity",
            duration: 0.72,
            ease: "power3.out",
            opacity: 0,
            scale: 0.97,
            scrollTrigger: {
              once: true,
              start: "top 90%",
              trigger: capPanel,
            },
            y: 22,
          });
        }

        animateBatch(container.querySelectorAll('[data-gsap="faq-card"]'), {
          duration: 0.58,
          stagger: 0.08,
          y: 20,
        });

        const ctaBanner = container.querySelector('[data-gsap="cta-banner"]');
        if (ctaBanner) {
          gsap.from(ctaBanner, {
            clearProps: "transform,opacity",
            duration: 0.72,
            ease: "power3.out",
            opacity: 0,
            scale: 0.96,
            scrollTrigger: {
              once: true,
              start: "top 90%",
              trigger: ctaBanner,
            },
            y: 24,
          });
        }

        const floatOrbs = container.querySelectorAll('[data-gsap-float="orb"]');
        floatOrbs.forEach((orb, index) => {
          gsap.to(orb, {
            duration: 3.4 + index * 0.7,
            ease: "sine.inOut",
            repeat: -1,
            scale: 1.08,
            x: index % 2 === 0 ? 10 : -10,
            y: index % 2 === 0 ? -12 : 12,
            yoyo: true,
          });
        });

        let isDisposed = false;
        const refreshTriggers = () => {
          if (!isDisposed) ScrollTrigger.refresh();
        };
        const refreshTimer = window.setTimeout(refreshTriggers, 160);
        window.addEventListener("load", refreshTriggers, { once: true });
        document.fonts?.ready.then(refreshTriggers).catch(() => {});

        return () => {
          isDisposed = true;
          window.clearTimeout(refreshTimer);
          window.removeEventListener("load", refreshTriggers);
        };
      });

      return () => mm.revert();
    },
    { scope: containerRef },
  );

  return <div ref={containerRef}>{children}</div>;
}
