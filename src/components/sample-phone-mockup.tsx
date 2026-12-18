"use client";

import Link from "next/link";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import {
  allowIframeAudio,
  stopAllPreviewIframes,
  stopIframeAudio,
} from "@/lib/iframe-audio";

gsap.registerPlugin(useGSAP);

export function SamplePhoneMockup({
  experienceHref,
  sampleName,
}: {
  experienceHref: string;
  sampleName: string;
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const isActiveRef = useRef(true);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (
        !container ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }

      gsap.from(container, {
        clearProps: "transform,opacity",
        duration: 0.72,
        ease: "power3.out",
        opacity: 0,
        scale: 0.94,
        y: 22,
      });
    },
    { scope: containerRef },
  );

  useEffect(() => {
    isActiveRef.current = true;
    const iframe = iframeRef.current;

    if (iframe) {
      iframe.dataset.previewIframe = "true";
      iframe.dataset.previewActive = "true";
      iframe.dataset.ownerPath = window.location.pathname;
      if (iframe.getAttribute("src") !== experienceHref) {
        iframe.src = experienceHref;
      }
    }

    stopAllPreviewIframes({ except: iframe, unload: true });
    allowIframeAudio(iframe);

    const deactivate = () => {
      isActiveRef.current = false;
      stopIframeAudio(iframe, { unload: true });
    };

    const handleDocumentClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      try {
        const nextUrl = new URL(anchor.href, window.location.href);
        if (
          nextUrl.origin !== window.location.origin ||
          nextUrl.pathname !== window.location.pathname
        ) {
          deactivate();
        }
      } catch {
        deactivate();
      }
    };

    window.addEventListener("pagehide", deactivate);
    window.addEventListener("beforeunload", deactivate);
    window.addEventListener("popstate", deactivate);
    document.addEventListener("click", handleDocumentClick, true);

    return () => {
      window.removeEventListener("pagehide", deactivate);
      window.removeEventListener("beforeunload", deactivate);
      window.removeEventListener("popstate", deactivate);
      document.removeEventListener("click", handleDocumentClick, true);
      deactivate();
    };
  }, [experienceHref]);

  function handleIframeLoad() {
    const iframe = iframeRef.current;
    if (
      !iframe ||
      iframe.getAttribute("src") === "about:blank" ||
      iframe.src === "about:blank"
    ) {
      return;
    }
    setIsLoaded(true);
    iframe.dataset.previewIframe = "true";
    iframe.dataset.ownerPath = window.location.pathname;
    if (!isActiveRef.current) {
      stopIframeAudio(iframe, { unload: true });
      return;
    }
    allowIframeAudio(iframe);
  }

  return (
    <div className="flex flex-col items-center lg:sticky lg:top-24" ref={containerRef}>
      <div className="w-full max-w-[320px] rounded-[2.75rem] border-[9px] border-[#19231e] bg-[#19231e] shadow-[0_24px_60px_rgba(34,58,48,0.18)]">
        <div className="relative overflow-hidden rounded-[2.15rem] bg-[#faf8f4]">
          <div className="relative flex h-9 items-center justify-between bg-[#faf8f4] px-6 pt-1 text-[11px] font-semibold text-sage-950">
            <span>9:41</span>
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-2 h-4 w-20 -translate-x-1/2 rounded-full bg-[#19231e]"
            />
            <span className="flex items-center gap-1.5" aria-hidden="true">
              <span className="inline-block h-2 w-3 rounded-[2px] border border-sage-950/60 p-[1px]">
                <span className="block size-full rounded-[1px] bg-sage-950" />
              </span>
            </span>
          </div>

          <div className="relative h-[545px] w-full bg-[#faf8f4]">
            {!isLoaded ? (
              <div className="absolute inset-0 flex items-center justify-center bg-[#faf8f4] text-xs font-medium text-sage-700">
                Đang tải mẫu thiệp...
              </div>
            ) : null}
            <iframe
              allow="autoplay"
              className="size-full border-0"
              onLoad={handleIframeLoad}
              ref={iframeRef}
              src={experienceHref}
              title={`Xem trước mẫu ${sampleName} trên điện thoại`}
            />
          </div>
        </div>
      </div>

      <Link
        className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-sage-950/75 underline decoration-sage-300 underline-offset-4 transition-colors hover:text-sage-900"
        data-gsap-btn="subtle"
        href={experienceHref}
        onClick={() => stopIframeAudio(iframeRef.current)}
        target="_blank"
      >
        <svg
          aria-hidden="true"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.8}
          viewBox="0 0 24 24"
        >
          <rect height="14" rx="2" width="20" x="2" y="3" />
          <path d="M8 21h8M12 17v4" />
        </svg>
        <span>Xem giao diện trên máy tính</span>
        <span aria-hidden="true">&#8599;</span>
      </Link>
    </div>
  );
}
