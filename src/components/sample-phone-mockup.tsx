"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { allowIframeAudio, stopIframeAudio } from "@/lib/iframe-audio";

export function SamplePhoneMockup({
  experienceHref,
  sampleName,
}: {
  experienceHref: string;
  sampleName: string;
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const isActiveRef = useRef(true);

  useEffect(() => {
    isActiveRef.current = true;
    const iframe = iframeRef.current;
    allowIframeAudio(iframe);

    return () => {
      isActiveRef.current = false;
      stopIframeAudio(iframe);
    };
  }, [experienceHref]);

  function handleIframeLoad() {
    setIsLoaded(true);
    if (!isActiveRef.current) {
      stopIframeAudio(iframeRef.current);
      return;
    }
    allowIframeAudio(iframeRef.current);
  }

  return (
    <div className="flex flex-col items-center lg:sticky lg:top-24">
      <div className="w-full max-w-[320px] rounded-[2.75rem] border-[9px] border-[#211c1e] bg-[#211c1e] shadow-[0_24px_60px_rgba(45,25,35,0.18)]">
        <div className="relative overflow-hidden rounded-[2.15rem] bg-[#fbf7f1]">
          <div className="relative flex h-9 items-center justify-between bg-[#fbf7f1] px-6 pt-1 text-[11px] font-semibold text-rose-950">
            <span>9:41</span>
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-2 h-4 w-20 -translate-x-1/2 rounded-full bg-[#211c1e]"
            />
            <span className="flex items-center gap-1.5" aria-hidden="true">
              <span className="inline-block h-2 w-3 rounded-[2px] border border-rose-950/60 p-[1px]">
                <span className="block size-full rounded-[1px] bg-rose-950" />
              </span>
            </span>
          </div>

          <div className="relative h-[545px] w-full bg-[#fbf7f1]">
            {!isLoaded ? (
              <div className="absolute inset-0 flex items-center justify-center bg-[#fbf7f1] text-xs font-medium text-rose-700">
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
        className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-rose-950/75 underline decoration-rose-300 underline-offset-4 transition-colors hover:text-rose-900"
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
