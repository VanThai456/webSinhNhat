"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, type ReactNode } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

/**
 * Batches child elements matching `itemSelector` into view using GSAP ScrollTrigger
 * so multi-row mobile layouts animate smoothly item by item while scrolling.
 */
export function GsapStaggerGroup({
  children,
  className = "",
  itemSelector = "[data-gsap-item]",
  stagger = 0.075,
}: {
  children: ReactNode;
  className?: string;
  itemSelector?: string;
  stagger?: number;
}) {
  const groupRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const group = groupRef.current;
      if (!group) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const items = Array.from(group.querySelectorAll(itemSelector));
        if (items.length === 0) {
          return;
        }

        gsap.set(items, { opacity: 0, scale: 0.96, y: 22 });

        ScrollTrigger.batch(items, {
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              clearProps: "transform,opacity",
              duration: 0.58,
              ease: "power3.out",
              opacity: 1,
              overwrite: true,
              scale: 1,
              stagger,
              y: 0,
            });
          },
          start: "top 92%",
        });

        const refreshTriggers = () => ScrollTrigger.refresh();
        const timer = window.setTimeout(refreshTriggers, 140);
        return () => window.clearTimeout(timer);
      });

      return () => mm.revert();
    },
    { scope: groupRef },
  );

  return (
    <div className={className} ref={groupRef}>
      {children}
    </div>
  );
}
