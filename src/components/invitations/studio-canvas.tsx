"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  getBlockHeightRatio,
  getSafeHttpUrl,
  resolveFontFamily,
  type InvitationCanvasBlock,
  type InvitationDetails,
  type InvitationLayer,
  type InvitationSections,
} from "@/lib/invitation-config";
import {
  LAYER_EASING_OPTIONS,
  LAYER_ENTER_ANIMATIONS,
  LAYER_SHADOW_OPTIONS,
  type ImageRadiusId,
  type LayerAnimationLoopId,
  type LayerAnimationSpeed,
  type LayerShadowId,
} from "@/lib/studio-assets";
import {
  StudioShapeGraphic,
  StudioStickerGraphic,
} from "./studio-sticker-graphic";
import {
  CalendarWidget,
  CountdownWidget,
  DetailsWidget,
  MapWidget,
  ParticlesWidget,
  RsvpWidget,
} from "./studio-widgets";

export type ResizeCorner = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

const RESIZE_HANDLES: ReadonlyArray<readonly [ResizeCorner, string, string]> = [
  ["nw", "-left-1.5 -top-1.5 cursor-nwse-resize", "góc trên trái"],
  ["n", "left-1/2 -top-1.5 -translate-x-1/2 cursor-ns-resize", "cạnh trên"],
  ["ne", "-right-1.5 -top-1.5 cursor-nesw-resize", "góc trên phải"],
  ["e", "-right-1.5 top-1/2 -translate-y-1/2 cursor-ew-resize", "cạnh phải"],
  ["se", "-bottom-1.5 -right-1.5 cursor-nwse-resize", "góc dưới phải"],
  ["s", "-bottom-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize", "cạnh dưới"],
  ["sw", "-bottom-1.5 -left-1.5 cursor-nesw-resize", "góc dưới trái"],
  ["w", "-left-1.5 top-1/2 -translate-y-1/2 cursor-ew-resize", "cạnh trái"],
];

function resolveImageRadiusStyle(radius?: ImageRadiusId): string {
  switch (radius) {
    case "circle":
      return "9999px";
    case "pill":
      return "9999px";
    case "arch":
      return "999px 999px 18px 18px";
    case "none":
      return "0px";
    default:
      return "14px";
  }
}

function resolveAnimationClass(loop?: LayerAnimationLoopId): string {
  switch (loop) {
    case "sway":
      return "studio-anim-sway";
    case "shake":
      return "studio-anim-shake";
    case "spin":
      return "studio-anim-spin";
    case "float":
      return "studio-anim-float";
    case "pulse":
      return "studio-anim-pulse";
    case "blink":
      return "studio-anim-blink";
    case "bounce":
      return "studio-anim-bounce";
    default:
      return "";
  }
}

function resolveAnimationDuration(
  loop?: LayerAnimationLoopId,
  speed: LayerAnimationSpeed = "normal",
): string {
  if (loop === "spin") {
    return speed === "fast" ? "2.2s" : speed === "slow" ? "8s" : "4.5s";
  }
  if (loop === "shake") {
    return speed === "fast" ? "0.8s" : speed === "slow" ? "2.4s" : "1.4s";
  }
  return speed === "fast" ? "1.2s" : speed === "slow" ? "4s" : "2.4s";
}

function resolveLayerShadow(shadow?: LayerShadowId): string | undefined {
  if (!shadow || shadow === "none") return undefined;
  return LAYER_SHADOW_OPTIONS.find((item) => item.id === shadow)?.css;
}

function findScrollRoot(el: HTMLElement | null): HTMLElement | null {
  let cur = el?.parentElement ?? null;
  while (cur) {
    const style = window.getComputedStyle(cur);
    if (
      (style.overflowY === "auto" || style.overflowY === "scroll") &&
      cur.scrollHeight > cur.clientHeight + 8
    ) {
      return cur;
    }
    cur = cur.parentElement;
  }
  return null;
}

