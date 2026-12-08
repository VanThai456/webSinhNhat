"use client";

import Link from "next/link";
import QRCode from "qrcode";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  allowIframeAudio,
  stopIframeAudio,
} from "@/lib/iframe-audio";
import { categories, type SampleInvitation } from "@/lib/invitation-catalog";
import { resolveFontFamily, type FrameId } from "@/lib/invitation-config";

const BENEFITS = [
  "Chỉnh sửa trực quan, không cần kinh nghiệm thiết kế",
  "Gửi link cho khách qua Zalo, Messenger hoặc mạng xã hội",
  "Hiển thị đẹp trên điện thoại lẫn máy tính",
];

export function TemplateGalleryGrid({
  samples,
}: {
  samples: SampleInvitation[];
}) {
  const [selectedSample, setSelectedSample] = useState<SampleInvitation | null>(
    null,
  );
  const [isFrameLoaded, setIsFrameLoaded] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const previewIframeRef = useRef<HTMLIFrameElement>(null);
  const isModalActiveRef = useRef(false);

  const stopPreviewAudio = useCallback(() => {
    isModalActiveRef.current = false;
    stopIframeAudio(previewIframeRef.current);
  }, []);

  function openPreview(sample: SampleInvitation) {
    stopPreviewAudio();
    isModalActiveRef.current = true;
    setIsFrameLoaded(false);
    setQrDataUrl("");
    setSelectedSample(sample);
  }

  const closePreview = useCallback(() => {
    stopPreviewAudio();
    setSelectedSample(null);
    setIsFrameLoaded(false);
    setQrDataUrl("");
  }, [stopPreviewAudio]);

  useEffect(() => {
    isModalActiveRef.current = Boolean(selectedSample);
    const iframe = previewIframeRef.current;
    if (selectedSample) {
      allowIframeAudio(iframe);
    }

    return () => {
      isModalActiveRef.current = false;
      stopIframeAudio(iframe);
    };
  }, [selectedSample]);

  useEffect(() => {
    if (!selectedSample) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closePreview();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [closePreview, selectedSample]);

  useEffect(() => {
    if (!selectedSample) {
      return;
    }

    let active = true;
    const shareUrl = `${window.location.origin}/thu-nghiem/${selectedSample.id}`;

    QRCode.toDataURL(shareUrl, {
      color: { dark: "#382a30", light: "#ffffff" },
      margin: 1,
      width: 220,
    })
      .then((url) => {
        if (active) {
          setQrDataUrl(url);
        }
      })
      .catch(() => {
        if (active) {
          setQrDataUrl("");
        }
      });

    return () => {
      active = false;
    };
  }, [selectedSample]);

  const selectedCategory = selectedSample
    ? categories.find((item) => item.slug === selectedSample.categorySlug)
    : undefined;
  const experiencePath = selectedSample
    ? `/thu-nghiem/${selectedSample.id}`
    : "";

  return (
    <>
      <div className="mt-8 grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 lg:gap-4">
        {samples.map((sample) => {
          const category = categories.find(
            (item) => item.slug === sample.categorySlug,
          );

          if (!category) {
            return null;
          }

          return (
            <article key={sample.id}>
              <button
                aria-label={`Xem trước mẫu ${sample.name} (${category.name})`}
                className="group relative flex aspect-[3/4] w-full cursor-pointer flex-col overflow-hidden rounded-lg border border-black/10 text-left shadow-[0_4px_14px_rgba(60,30,45,0.08)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_10px_24px_rgba(60,30,45,0.14)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
                onClick={() => openPreview(sample)}
                style={{
                  backgroundColor: sample.background,
                  color: sample.accent,
                  fontFamily: resolveFontFamily(sample.fontId),
                }}
                type="button"
              >
                <MiniFrameLayer accent={sample.accent} frameId={sample.frameId} />
                <MiniCardContent
                  categoryName={category.name}
                  categoryNumber={category.number}
                  sample={sample}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-2.5 flex justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                >
                  <span className="rounded-full bg-rose-700/95 px-3 py-1 text-[11px] font-semibold text-white shadow-sm">
                    Xem mẫu
                  </span>
                </span>
              </button>
            </article>
          );
        })}
      </div>

      {selectedSample && selectedCategory ? (
        <div
          aria-labelledby="template-preview-modal-title"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm sm:p-6"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closePreview();
            }
          }}
          role="dialog"
        >
          <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-[0_24px_70px_rgba(35,15,25,0.28)]">
            <div className="flex items-center justify-between gap-3 border-b border-rose-100 px-5 py-4 sm:px-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2
                  className="text-lg font-semibold text-rose-950 sm:text-xl"
                  id="template-preview-modal-title"
                >
                  Xem trước mẫu thiệp
                </h2>
                <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-800">
                  Mã mẫu {selectedCategory.number} · {selectedSample.name}
                </span>
              </div>

              <button
                aria-label="Đóng xem trước"
                className="inline-flex size-9 items-center justify-center rounded-full text-rose-900/70 transition-colors hover:bg-rose-50 hover:text-rose-950"
                onClick={closePreview}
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
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="grid flex-1 gap-6 overflow-y-auto p-4 sm:p-6 md:grid-cols-[minmax(0,330px)_1fr] md:items-start">
              <div className="relative mx-auto aspect-[9/16] max-h-[540px] w-full max-w-[330px] overflow-hidden rounded-2xl border border-rose-100 bg-[#fbf7f1] shadow-[0_12px_36px_rgba(80,35,60,0.12)]">
                {!isFrameLoaded ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#fbf7f1] text-xs font-medium text-rose-700">
                    Đang tải thiệp trải nghiệm...
                  </div>
                ) : null}
                <iframe
                  allow="autoplay"
                  className="size-full border-0"
                  key={selectedSample.id}
                  onLoad={() => {
                    setIsFrameLoaded(true);
                    if (!isModalActiveRef.current) {
                      stopIframeAudio(previewIframeRef.current);
                      return;
                    }
                    allowIframeAudio(previewIframeRef.current);
                  }}
                  ref={previewIframeRef}
                  src={experiencePath}
                  title={`Xem trải nghiệm mẫu ${selectedSample.name}`}
                />
              </div>

              <div className="flex flex-col justify-center md:py-2">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rose-700">
                  {selectedCategory.name} · {selectedCategory.age}
                </p>
                <h3 className="mt-1.5 text-2xl font-semibold text-rose-950">
                  {selectedSample.name}
                </h3>
                <p className="mt-1.5 text-sm text-rose-950/70">
                  {selectedSample.headline} — {selectedSample.ageLine}. Cuộn trực
                  tiếp khung bên trái để xem đầy đủ từng phần thiệp.
                </p>

                <div className="mt-5 border-t border-rose-100 pt-5">
                  <p className="text-sm font-semibold text-rose-950">
                    Dùng mẫu này để
                  </p>
                  <ul className="mt-3 space-y-2.5 text-sm text-rose-950/80">
                    {BENEFITS.map((benefit) => (
                      <li className="flex items-start gap-2.5" key={benefit}>
                        <svg
                          aria-hidden="true"
                          className="mt-0.5 size-4 shrink-0 text-emerald-600"
                          fill="none"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2.2}
                          viewBox="0 0 24 24"
                        >
                          <path d="M20 6 9 17l-5-5" />
                        </svg>
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex items-center gap-4 rounded-2xl border border-rose-100 bg-rose-50/40 p-4">
                  <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5 ring-1 ring-rose-100">
                    {qrDataUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        alt={`Mã QR mở mẫu ${selectedSample.name} trên điện thoại`}
                        className="size-full object-contain"
                        src={qrDataUrl}
                      />
                    ) : (
                      <span className="text-[11px] text-rose-700/70">
                        Đang tạo QR
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-rose-950">
                      Xem trên điện thoại
                    </p>
                    <p className="mt-1 text-xs leading-5 text-rose-950/70">
                      Quét mã bằng camera để mở mẫu đúng như khách mời sẽ thấy.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-rose-100 bg-white px-5 py-4 sm:px-6">
              <Link
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-rose-200 bg-white px-5 py-2 text-sm font-semibold text-rose-900 transition-colors hover:bg-rose-50"
                href={`/mau/${selectedSample.id}`}
                onClick={closePreview}
              >
                Xem chi tiết &rarr;
              </Link>
              <Link
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-rose-700 px-6 py-2 text-sm font-semibold text-white transition-colors hover:bg-rose-800"
                href={`/tao-thiep/${selectedSample.id}`}
                onClick={closePreview}
              >
                Dùng mẫu này
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function MiniCardContent({
  categoryName,
  categoryNumber,
  sample,
}: {
  categoryName: string;
  categoryNumber: string;
  sample: SampleInvitation;
}) {
  const isEditorial = sample.layoutId === "editorial-split";
  const isPhotoHero = sample.layoutId === "photo-hero";
  const isMinimal = sample.layoutId === "minimal-card";

  return (
    <div
      className={`relative z-10 flex flex-1 flex-col justify-between p-4 ${
        isEditorial ? "text-left" : "items-center text-center"
      }`}
    >
      {isPhotoHero ? (
        <div className="w-full space-y-2">
          <div className="flex h-20 w-full flex-col items-center justify-center rounded-md border border-current/25 bg-white/55">
            <span className="text-sm font-semibold">{categoryNumber}</span>
            <span className="text-[9px] uppercase tracking-[0.14em] opacity-70">
              Sinh nhật
            </span>
          </div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.18em] opacity-75">
            Thiệp mời
          </p>
          <h2 className="line-clamp-2 text-sm font-semibold leading-snug">
            {sample.headline}
          </h2>
          <p className="line-clamp-2 text-[11px] leading-4 opacity-80">
            {sample.ageLine}
          </p>
        </div>
      ) : isEditorial ? (
        <div className="w-full pt-1">
          <p className="text-[9px] font-semibold uppercase tracking-[0.18em] opacity-75">
            Thiệp mời · {categoryNumber}
          </p>
          <h2 className="mt-2 line-clamp-2 text-base font-semibold leading-tight">
            {sample.headline}
          </h2>
          <div className="my-2.5 h-0.5 w-8 rounded-full bg-current opacity-40" />
          <p className="line-clamp-2 text-[11px] leading-4 opacity-80">
            {sample.ageLine}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-1.5">
            <div className="rounded border border-current/20 bg-white/50 px-1.5 py-1 text-[9px] opacity-80">
              Thời gian
            </div>
            <div className="rounded border border-current/20 bg-white/50 px-1.5 py-1 text-[9px] opacity-80">
              Địa điểm
            </div>
          </div>
        </div>
      ) : isMinimal ? (
        <>
          <p className="pt-1 text-[9px] font-semibold uppercase tracking-[0.2em] opacity-70">
            Thiệp mời
          </p>
          <div className="my-auto space-y-2 py-2">
            <span className="inline-flex size-8 items-center justify-center rounded-full border border-current/30 text-xs font-semibold">
              {categoryNumber}
            </span>
            <h2 className="line-clamp-2 text-base font-semibold leading-snug">
              {sample.headline}
            </h2>
            <p className="line-clamp-2 text-[11px] leading-4 opacity-80">
              {sample.ageLine}
            </p>
          </div>
        </>
      ) : (
        <>
          <p className="pt-1 text-[9px] font-semibold uppercase tracking-[0.18em] opacity-75">
            Thiệp mời sinh nhật
          </p>
          <div className="my-auto flex w-full flex-col items-center py-1">
            <div className="flex h-16 w-14 items-center justify-center rounded-t-full rounded-b-md border border-current/30 bg-white/50 text-base font-semibold">
              {categoryNumber}
            </div>
            <h2 className="mt-2.5 line-clamp-2 text-sm font-semibold leading-snug">
              {sample.headline}
            </h2>
            <p className="mt-1 line-clamp-2 text-[11px] leading-4 opacity-80">
              {sample.ageLine}
            </p>
          </div>
        </>
      )}

      <p className="w-full truncate border-t border-current/15 pt-2 text-[10px] font-medium opacity-75">
        {sample.name} · {categoryName}
      </p>
    </div>
  );
}

function MiniFrameLayer({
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
        className="pointer-events-none absolute inset-1.5 rounded-md border"
        style={{ borderColor: `${accent}45` }}
      >
        <div
          className="absolute inset-1 rounded-[3px] border"
          style={{ borderColor: `${accent}25` }}
        />
      </div>
    );
  }

  if (frameId === "dashed-stamp") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-1.5 rounded-md border border-dashed"
        style={{ borderColor: `${accent}50` }}
      />
    );
  }

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <MiniCornerFloral accent={accent} className="left-1.5 top-1.5" />
      <MiniCornerFloral
        accent={accent}
        className="right-1.5 top-1.5 rotate-90"
      />
      <MiniCornerFloral
        accent={accent}
        className="bottom-1.5 right-1.5 rotate-180"
      />
      <MiniCornerFloral
        accent={accent}
        className="bottom-1.5 left-1.5 -rotate-90"
      />
    </div>
  );
}

function MiniCornerFloral({
  accent,
  className,
}: {
  accent: string;
  className: string;
}) {
  return (
    <svg
      className={`absolute size-6 opacity-55 ${className}`}
      fill="none"
      viewBox="0 0 48 48"
    >
      <path
        d="M8 32C8 18 18 8 32 8"
        stroke={accent}
        strokeLinecap="round"
        strokeWidth="2"
      />
      <circle cx="14" cy="14" fill={accent} fillOpacity="0.35" r="3" />
      <circle cx="24" cy="10" fill={accent} fillOpacity="0.25" r="2" />
      <circle cx="10" cy="24" fill={accent} fillOpacity="0.25" r="2" />
    </svg>
  );
}
