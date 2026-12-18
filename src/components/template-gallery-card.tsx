"use client";

import Image from "next/image";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useEffect, useRef, useState } from "react";

gsap.registerPlugin(useGSAP);
import type { SampleInvitation } from "@/lib/invitation-catalog";
import { getTemplateCover } from "@/lib/template-covers";

export function TemplateGalleryCard({ sample, onOpen }: { sample: SampleInvitation; onOpen: () => void }) {
  const [active, setActive] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const iframe = useRef<HTMLIFrameElement>(null);
  const ctaPillRef = useRef<HTMLSpanElement>(null);
  const cover = sample.coverImage ?? getTemplateCover(sample.id);

  useGSAP(() => {
    const pill = ctaPillRef.current;
    if (!pill || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const canHover = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    ).matches;
    if (!canHover) {
      return;
    }

    if (active) {
      gsap.fromTo(
        pill,
        { opacity: 0, scale: 0.85, y: 12 },
        {
          duration: 0.34,
          ease: "back.out(2)",
          opacity: 1,
          overwrite: "auto",
          scale: 1,
          y: 0,
        },
      );
    } else {
      gsap.to(pill, {
        duration: 0.18,
        ease: "power2.in",
        opacity: 0,
        overwrite: "auto",
        scale: 0.92,
        y: 8,
      });
    }
  }, [active]);

  function start() {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setActive(true);
  }

  function stop() {
    setActive(false);
    setLoaded(false);
  }

  useEffect(() => {
    const document = iframe.current?.contentDocument;
    const scroller = document?.scrollingElement;
    if (!active || !loaded || !scroller) return;

    let frame = 0;
    let startTime: number | undefined;
    const advance = (time: number) => {
      startTime ??= time;
      const distance = Math.max(0, (time - startTime - 450) * 0.095);
      const max = scroller.scrollHeight - scroller.clientHeight;
      scroller.scrollTop = Math.min(distance, max);
      if (distance < max || time - startTime < 1000) frame = requestAnimationFrame(advance);
    };
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [active, loaded]);

  return (
    <article className="min-w-0">
      <div
        className="group relative isolate aspect-[2/3] overflow-hidden rounded-2xl bg-sage-50 shadow-sm ring-1 ring-sage-950/10 transition-shadow hover:shadow-lg motion-reduce:transform-none"
        data-gsap-btn="subtle"
        onPointerEnter={(event) => { if (event.pointerType === "mouse") start(); }}
        onPointerLeave={stop}
      >
        <Image alt={sample.name} className="object-cover" fill sizes="(min-width: 1024px) 190px, (min-width: 640px) 30vw, 48vw" src={cover} />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
        {active && (
          <div aria-hidden="true" className={"pointer-events-none absolute inset-0 overflow-hidden bg-white transition-opacity " + (loaded ? "opacity-100" : "opacity-0")}>
            <iframe
              className="absolute top-0 left-0 h-[200%] w-[200%] origin-top-left scale-50 border-0"
              onLoad={() => setLoaded(true)}
              ref={iframe}
              src={`/thu-nghiem/${sample.id}?autoplay=0`}
              tabIndex={-1}
              title={`Thiệp mẫu ${sample.name}`}
            />
          </div>
        )}
        <button
          aria-label={`Xem mẫu ${sample.name}`}
          className="absolute inset-0 flex cursor-pointer items-end justify-center pb-3 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
          onBlur={stop}
          onClick={() => { stop(); onOpen(); }}
          onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) start(); }}
          type="button"
        >
          <span
            className="rounded-full bg-sage-700 px-4 py-2 text-xs font-semibold text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
            data-gsap-btn="primary"
            ref={ctaPillRef}
          >
            Xem mẫu
          </span>
        </button>
      </div>
      <h2 className="mt-2 truncate text-sm font-semibold text-sage-950" title={sample.name}>{sample.name}</h2>
    </article>
  );
}