function AnimatedEnterLayer({
  children,
  interactive,
  layer,
  replayTick,
}: {
  children: ReactNode;
  interactive: boolean;
  layer: InvitationLayer;
  replayTick: number;
}) {
  const enterId = layer.animationEnter;
  const hasEnter = Boolean(enterId && enterId !== "none");
  const ref = useRef<HTMLDivElement>(null);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (interactive || !hasEnter) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      return;
    }

    const scrollRoot = findScrollRoot(el);
    let done = false;
    let rafId: number | null = null;
    let observer: IntersectionObserver | null = null;

    const triggerEnter = () => {
      if (done) return;
      done = true;
      setEntered(true);
      observer?.disconnect();
      (scrollRoot ?? window).removeEventListener("scroll", scheduleCheck);
      window.removeEventListener("resize", scheduleCheck);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const checkInViewport = () => {
      if (done) return;
      const elRect = el.getBoundingClientRect();
      if (elRect.width === 0 && elRect.height === 0) return;
      const rootRect = scrollRoot?.getBoundingClientRect();
      const viewTop = rootRect ? rootRect.top : 0;
      const viewBottom = rootRect ? rootRect.bottom : window.innerHeight;
      const viewHeight = Math.max(1, viewBottom - viewTop);
      const atBottom = scrollRoot
        ? scrollRoot.scrollTop + scrollRoot.clientHeight >=
          scrollRoot.scrollHeight - 12
        : window.scrollY + window.innerHeight >=
          document.documentElement.scrollHeight - 12;

      const bottomInset = atBottom ? 4 : Math.min(84, viewHeight * 0.14);
      const triggerLine = viewBottom - bottomInset;

      if (elRect.bottom > viewTop + 8 && elRect.top <= triggerLine) {
        triggerEnter();
      }
    };

    const scheduleCheck = () => {
      if (done || rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        checkInViewport();
      });
    };

    observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          checkInViewport();
        }
      },
      { root: scrollRoot, rootMargin: "0px 0px -12% 0px", threshold: 0.02 },
    );

    observer.observe(el);
    (scrollRoot ?? window).addEventListener("scroll", scheduleCheck, {
      passive: true,
    });
    window.addEventListener("resize", scheduleCheck, { passive: true });
    scheduleCheck();

    return () => {
      done = true;
      observer?.disconnect();
      (scrollRoot ?? window).removeEventListener("scroll", scheduleCheck);
      window.removeEventListener("resize", scheduleCheck);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [hasEnter, interactive]);

  if (!hasEnter) {
    return <div className="size-full">{children}</div>;
  }

  const animMeta = LAYER_ENTER_ANIMATIONS.find((item) => item.id === enterId);
  const easingCss =
    LAYER_EASING_OPTIONS.find(
      (opt) => opt.id === (layer.enterEasing ?? "ease-out"),
    )?.css ?? "ease-out";
  const dur = `${layer.enterDuration ?? 1}s`;
  const delay = interactive ? "0s" : `${layer.enterDelay ?? 0}s`;

  const enterStyle: CSSProperties = {
    ["--studio-enter-delay" as string]: delay,
    ["--studio-enter-dur" as string]: dur,
    ["--studio-enter-ease" as string]: easingCss,
  };

  if (interactive) {
    if (replayTick <= 0 || !animMeta) {
      return <div className="size-full">{children}</div>;
    }
    return (
      <div
        className={`size-full ${animMeta.className}`}
        key={replayTick}
        style={enterStyle}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      className={`size-full ${entered && animMeta ? animMeta.className : ""}`}
      ref={ref}
      style={entered ? enterStyle : { opacity: 0 }}
    >
      {children}
    </div>
  );
}

