"use client";

import Link from "next/link";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import QRCode from "qrcode";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

gsap.registerPlugin(useGSAP);
import {
  allowIframeAudio,
  bindParentAudioIframe,
  startParentPreviewAudio,
  stopAllPreviewIframes,
  stopIframeAudio,
  stopParentPreviewAudio,
} from "@/lib/iframe-audio";
import {
  categories,
  createConfigFromSample,
  type SampleInvitation,
} from "@/lib/invitation-catalog";
import { resolveInvitationMusicSrc } from "@/lib/studio-assets";
import { TemplateGalleryCard } from "./template-gallery-card";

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
  const [previewSessionId, setPreviewSessionId] = useState("");
  const [isFrameLoaded, setIsFrameLoaded] = useState(false);
  const [query, setQuery] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const previewIframeRef = useRef<HTMLIFrameElement>(null);
  const modalBackdropRef = useRef<HTMLDivElement>(null);
  const modalDialogRef = useRef<HTMLDivElement>(null);
  const isModalActiveRef = useRef(false);
  const sessionSeqRef = useRef(0);

  useGSAP(
    () => {
      if (!selectedSample) {
        return;
      }
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }

      if (modalBackdropRef.current) {
        gsap.from(modalBackdropRef.current, {
          duration: 0.24,
          ease: "power2.out",
          opacity: 0,
        });
      }

      if (modalDialogRef.current) {
        gsap.from(modalDialogRef.current, {
          clearProps: "transform,opacity",
          duration: 0.42,
          ease: "back.out(1.35)",
          opacity: 0,
          scale: 0.92,
          y: 20,
        });

        const items = modalDialogRef.current.querySelectorAll(
          "[data-gsap-modal-item]",
        );
        if (items.length > 0) {
          gsap.from(items, {
            clearProps: "transform,opacity",
            delay: 0.1,
            duration: 0.45,
            ease: "power2.out",
            opacity: 0,
            stagger: 0.06,
            y: 12,
          });
        }
      }
    },
    { dependencies: [selectedSample] },
  );

  const stopPreviewAudio = useCallback((unload = false) => {
    isModalActiveRef.current = false;
    stopParentPreviewAudio();
    stopIframeAudio(previewIframeRef.current, { unload });
  }, []);

  function openPreview(sample: SampleInvitation) {
    stopPreviewAudio(true);
    stopAllPreviewIframes({ unload: true });

    sessionSeqRef.current += 1;
    const sessionId = `${sample.id}-${sessionSeqRef.current}`;
    const baseConfig = createConfigFromSample(sample);
    const musicSrc =
      baseConfig.theme.musicAutoPlay === false
        ? null
        : resolveInvitationMusicSrc(baseConfig.theme);

    if (musicSrc) {
      startParentPreviewAudio(musicSrc, sessionId);
    }

    isModalActiveRef.current = true;
    setPreviewSessionId(sessionId);
    setIsFrameLoaded(false);
    setQrDataUrl("");
    setSelectedSample(sample);
  }

  const closePreview = useCallback(() => {
    stopPreviewAudio(true);
    setPreviewSessionId("");
    setSelectedSample(null);
    setIsFrameLoaded(false);
    setQrDataUrl("");
  }, [stopPreviewAudio]);

  useEffect(() => {
    if (!selectedSample) {
      isModalActiveRef.current = false;
      return;
    }

    isModalActiveRef.current = true;
    const iframe = previewIframeRef.current;
    const sessionForEffect = previewSessionId;

    if (iframe) {
      const targetSrc = `/thu-nghiem/${selectedSample.id}`;
      iframe.dataset.previewIframe = "true";
      iframe.dataset.previewActive = "true";
      iframe.dataset.ownerPath = window.location.pathname;
      if (sessionForEffect) {
        bindParentAudioIframe(iframe, sessionForEffect);
      }
      if (iframe.getAttribute("src") !== targetSrc) {
        iframe.src = targetSrc;
      }
      stopAllPreviewIframes({ except: iframe, unload: true });
      allowIframeAudio(iframe);
    }

    const handleStop = () => {
      isModalActiveRef.current = false;
      stopParentPreviewAudio(sessionForEffect || undefined);
      stopIframeAudio(iframe, { unload: true });
    };

    window.addEventListener("pagehide", handleStop);
    window.addEventListener("beforeunload", handleStop);
    window.addEventListener("popstate", handleStop);

    return () => {
      window.removeEventListener("pagehide", handleStop);
      window.removeEventListener("beforeunload", handleStop);
      window.removeEventListener("popstate", handleStop);
      handleStop();
    };
  }, [previewSessionId, selectedSample]);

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
      color: { dark: "#162620", light: "#ffffff" },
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
  const searchTerm = query.trim().toLocaleLowerCase("vi");
  const filteredSamples = samples.filter((sample) =>
    [sample.name, sample.headline, sample.id, sample.ageLine].some((value) =>
      value.toLocaleLowerCase("vi").includes(searchTerm),
    ),
  );

  return (
    <>
      <label className="mt-4 block max-w-sm">
        <span className="sr-only">Tìm mẫu thiệp</span>
        <input
          className="min-h-11 w-full rounded-full border border-sage-200 bg-white px-4 text-sm outline-none focus:border-sage-600 focus:ring-2 focus:ring-sage-200"
          onChange={(event) => setQuery(event.currentTarget.value)}
          placeholder="Tìm theo tên hoặc nội dung mẫu"
          type="search"
          value={query}
        />
      </label>
      <div className="mt-5 grid grid-cols-2 gap-x-3.5 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-x-5">
        {filteredSamples.map((sample) => (
          <TemplateGalleryCard key={sample.id} onOpen={() => openPreview(sample)} sample={sample} />
        ))}
      </div>
      {filteredSamples.length === 0 && <p className="mt-5 text-sm text-sage-950/70" role="status">Không tìm thấy mẫu phù hợp.</p>}

      {selectedSample && selectedCategory && typeof document !== "undefined"
        ? createPortal(
            <div
              aria-labelledby="template-preview-modal-title"
              aria-modal="true"
              className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-2.5 backdrop-blur-sm sm:p-6"
              onClick={(event) => {
                if (event.target === event.currentTarget) {
                  closePreview();
                }
              }}
              ref={modalBackdropRef}
              role="dialog"
            >
              <div
                className="relative flex h-[min(90dvh,780px)] max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-[0_24px_70px_rgba(35,15,25,0.28)] sm:h-auto sm:max-h-[92dvh] sm:rounded-3xl"
                ref={modalDialogRef}
              >
                <div className="flex shrink-0 items-center justify-between gap-2 border-b border-sage-100 bg-white px-3.5 py-2.5 sm:gap-3 sm:px-6 sm:py-4">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <h2
                      className="truncate text-base font-semibold text-sage-950 sm:text-xl"
                      id="template-preview-modal-title"
                    >
                      Xem trước mẫu thiệp
                    </h2>
                    <span className="truncate rounded-full bg-sage-50 px-2.5 py-0.5 text-[11px] font-medium text-sage-800 sm:px-3 sm:py-1 sm:text-xs">
                      Mã mẫu {selectedCategory.number} · {selectedSample.name}
                    </span>
                  </div>

                  <button
                    aria-label="Đóng xem trước"
                    className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-full border border-sage-200 bg-sage-50 px-3 text-xs font-semibold text-sage-900 transition-colors hover:bg-sage-100 sm:size-9 sm:border-transparent sm:bg-transparent sm:px-0"
                    data-gsap-btn="icon"
                    onClick={closePreview}
                    type="button"
                  >
                    <svg
                      aria-hidden="true"
                      className="size-4 sm:size-5"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      viewBox="0 0 24 24"
                    >
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                    <span className="sm:hidden">Đóng</span>
                  </button>
                </div>

                <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto overscroll-contain p-3.5 sm:grid-cols-[210px_1fr] sm:items-start sm:gap-5 sm:p-6 md:grid-cols-[minmax(0,330px)_1fr] md:gap-6">
                  <div className="relative mx-auto aspect-[9/16] h-[min(46dvh,390px)] w-auto max-w-full overflow-hidden rounded-2xl border border-sage-100 bg-[#fbf7f1] shadow-[0_12px_36px_rgba(34,58,48,0.12)] sm:h-auto sm:max-h-[min(58dvh,500px)] sm:w-full sm:max-w-[330px]">
                    {!isFrameLoaded ? (
                      <div className="absolute inset-0 flex items-center justify-center bg-[#fbf7f1] text-xs font-medium text-sage-700">
                        Đang tải thiệp trải nghiệm...
                      </div>
                    ) : null}
                    <iframe
                      allow="autoplay"
                      className="size-full border-0"
                      data-audio-bridge={previewSessionId ? "parent" : undefined}
                      data-audio-session={previewSessionId || undefined}
                      data-preview-active="true"
                      data-preview-iframe="true"
                      key={selectedSample.id}
                      onLoad={() => {
                        const iframe = previewIframeRef.current;
                        if (
                          !iframe ||
                          iframe.getAttribute("src") === "about:blank" ||
                          iframe.src === "about:blank"
                        ) {
                          return;
                        }
                        setIsFrameLoaded(true);
                        iframe.dataset.previewIframe = "true";
                        iframe.dataset.ownerPath = window.location.pathname;
                        if (!isModalActiveRef.current) {
                          stopParentPreviewAudio();
                          stopIframeAudio(iframe, { unload: true });
                          return;
                        }
                        if (previewSessionId) {
                          bindParentAudioIframe(iframe, previewSessionId);
                        }
                        allowIframeAudio(iframe);
                      }}
                      ref={previewIframeRef}
                      src={experiencePath}
                      title={`Xem trải nghiệm mẫu ${selectedSample.name}`}
                    />
                  </div>

                  <div className="flex flex-col justify-center md:py-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-peach-600">
                      {selectedCategory.name} · {selectedCategory.age}
                    </p>
                    <h3 className="mt-1.5 text-xl font-semibold text-sage-950 sm:text-2xl">
                      {selectedSample.name}
                    </h3>
                    <p className="mt-1.5 text-sm text-sage-950/70">
                      {selectedSample.headline} — {selectedSample.ageLine}. Cuộn trực
                      tiếp khung mẫu để xem đầy đủ từng phần thiệp.
                    </p>

                    <div className="mt-4 border-t border-sage-100 pt-4 sm:mt-5 sm:pt-5">
                      <p className="text-sm font-semibold text-sage-950">
                        Dùng mẫu này để
                      </p>
                      <ul className="mt-2.5 space-y-2 text-sm text-sage-950/80 sm:mt-3 sm:space-y-2.5">
                        {BENEFITS.map((benefit) => (
                          <li
                            className="flex items-start gap-2.5"
                            data-gsap-modal-item="true"
                            key={benefit}
                          >
                            <svg
                              aria-hidden="true"
                              className="mt-0.5 size-4 shrink-0 text-sage-600"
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

                    <div
                      className="mt-4 flex items-center gap-3.5 rounded-2xl border border-sage-100 bg-sage-50/70 p-3.5 sm:mt-6 sm:gap-4 sm:p-4"
                      data-gsap-modal-item="true"
                    >
                      <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5 ring-1 ring-sage-100 sm:size-24">
                        {qrDataUrl ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            alt={`Mã QR mở mẫu ${selectedSample.name} trên điện thoại`}
                            className="size-full object-contain"
                            src={qrDataUrl}
                          />
                        ) : (
                          <span className="text-[11px] text-sage-700/70">
                            Đang tạo QR
                          </span>
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-sage-950">
                          Xem trên điện thoại
                        </p>
                        <p className="mt-1 text-xs leading-5 text-sage-950/70">
                          Quét mã bằng camera để mở mẫu đúng như khách mời sẽ thấy.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid shrink-0 grid-cols-2 gap-2 border-t border-sage-100 bg-white px-3.5 py-2.5 sm:flex sm:flex-wrap sm:items-center sm:justify-end sm:gap-3 sm:px-6 sm:py-4">
                  <Link
                    className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-sage-200 bg-white px-3 py-2 text-xs font-semibold text-sage-900 transition-colors hover:bg-sage-50 sm:min-h-11 sm:px-5 sm:text-sm"
                    data-gsap-btn="light"
                    href={`/mau/${selectedSample.id}`}
                    onClick={closePreview}
                  >
                    <span>Xem chi tiết</span>
                    <span aria-hidden="true" data-gsap-arrow="true">
                      &rarr;
                    </span>
                  </Link>
                  <Link
                    className="inline-flex min-h-10 items-center justify-center rounded-full bg-sage-700 px-3 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-sage-800 sm:min-h-11 sm:px-6 sm:text-sm"
                    data-gsap-btn="primary"
                    href={`/tao-thiep/${selectedSample.id}`}
                    onClick={closePreview}
                    prefetch={false}
                  >
                    Dùng mẫu này
                  </Link>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