export function StudioCanvas({
  block,
  content,
  interactive = false,
  isFirstBlock = false,
  onBringForward,
  onBringToFront,
  onClearSelection,
  onDeleteLayer,
  onDuplicateLayer,
  onLayerDoubleClick,
  onSelect,
  onSendBackward,
  onSendToBack,
  onSetLayerOrder,
  onStartDrag,
  onStartResize,
  onStartRotate,
  onToggleLock,
  onToggleMusic,
  replaySignal,
  rsvpSlot,
  sections,
  selectedId,
  snapGuides,
}: {
  block: InvitationCanvasBlock;
  content: InvitationDetails;
  interactive?: boolean;
  isFirstBlock?: boolean;
  onBringForward?: (id: string) => void;
  onBringToFront?: (id: string) => void;
  onClearSelection?: () => void;
  onDeleteLayer?: (id: string) => void;
  onDuplicateLayer?: (id: string) => void;
  onLayerDoubleClick?: (layer: InvitationLayer) => void;
  onSelect?: (id: string) => void;
  onSendBackward?: (id: string) => void;
  onSendToBack?: (id: string) => void;
  onSetLayerOrder?: (id: string, orderIndex: number) => void;
  onStartDrag?: (event: ReactPointerEvent<HTMLElement>, layer: InvitationLayer) => void;
  onStartResize?: (
    event: ReactPointerEvent<HTMLElement>,
    layer: InvitationLayer,
    corner: ResizeCorner,
  ) => void;
  onStartRotate?: (event: ReactPointerEvent<HTMLElement>, layer: InvitationLayer) => void;
  onToggleLock?: (id: string) => void;
  onToggleMusic?: () => void;
  replaySignal?: { layerId: string; tick: number } | null;
  rsvpSlot?: ReactNode;
  sections?: InvitationSections;
  selectedId?: string;
  snapGuides?: { xCenter: boolean; yCenter: boolean };
}) {
  const heightRatio = getBlockHeightRatio(block);
  const [moreMenuLayerId, setMoreMenuLayerId] = useState<string | null>(null);
  const [orderEditLayerId, setOrderEditLayerId] = useState<string | null>(null);
  const touchTapRef = useRef<{
    id: string;
    pointerId: number;
    x: number;
    y: number;
  } | null>(null);

  function handleGuestLayerAction(
    event: ReactMouseEvent<HTMLElement>,
    layer: InvitationLayer,
  ) {
    const action = layer.clickAction;
    if (!action || action === "none") return;

    if (action === "url") {
      const safe = layer.clickUrl ? getSafeHttpUrl(layer.clickUrl) : null;
      if (safe) {
        window.open(safe, "_blank", "noopener,noreferrer");
      }
      return;
    }

    if (action === "scroll-rsvp" || action === "scroll-map") {
      const kind = action === "scroll-rsvp" ? "rsvp" : "map";
      const root = event.currentTarget.closest("article");
      const target = root?.querySelector<HTMLElement>(`[data-layer-kind="${kind}"]`);
      target?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    if (action === "confetti") {
      void import("canvas-confetti").then(({ default: confetti }) =>
        confetti({
          origin: { y: 0.65 },
          particleCount: 70,
          spread: 70,
        }),
      );
      return;
    }

    if (action === "toggle-music") {
      onToggleMusic?.();
    }
  }

  return (
    <div
      className="relative w-full select-none"
      onPointerDown={(event) => {
        if (!interactive) return;
        if (event.target === event.currentTarget) {
          setMoreMenuLayerId(null);
          setOrderEditLayerId(null);
          onClearSelection?.();
        }
      }}
      style={{ aspectRatio: `1 / ${heightRatio}` }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        style={{
          background:
            block.background ||
            (block.id === "cover"
              ? "linear-gradient(155deg,#fff5f7,#fde2e8)"
              : "#faf8f4"),
        }}
      >
        {block.backgroundImage?.src ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            alt=""
            className="size-full object-cover"
            draggable={false}
            src={block.backgroundImage.src}
          />
        ) : null}
      </div>

      {snapGuides?.xCenter ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 z-40 w-px -translate-x-1/2 border-l border-dashed border-peach-500"
        />
      ) : null}
      {snapGuides?.yCenter ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 z-40 h-px -translate-y-1/2 border-t border-dashed border-peach-500"
        />
      ) : null}

      {block.layers.map((layer, layerIndex) => {
        if (!interactive && layer.kind === "rsvp" && sections && !sections.showRsvp) {
          return null;
        }
        if (!interactive && layer.kind === "map" && sections && !sections.showVenueMap) {
          return null;
        }

        const isSelected = interactive && selectedId === layer.id;
        const opacity = layer.opacity ?? 1;
        const rotation = layer.rotation ?? 0;
        const isLocked = Boolean(layer.locked);
        const showMoreMenu = isSelected && moreMenuLayerId === layer.id;
        const showOrderEditor = showMoreMenu && orderEditLayerId === layer.id;
        const totalLayers = block.layers.length;
        const isTopLayer = layerIndex === totalLayers - 1;
        const isBottomLayer = layerIndex === 0;

        const frameStyle = {
          height: `${layer.height}%`,
          left: `${layer.x}%`,
          opacity,
          top: `${layer.y}%`,
          transform: rotation ? `rotate(${rotation}deg)` : undefined,
          width: `${layer.width}%`,
        };

        const animClass = resolveAnimationClass(layer.animationLoop);
        const animDur = resolveAnimationDuration(
          layer.animationLoop,
          layer.animationSpeed,
        );
        const boxStyle: CSSProperties = {
          ["--studio-anim-dur" as string]: animDur,
          borderColor: layer.borderWidth
            ? layer.borderColor || "#2f5543"
            : undefined,
          borderRadius:
            layer.borderRadius !== undefined
              ? `${layer.borderRadius}px`
              : undefined,
          borderStyle: layer.borderWidth
            ? layer.borderStyle || "solid"
            : undefined,
          borderWidth: layer.borderWidth
            ? `${layer.borderWidth}px`
            : undefined,
          boxShadow: resolveLayerShadow(layer.shadow),
          overflow:
            layer.borderWidth || (layer.borderRadius ?? 0) > 0
              ? "hidden"
              : undefined,
        };

        const layerReplayTick =
          replaySignal && replaySignal.layerId === layer.id
            ? replaySignal.tick
            : 0;

        const body = (
          <AnimatedEnterLayer
            interactive={interactive}
            layer={layer}
            replayTick={layerReplayTick}
          >
            <div className={`size-full ${animClass}`} style={boxStyle}>
              <StudioLayerContent
                content={content}
                interactive={interactive}
                layer={layer}
                rsvpSlot={!interactive ? rsvpSlot : undefined}
                sections={sections}
              />
            </div>
          </AnimatedEnterLayer>
        );

        const hasClickAction =
          Boolean(layer.clickAction) && layer.clickAction !== "none";

        if (!interactive) {
          return (
            <div
              className={`absolute z-10 ${
                hasClickAction
                  ? "cursor-pointer transition-transform active:scale-95"
                  : ""
              }`}
              data-layer-kind={layer.kind}
              key={layer.id}
              onClick={
                hasClickAction
                  ? (event) => handleGuestLayerAction(event, layer)
                  : undefined
              }
              style={frameStyle}
            >
              {body}
            </div>
          );
        }

        const isNearTop = isFirstBlock && layer.y < (heightRatio > 2 ? 4 : 14);

        return (
          <div
            className={`group/layer absolute ${
              isSelected
                ? isLocked
                  ? "z-30 touch-none outline-2 outline-dashed outline-amber-600"
                  : "z-30 touch-none outline-2 outline-sage-700"
                : "z-10 hover:outline-1 hover:outline-dashed hover:outline-sage-500/75"
            }`}
            data-layer-id={layer.id}
            key={layer.id}
            onDoubleClick={(event) => {
              event.stopPropagation();
              onLayerDoubleClick?.(layer);
            }}
            onPointerDown={(event) => {
              event.stopPropagation();
              if (moreMenuLayerId && moreMenuLayerId !== layer.id) {
                setMoreMenuLayerId(null);
                setOrderEditLayerId(null);
              }
              if (event.pointerType === "touch" && !isSelected) {
                touchTapRef.current = {
                  id: layer.id,
                  pointerId: event.pointerId,
                  x: event.clientX,
                  y: event.clientY,
                };
                return;
              }
              touchTapRef.current = null;
              onSelect?.(layer.id);
              if (!isLocked) {
                onStartDrag?.(event, layer);
              }
            }}
            onPointerUp={(event) => {
              const pendingTap = touchTapRef.current;
              if (
                pendingTap &&
                pendingTap.id === layer.id &&
                pendingTap.pointerId === event.pointerId
              ) {
                touchTapRef.current = null;
                if (
                  Math.hypot(
                    event.clientX - pendingTap.x,
                    event.clientY - pendingTap.y,
                  ) <= 8
                ) {
                  event.stopPropagation();
                  onSelect?.(layer.id);
                }
              }
            }}
            onPointerCancel={() => {
              touchTapRef.current = null;
            }}
            role="button"
            style={{
              ...frameStyle,
              cursor: isSelected ? (isLocked ? "not-allowed" : "grab") : "pointer",
            }}
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onSelect?.(layer.id);
              }
            }}
          >
            {body}

            {isSelected ? (
              <>
                {!isLocked ? (
                  <>
                    {/* 8-point resize handles (corners + edges) */}
                    {RESIZE_HANDLES.map(([corner, posClass, label]) => (
                      <button
                        aria-label={`Kéo đổi kích thước ${label}`}
                        className={`absolute z-30 size-3.5 rounded-full border-2 border-sage-700 bg-white shadow-sm after:absolute after:-inset-2 sm:size-3 ${posClass}`}
                        key={corner}
                        onPointerDown={(event) => {
                          event.stopPropagation();
                          onStartResize?.(event, layer, corner);
                        }}
                        type="button"
                      />
                    ))}

                    {/* Bottom circular Move & Rotate handles */}
                    <div
                      className="absolute -bottom-10 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 sm:-bottom-9"
                      onPointerDown={(event) => event.stopPropagation()}
                    >
                      <button
                        aria-label="Kéo di chuyển phần tử"
                        className="flex size-8 cursor-grab touch-none items-center justify-center rounded-full border border-sage-300 bg-white text-sage-800 shadow-md transition hover:bg-sage-50 active:cursor-grabbing sm:size-7"
                        onPointerDown={(event) => {
                          event.stopPropagation();
                          onStartDrag?.(event, layer);
                        }}
                        title="Kéo để di chuyển"
                        type="button"
                      >
                        <svg
                          className="size-3.5"
                          fill="none"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.9}
                          viewBox="0 0 24 24"
                        >
                          <path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3" />
                        </svg>
                      </button>
                      <button
                        aria-label="Xoay phần tử"
                        className="flex size-8 cursor-grab touch-none items-center justify-center rounded-full border border-sage-300 bg-white text-sage-800 shadow-md transition hover:bg-sage-50 active:cursor-grabbing sm:size-7"
                        onPointerDown={(event) => {
                          event.stopPropagation();
                          onStartRotate?.(event, layer);
                        }}
                        title="Kéo để xoay"
                        type="button"
                      >
                        <svg
                          className="size-3.5"
                          fill="none"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.9}
                          viewBox="0 0 24 24"
                        >
                          <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                          <path d="M21 3v6h-6" />
                        </svg>
                      </button>
                    </div>
                  </>
                ) : (
                  <span className="absolute -bottom-6 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full bg-amber-600 px-2 py-0.5 text-[10px] font-semibold text-white shadow-sm">
                    Đã khóa vị trí
                  </span>
                )}

                {/* Floating top contextual toolbar (Copy, Delete, More •••) */}
                <div
                  className={`absolute left-1/2 z-40 -translate-x-1/2 ${
                    isNearTop
                      ? isLocked
                        ? "-bottom-15"
                        : "-bottom-20"
                      : "-top-11"
                  }`}
                  onPointerDown={(event) => event.stopPropagation()}
                >
                  <div className="relative flex items-center gap-0.5 rounded-full border border-sage-200/90 bg-white/95 p-1 text-sage-900 shadow-lg backdrop-blur-xs">
                    <button
                      aria-label="Nhân bản phần tử"
                      className="flex size-7 items-center justify-center rounded-full transition hover:bg-sage-100"
                      onClick={() => onDuplicateLayer?.(layer.id)}
                      title="Nhân bản"
                      type="button"
                    >
                      <svg
                        className="size-3.5"
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.8}
                        viewBox="0 0 24 24"
                      >
                        <rect height="13" rx="2" width="13" x="9" y="9" />
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                      </svg>
                    </button>
                    <button
                      aria-label="Xóa phần tử"
                      className="flex size-7 items-center justify-center rounded-full text-red-600 transition hover:bg-red-50"
                      onClick={() => {
                        setMoreMenuLayerId(null);
                        onDeleteLayer?.(layer.id);
                      }}
                      title="Xóa"
                      type="button"
                    >
                      <svg
                        className="size-3.5"
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.8}
                        viewBox="0 0 24 24"
                      >
                        <path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                      </svg>
                    </button>
                    <button
                      aria-expanded={showMoreMenu}
                      aria-label="Xem thêm tùy chọn"
                      className={`flex size-7 items-center justify-center rounded-full transition ${
                        showMoreMenu
                          ? "bg-sage-800 text-white"
                          : "hover:bg-sage-100"
                      }`}
                      onClick={() => {
                        setMoreMenuLayerId(showMoreMenu ? null : layer.id);
                        setOrderEditLayerId(null);
                      }}
                      title="Xem thêm"
                      type="button"
                    >
                      <svg
                        className="size-4"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <circle cx="5" cy="12" r="1.7" />
                        <circle cx="12" cy="12" r="1.7" />
                        <circle cx="19" cy="12" r="1.7" />
                      </svg>
                    </button>

                    {/* Expandable "Xem thêm" dropdown menu */}
                    {showMoreMenu ? (
                      <div className="absolute left-1/2 top-full z-50 mt-2 w-56 -translate-x-1/2 rounded-2xl border border-sage-200/90 bg-white p-1.5 text-left text-xs text-sage-950 shadow-[0_18px_40px_rgba(22,38,32,0.18)]">
                        <button
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 font-medium transition hover:bg-sage-50 disabled:opacity-40"
                          disabled={isTopLayer}
                          onClick={() => onBringToFront?.(layer.id)}
                          type="button"
                        >
                          <svg
                            className="size-4 shrink-0 text-sage-700"
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.7}
                            viewBox="0 0 24 24"
                          >
                            <path d="m12 3 8 4.5-8 4.5-8-4.5Z" />
                            <path d="m4 12 8 4.5 8-4.5M4 16.5l8 4.5 8-4.5" />
                          </svg>
                          <span>Đưa lên trên cùng</span>
                        </button>
                        <button
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 font-medium transition hover:bg-sage-50 disabled:opacity-40"
                          disabled={isBottomLayer}
                          onClick={() => onSendToBack?.(layer.id)}
                          type="button"
                        >
                          <svg
                            className="size-4 shrink-0 text-sage-700"
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.7}
                            viewBox="0 0 24 24"
                          >
                            <path d="m4 7.5 8 4.5 8-4.5M4 12l8 4.5 8-4.5" />
                            <path d="m12 12 8 4.5-8 4.5-8-4.5Z" />
                          </svg>
                          <span>Đưa xuống dưới cùng</span>
                        </button>
                        <button
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 font-medium transition hover:bg-sage-50 disabled:opacity-40"
                          disabled={isTopLayer}
                          onClick={() => onBringForward?.(layer.id)}
                          type="button"
                        >
                          <svg
                            className="size-4 shrink-0 text-sage-700"
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.8}
                            viewBox="0 0 24 24"
                          >
                            <path d="M12 19V5M6 11l6-6 6 6" />
                          </svg>
                          <span>Đưa lên một lớp</span>
                        </button>
                        <button
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 font-medium transition hover:bg-sage-50 disabled:opacity-40"
                          disabled={isBottomLayer}
                          onClick={() => onSendBackward?.(layer.id)}
                          type="button"
                        >
                          <svg
                            className="size-4 shrink-0 text-sage-700"
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.8}
                            viewBox="0 0 24 24"
                          >
                            <path d="M12 5v14M18 13l-6 6-6-6" />
                          </svg>
                          <span>Đưa xuống một lớp</span>
                        </button>

                        <div className="my-1 border-t border-sage-100" />

                        <button
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 font-medium transition hover:bg-sage-50"
                          onClick={() => {
                            onToggleLock?.(layer.id);
                            setMoreMenuLayerId(null);
                          }}
                          type="button"
                        >
                          <svg
                            className="size-4 shrink-0 text-sage-700"
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.7}
                            viewBox="0 0 24 24"
                          >
                            {isLocked ? (
                              <>
                                <rect
                                  height="11"
                                  rx="2"
                                  width="18"
                                  x="3"
                                  y="11"
                                />
                                <path d="M7 11V7a5 5 0 0 1 9.9-1" />
                              </>
                            ) : (
                              <>
                                <rect
                                  height="11"
                                  rx="2"
                                  width="18"
                                  x="3"
                                  y="11"
                                />
                                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                              </>
                            )}
                          </svg>
                          <span>
                            {isLocked ? "Mở khóa vị trí" : "Khóa vị trí"}
                          </span>
                        </button>

                        <button
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 font-medium transition hover:bg-sage-50"
                          onClick={() =>
                            setOrderEditLayerId(
                              showOrderEditor ? null : layer.id,
                            )
                          }
                          type="button"
                        >
                          <svg
                            className="size-4 shrink-0 text-sage-700"
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.7}
                            viewBox="0 0 24 24"
                          >
                            <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                          </svg>
                          <span>Chỉnh thứ tự lớp</span>
                        </button>

                        {showOrderEditor ? (
                          <div className="mx-2 mb-1.5 mt-1 flex items-center justify-between gap-2 rounded-xl border border-sage-200 bg-sage-50/80 px-2.5 py-1.5">
                            <button
                              className="rounded-md bg-white px-2 py-0.5 font-bold text-sage-800 shadow-2xs hover:bg-sage-100 disabled:opacity-40"
                              disabled={isBottomLayer}
                              onClick={() =>
                                onSetLayerOrder?.(layer.id, layerIndex - 1)
                              }
                              type="button"
                            >
                              -
                            </button>
                            <span className="text-[11px] font-semibold text-sage-900">
                              Lớp {layerIndex + 1} / {totalLayers}
                            </span>
                            <button
                              className="rounded-md bg-white px-2 py-0.5 font-bold text-sage-800 shadow-2xs hover:bg-sage-100 disabled:opacity-40"
                              disabled={isTopLayer}
                              onClick={() =>
                                onSetLayerOrder?.(layer.id, layerIndex + 1)
                              }
                              type="button"
                            >
                              +
                            </button>
                          </div>
                        ) : null}

                        <div className="flex items-center gap-2.5 px-3 py-1.5 text-[11px] font-medium text-sage-950/55">
                          <svg
                            className="size-4 shrink-0 opacity-70"
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.7}
                            viewBox="0 0 24 24"
                          >
                            <path d="m12 3 8 4.5-8 4.5-8-4.5Z" />
                            <path d="m4 12 8 4.5 8-4.5M4 16.5l8 4.5 8-4.5" />
                          </svg>
                          <span>
                            Lớp hiện tại: {layerIndex + 1}/{totalLayers}
                          </span>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              </>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export function StudioLayerContent({
  content,
  interactive = false,
  layer,
  rsvpSlot,
  sections,
}: {
  content: InvitationDetails;
  interactive?: boolean;
  layer: InvitationLayer;
  rsvpSlot?: ReactNode;
  sections?: InvitationSections;
}) {
  if (layer.kind === "image") {
    const borderRadius = resolveImageRadiusStyle(layer.radius);
    return (
      <div
        className="pointer-events-none size-full overflow-hidden"
        style={{
          backgroundColor: layer.frameColor ? `${layer.frameColor}20` : undefined,
          border: layer.frameColor ? `2px solid ${layer.frameColor}` : undefined,
          borderRadius,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt=""
          className="size-full object-cover"
          draggable={false}
          src={layer.image.src}
        />
      </div>
    );
  }

  if (layer.kind === "sticker") {
    return (
      <div className="pointer-events-none size-full">
        <StudioStickerGraphic color={layer.color} stickerId={layer.stickerId} />
      </div>
    );
  }

  if (layer.kind === "shape") {
    return (
      <div className="pointer-events-none size-full">
        <StudioShapeGraphic
          fill={layer.fill}
          shapeId={layer.shapeId}
          stroke={layer.stroke}
          strokeWidth={layer.strokeWidth}
        />
      </div>
    );
  }

  if (layer.kind === "calendar") {
    return (
      <div className="pointer-events-none size-full">
        <CalendarWidget
          accentColor={layer.accentColor}
          dateValue={layer.customDate || content.date}
          marker={layer.marker}
          markerScale={layer.markerScale}
          styleVariant={layer.style}
          textColor={layer.textColor}
        />
      </div>
    );
  }

  if (layer.kind === "countdown") {
    return (
      <div className="pointer-events-none size-full">
        <CountdownWidget
          accentColor={layer.accentColor}
          bgColor={layer.bgColor}
          dateValue={content.date}
          styleVariant={layer.style}
          textColor={layer.textColor}
          timeValue={content.time}
        />
      </div>
    );
  }

  if (layer.kind === "details") {
    return (
      <div className={`${interactive ? "pointer-events-none" : ""} size-full`}>
        <DetailsWidget
          accentColor={layer.accentColor}
          bgColor={layer.bgColor}
          content={content}
          interactive={interactive}
          sections={sections}
          styleVariant={layer.style}
          textColor={layer.textColor}
        />
      </div>
    );
  }

  if (layer.kind === "rsvp") {
    return (
      <div className={`${interactive ? "pointer-events-none" : ""} size-full`}>
        <RsvpWidget
          accentColor={layer.accentColor}
          bgColor={layer.bgColor}
          hiddenNotice={interactive && Boolean(sections && !sections.showRsvp)}
          rsvpSlot={rsvpSlot}
          styleVariant={layer.style}
          textColor={layer.textColor}
        />
      </div>
    );
  }

  if (layer.kind === "map") {
    return (
      <div className={`${interactive ? "pointer-events-none" : ""} size-full`}>
        <MapWidget
          accentColor={layer.accentColor}
          bgColor={layer.bgColor}
          content={content}
          hiddenNotice={
            interactive && Boolean(sections && !sections.showVenueMap)
          }
          interactive={interactive}
          styleVariant={layer.style}
          textColor={layer.textColor}
        />
      </div>
    );
  }

  if (layer.kind === "particles") {
    return (
      <div className="pointer-events-none size-full">
        <ParticlesWidget
          color={layer.color}
          density={layer.density}
          interactive={interactive}
          multicolor={layer.multicolor}
          particleSize={layer.particleSize}
          preset={layer.preset}
          speed={layer.speed}
        />
      </div>
    );
  }

  const textValue = layer.field
    ? content[layer.field] || layer.text
    : layer.text;
  const alignClass =
    layer.align === "left"
      ? "justify-start text-left"
      : layer.align === "right"
        ? "justify-end text-right"
        : "justify-center text-center";

  return (
    <div
      className={`pointer-events-none flex size-full items-center overflow-hidden whitespace-pre-wrap px-[3%] leading-tight [overflow-wrap:anywhere] ${alignClass}`}
      style={{
        backgroundColor: layer.bgColor || undefined,
        borderRadius: layer.bgColor ? "999px" : undefined,
        color: layer.color,
        fontFamily: resolveFontFamily(layer.font ?? "playful"),
        fontSize: `${layer.size}cqw`,
        fontStyle: layer.italic ? "italic" : "normal",
        fontWeight: layer.bold === false ? 500 : 700,
      }}
    >
      <span className="w-full">{textValue}</span>
    </div>
  );
}

