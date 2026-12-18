"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ChangeEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { compressImageFile } from "@/lib/image-compression";
import {
  AUTO_SCROLL_SPEED_OPTIONS,
  fontOptions,
  getBlockHeightRatio,
  isCanvasBlock,
  type AutoScrollSpeedId,
  type FontId,
  type InvitationBlock,
  type InvitationCanvasBlock,
  type InvitationDetails,
  type InvitationGalleryImage,
  type InvitationLayer,
  type InvitationSections,
  type InvitationTextField,
  type InvitationTheme,
  type LayeredInvitation,
} from "@/lib/invitation-config";
import {
  BLOCK_ASPECT_OPTIONS,
  CALENDAR_MARKERS,
  CALENDAR_STYLES,
  COUNTDOWN_STYLES,
  DETAILS_STYLES,
  EXTERNAL_SVG_STICKER_SRCS,
  IMAGE_RADIUS_OPTIONS,
  LAYER_ANIMATION_OPTIONS,
  LAYER_ANIMATION_SPEEDS,
  LAYER_BORDER_STYLES,
  LAYER_CLICK_ACTIONS,
  LAYER_EASING_OPTIONS,
  LAYER_ENTER_ANIMATIONS,
  LAYER_ENTER_CATEGORIES,
  LAYER_SHADOW_OPTIONS,
  MAP_STYLES,
  PARTICLE_DENSITY_OPTIONS,
  PARTICLE_PRESETS,
  PARTICLE_SIZE_OPTIONS,
  RSVP_STYLES,
  STUDIO_COLOR_SWATCHES,
  STUDIO_GRADIENT_BACKGROUNDS,
  STUDIO_MUSIC_CATEGORIES,
  STUDIO_MUSIC_OPTIONS,
  STUDIO_QUICK_PHOTOS,
  STUDIO_SHAPES,
  STUDIO_SOLID_BACKGROUNDS,
  STUDIO_STICKERS,
  resolveInvitationMusicSrc,
  type BlockAspectRatioId,
  type LayerClickActionId,
  type LayerEasingId,
  type LayerEnterAnimationId,
  type LayerEnterCategory,
  type MusicCategory,
  type MusicId,
} from "@/lib/studio-assets";
import {
  countUploadedImagesInConfig,
  getPlanLimits,
  isWidgetLayerKind,
  type PlanTier,
} from "@/lib/plans";
import { ImageCropModal } from "./image-crop-modal";
import { InvitationCornerControls } from "./invitation-corner-controls";
import { StudioCanvas, type ResizeCorner } from "./studio-canvas";
import {
  StudioShapeGraphic,
  StudioStickerGraphic,
} from "./studio-sticker-graphic";

type StudioTool =
  | "text"
  | "image"
  | "sticker"
  | "shape"
  | "background"
  | "widgets"
  | "effects"
  | "pages";

type PointerSession =
  | {
      blockId: string;
      layer: InvitationLayer;
      mode: "drag";
      startX: number;
      startY: number;
      stageHeight: number;
      stageWidth: number;
    }
  | {
      blockId: string;
      corner: ResizeCorner;
      layer: InvitationLayer;
      mode: "resize";
      startX: number;
      startY: number;
      stageHeight: number;
      stageWidth: number;
    }
  | {
      blockId: string;
      centerX: number;
      centerY: number;
      layer: InvitationLayer;
      mode: "rotate";
    };

const TOOL_ITEMS: { icon: string; id: StudioTool; label: string }[] = [
  { icon: "T", id: "text", label: "Văn bản" },
  { icon: "🖼", id: "image", label: "Hình ảnh" },
  { icon: "✿", id: "sticker", label: "Đồ họa" },
  { icon: "◇", id: "shape", label: "Hình dạng" },
  { icon: "◐", id: "background", label: "Nền" },
  { icon: "📅", id: "widgets", label: "Tiện ích" },
  { icon: "♪", id: "effects", label: "Nhạc & Cuộn" },
  { icon: "☰", id: "pages", label: "Trang" },
];

const FIELD_LABELS: { id: "" | InvitationTextField; label: string; hint: string }[] = [
  { id: "", label: "Chữ tự do (không đồng bộ)", hint: "Chỉnh nội dung riêng cho khối chữ này" },
  { id: "headline", label: "Tiêu đề chính", hint: "Đồng bộ với tiêu đề lớn của thiệp" },
  { id: "name", label: "Tên nhân vật chính", hint: "Đồng bộ tên người được chúc mừng" },
  { id: "age", label: "Dòng tuổi / phụ đề", hint: "Đồng bộ số tuổi hoặc mốc kỷ niệm" },
  { id: "message", label: "Lời chúc / mời", hint: "Đồng bộ đoạn lời mời gửi khách" },
];

const CLICK_ACTION_META: Record<LayerClickActionId, { icon: string; desc: string }> = {
  none: { icon: "—", desc: "Không thực hiện thao tác khi khách chạm" },
  url: { icon: "↗", desc: "Mở trang web hoặc album ảnh bên ngoài" },
  "scroll-rsvp": { icon: "✉", desc: "Cuộn mượt xuống mục Phản hồi tham dự" },
  "scroll-map": { icon: "⌖", desc: "Cuộn mượt xuống Bản đồ chỉ đường" },
  confetti: { icon: "✦", desc: "Tung hiệu ứng pháo giấy chúc mừng" },
  "toggle-music": { icon: "♪", desc: "Bật hoặc tạm dừng nhạc nền đang phát" },
};

const WIDGET_CARD_ITEMS: {
  kind: "calendar" | "countdown" | "details" | "rsvp" | "map";
  label: string;
}[] = [
  { kind: "calendar", label: "Lịch ngày tiệc" },
  { kind: "countdown", label: "Đếm ngược" },
  { kind: "details", label: "Thông tin tiệc" },
  { kind: "rsvp", label: "Phản hồi" },
  { kind: "map", label: "Bản đồ Maps" },
];

const UNIQUE_WIDGET_KINDS = new Set<InvitationLayer["kind"]>([
  "calendar",
  "countdown",
  "details",
  "rsvp",
  "map",
  "particles",
]);

function WidgetTilePreview({
  kind,
}: {
  kind: "calendar" | "countdown" | "details" | "rsvp" | "map" | "particles";
}) {
  switch (kind) {
    case "calendar":
      return (
        <svg aria-hidden="true" className="h-11 w-12" fill="none" viewBox="0 0 48 44">
          <rect fill="#ffffff" height="34" rx="8" stroke="#c6dacd" strokeWidth="1.8" width="36" x="6" y="7" />
          <path d="M6 15a8 8 0 0 1 8-8h20a8 8 0 0 1 8 8v3H6v-3z" fill="#cf6f4d" />
          <path d="M16 4v6M32 4v6" stroke="#2f5543" strokeLinecap="round" strokeWidth="2.2" />
          <circle cx="15" cy="25" fill="#d5e5db" r="2" />
          <circle cx="24" cy="25" fill="#d5e5db" r="2" />
          <circle cx="33" cy="25" fill="#d5e5db" r="2" />
          <circle cx="15" cy="33" fill="#d5e5db" r="2" />
          <path d="M24 35c-3.2-2.2-4.8-4-4.8-5.8 0-1.4 1.1-2.5 2.5-2.5 1 0 1.8.5 2.3 1.4.5-.9 1.3-1.4 2.3-1.4 1.4 0 2.5 1.1 2.5 2.5 0 1.8-1.6 3.6-4.8 5.8z" fill="#e11d48" />
          <circle cx="33" cy="33" fill="#d5e5db" r="2" />
        </svg>
      );
    case "countdown":
      return (
        <svg aria-hidden="true" className="h-11 w-14" fill="none" viewBox="0 0 56 44">
          <rect fill="#ffffff" height="24" rx="6" stroke="#c6dacd" strokeWidth="1.6" width="14" x="4" y="10" />
          <rect fill="#2f5543" height="24" rx="6" width="14" x="21" y="10" />
          <rect fill="#ffffff" height="24" rx="6" stroke="#c6dacd" strokeWidth="1.6" width="14" x="38" y="10" />
          <text fill="#2f5543" fontFamily="sans-serif" fontSize="9" fontWeight="700" textAnchor="middle" x="11" y="25">
            12
          </text>
          <text fill="#ffffff" fontFamily="sans-serif" fontSize="9" fontWeight="700" textAnchor="middle" x="28" y="25">
            08
          </text>
          <text fill="#2f5543" fontFamily="sans-serif" fontSize="9" fontWeight="700" textAnchor="middle" x="45" y="25">
            45
          </text>
        </svg>
      );
    case "details":
      return (
        <svg aria-hidden="true" className="h-11 w-12" fill="none" viewBox="0 0 48 44">
          <rect fill="#ffffff" height="34" rx="8" stroke="#c6dacd" strokeWidth="1.8" width="36" x="6" y="5" />
          <rect fill="#cf6f4d" fillOpacity="0.2" height="5" rx="2.5" width="18" x="15" y="11" />
          <rect fill="#2f5543" height="3.5" rx="1.75" width="24" x="12" y="20" />
          <rect fill="#9fc0ac" height="2.5" rx="1.25" width="20" x="14" y="27" />
          <rect fill="#cf6f4d" height="5" rx="2.5" width="16" x="16" y="32" />
        </svg>
      );
    case "rsvp":
      return (
        <svg aria-hidden="true" className="h-11 w-12" fill="none" viewBox="0 0 48 44">
          <rect fill="#ffffff" height="30" rx="7" stroke="#c6dacd" strokeWidth="1.8" width="36" x="6" y="9" />
          <path d="M7 13l17 12 17-12" stroke="#2f5543" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
          <circle cx="24" cy="24" fill="#e16b8c" r="5" />
          <path d="M22 24l1.5 1.5L26.5 22" stroke="#ffffff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
        </svg>
      );
    case "map":
      return (
        <svg aria-hidden="true" className="h-11 w-12" fill="none" viewBox="0 0 48 44">
          <rect fill="#edf5ef" height="32" rx="8" stroke="#c6dacd" strokeWidth="1.8" width="36" x="6" y="7" />
          <path d="M8 30c8-8 14 2 22-6s6-12 10-14" stroke="#ffffff" strokeLinecap="round" strokeWidth="4" />
          <path d="M24 10c-4.5 0-8 3.5-8 8 0 5.5 8 14 8 14s8-8.5 8-14c0-4.5-3.5-8-8-8z" fill="#cf6f4d" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="24" cy="18" fill="#ffffff" r="2.8" />
        </svg>
      );
    case "particles":
      return (
        <svg aria-hidden="true" className="h-11 w-12" fill="none" viewBox="0 0 48 44">
          <path d="M24 8l2.2 6.8L33 17l-6.8 2.2L24 26l-2.2-6.8L15 17l6.8-2.2L24 8z" fill="#e16b8c" />
          <path d="M36 22l1.4 4.2 4.2 1.4-4.2 1.4L36 33l-1.4-4-4.2-1.4 4.2-1.4L36 22z" fill="#f59e0b" />
          <circle cx="14" cy="30" fill="#cf6f4d" r="2.5" />
          <circle cx="28" cy="36" fill="#729e86" r="2" />
          <circle cx="13" cy="12" fill="#fbbf24" r="1.8" />
        </svg>
      );
  }
}

function AccordionChevron({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={`size-3.5 shrink-0 text-sage-600 transition-transform duration-200 ${
        open ? "rotate-90 text-sage-900" : ""
      }`}
      fill="none"
      viewBox="0 0 16 16"
    >
      <path
        d="M6 3.5L10.5 8L6 12.5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.75"
      />
    </svg>
  );
}

function clamp(val: number, min: number, max: number) {
  return Math.min(max, Math.max(min, val));
}

function round1(val: number) {
  return Math.round(val * 10) / 10;
}

function round2(val: number) {
  return Math.round(val * 100) / 100;
}

function subscribeMobileStudio(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(max-width: 1279px)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getMobileStudioSnapshot() {
  if (typeof window === "undefined") return false;
  return window.innerWidth < 1280;
}

function getLayerDisplayLabel(kind: InvitationLayer["kind"]) {
  switch (kind) {
    case "text":
      return "Văn bản";
    case "image":
      return "Hình ảnh";
    case "sticker":
      return "Đồ họa / Sticker";
    case "shape":
      return "Hình dạng";
    case "calendar":
      return "Lịch ngày tiệc";
    case "countdown":
      return "Đồng hồ đếm ngược";
    case "details":
      return "Khối Thông tin tiệc";
    case "map":
      return "Bản đồ Google Maps";
    case "particles":
      return "Hiệu ứng hạt";
    default:
      return "Khối Phản hồi khách mời";
  }
}

export function StudioEditor({
  canvasScale = 100,
  content,
  layout,
  onContent,
  onLayout,
  onToggleSection,
  onTheme,
  onThemePatch,
  onUploadState,
  planTier = "free",
  sections,
  theme,
}: {
  canvasScale?: 85 | 100;
  content: InvitationDetails;
  layout: LayeredInvitation;
  onContent: (field: keyof InvitationDetails, value: string) => void;
  onLayout: (value: LayeredInvitation) => void;
  onToggleSection: (field: keyof InvitationSections) => void;
  onTheme: <K extends keyof InvitationTheme>(
    field: K,
    value: InvitationTheme[K],
  ) => void;
  onThemePatch?: (patch: Partial<InvitationTheme>) => void;
  onUploadState: (uploading: boolean) => void;
  planTier?: PlanTier;
  sections: InvitationSections;
  theme: InvitationTheme;
}) {
  const isMobileStudio = useSyncExternalStore(
    subscribeMobileStudio,
    getMobileStudioSnapshot,
    () => false,
  );
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [mobileSheetMode, setMobileSheetMode] = useState<"tool" | "settings">(
    "tool",
  );
  const mobileSheetBodyRef = useRef<HTMLDivElement>(null);

  const planLimits = getPlanLimits(planTier);
  const isFreeWidgetsLocked = !planLimits.canEditWidgets;
  const isEffectsLocked = !planLimits.canUseEffects;
  const isCustomMusicLocked = !planLimits.canUploadCustomMusic;
  const uploadedImageCount = countUploadedImagesInConfig({
    categorySlug: "tre-trung",
    content,
    layered: layout,
    sections,
    templateId: "",
    theme,
  });
  const [activeTool, setActiveTool] = useState<StudioTool>("sticker");
  const [stickerFilter, setStickerFilter] = useState<
    | "all"
    | "birthday"
    | "character"
    | "animal"
    | "decor"
    | "floral"
    | "badge"
    | "frame"
    | "banner"
    | "number"
  >("all");
  const [stickerSearch, setStickerSearch] = useState("");
  const [shapeFilter, setShapeFilter] = useState<
    "all" | "frame" | "shape" | "divider"
  >("all");
  const [bgScope, setBgScope] = useState<"all" | "block">("all");
  const [blockId, setBlockId] = useState<string>(
    layout.blocks[0]?.id ?? "cover",
  );
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);
  const [transient, setTransient] = useState<
    { blockId: string; layer: InvitationLayer } | undefined
  >(undefined);
  const [snapGuides, setSnapGuides] = useState<{
    xCenter: boolean;
    yCenter: boolean;
  }>({ xCenter: false, yCenter: false });
  const [uploading, setUploading] = useState(false);
  const [imageError, setImageError] = useState("");
  const [uploadedLibrary, setUploadedLibrary] = useState<string[]>([]);
  const [openInspectorCard, setOpenInspectorCard] = useState<
    "border" | "shadow" | "enter" | "motion" | "action" | null
  >("enter");
  const [fieldMenuOpen, setFieldMenuOpen] = useState(false);
  const [studioNotice, setStudioNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);
  const [musicFilter, setMusicFilter] = useState<
    "all" | Exclude<MusicCategory, "system">
  >("all");
  const [musicSearch, setMusicSearch] = useState("");
  const [musicError, setMusicError] = useState("");
  const [previewMusicPlaying, setPreviewMusicPlaying] = useState(false);
  const [previewAutoScrolling, setPreviewAutoScrolling] = useState(false);
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const studioAudioRef = useRef<HTMLAudioElement>(null);
  const studioAutoScrollFrameRef = useRef<number | null>(null);
  const cleanupStudioScrollRef = useRef<(() => void) | null>(null);
  const [enterModalOpen, setEnterModalOpen] = useState(false);
  const [enterSearch, setEnterSearch] = useState("");
  const [enterCategory, setEnterCategory] = useState<"all" | LayerEnterCategory>(
    "all",
  );
  const [hoveredEnterId, setHoveredEnterId] = useState<string | null>(null);
  const [replaySignal, setReplaySignal] = useState<{
    layerId: string;
    tick: number;
  } | null>(null);
  const [transientPageHeight, setTransientPageHeight] = useState<{
    blockId: string;
    heightRatio: number;
  } | null>(null);
  const heightResizeSessionRef = useRef<{
    blockId: string;
    stageWidth: number;
    startRatio: number;
    startY: number;
  } | null>(null);

  const scrollViewportRef = useRef<HTMLDivElement>(null);
  const blockContainerRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const blockStageRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const isProgrammaticScrollRef = useRef(false);
  const programmaticScrollTimerRef = useRef<number | null>(null);
  const sessionRef = useRef<PointerSession | null>(null);
  const inlineInputRef = useRef<HTMLTextAreaElement>(null);

  const studioMusicSrc = resolveInvitationMusicSrc(theme);
  const studioHasMusic = Boolean(studioMusicSrc);
  const studioShowMusicButton =
    studioHasMusic && theme.showMusicButton !== false;
  const studioShowAutoScroll = theme.showAutoScroll !== false;
  const studioAutoScrollSpeed = theme.autoScrollSpeed ?? "normal";
  const studioAutoScrollPx =
    AUTO_SCROLL_SPEED_OPTIONS.find((opt) => opt.id === studioAutoScrollSpeed)
      ?.pxPerSec ?? 88;

  useEffect(() => {
    const audioEl = studioAudioRef.current;
    if (!audioEl || !studioMusicSrc) {
      return;
    }
    if (previewMusicPlaying) {
      audioEl.muted = false;
      audioEl
        .play()
        .catch(() => setPreviewMusicPlaying(false));
    }
  }, [previewMusicPlaying, studioMusicSrc]);

  useEffect(() => {
    const audioEl = studioAudioRef.current;
    return () => {
      if (studioAutoScrollFrameRef.current !== null) {
        window.cancelAnimationFrame(studioAutoScrollFrameRef.current);
        studioAutoScrollFrameRef.current = null;
      }
      if (cleanupStudioScrollRef.current) {
        cleanupStudioScrollRef.current();
        cleanupStudioScrollRef.current = null;
      }
      if (audioEl) {
        audioEl.pause();
      }
    };
  }, []);

  function stopStudioAutoScroll(updateState = true) {
    if (studioAutoScrollFrameRef.current !== null) {
      window.cancelAnimationFrame(studioAutoScrollFrameRef.current);
      studioAutoScrollFrameRef.current = null;
    }
    if (cleanupStudioScrollRef.current) {
      cleanupStudioScrollRef.current();
      cleanupStudioScrollRef.current = null;
    }
    if (scrollViewportRef.current) {
      scrollViewportRef.current.style.scrollBehavior = "";
    }
    if (updateState) {
      setPreviewAutoScrolling(false);
    }
  }

  function toggleStudioAutoScroll() {
    if (previewAutoScrolling) {
      stopStudioAutoScroll();
      return;
    }

    const viewport = scrollViewportRef.current;
    if (!viewport) return;
    const maxScroll = Math.max(
      0,
      viewport.scrollHeight - viewport.clientHeight,
    );
    if (maxScroll <= 8) return;

    stopStudioAutoScroll(false);
    viewport.style.scrollBehavior = "auto";

    const startScroll = viewport.scrollTop;
    const distance = Math.max(0, maxScroll - startScroll);
    if (distance <= 4) {
      viewport.style.scrollBehavior = "";
      return;
    }

    const handleUserInterrupt = (event: Event) => {
      const target = event.target as Element | null;
      if (
        (event.type === "pointerdown" || event.type === "touchstart") &&
        target?.closest("[data-preview-control]")
      ) {
        return;
      }
      stopStudioAutoScroll();
    };

    window.addEventListener("wheel", handleUserInterrupt, { passive: true });
    window.addEventListener("touchstart", handleUserInterrupt, {
      passive: true,
    });
    window.addEventListener("pointerdown", handleUserInterrupt, {
      passive: true,
    });
    cleanupStudioScrollRef.current = () => {
      window.removeEventListener("wheel", handleUserInterrupt);
      window.removeEventListener("touchstart", handleUserInterrupt);
      window.removeEventListener("pointerdown", handleUserInterrupt);
    };

    setPreviewAutoScrolling(true);
    const durationMs = Math.max(350, (distance / studioAutoScrollPx) * 1000);
    let startTime: number | null = null;

    const step = (time: number) => {
      startTime ??= time;
      const elapsed = time - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      viewport.scrollTop = startScroll + distance * progress;
      if (progress < 1) {
        studioAutoScrollFrameRef.current = window.requestAnimationFrame(step);
      } else {
        stopStudioAutoScroll();
      }
    };

    studioAutoScrollFrameRef.current = window.requestAnimationFrame(step);
  }

  function toggleStudioMusicPreview() {
    const audio = studioAudioRef.current;
    if (!audio || !studioHasMusic || !studioMusicSrc) return;
    if (previewMusicPlaying) {
      audio.pause();
      setPreviewMusicPlaying(false);
    } else {
      audio.muted = false;
      if (audio.src !== new URL(studioMusicSrc, window.location.href).href) {
        audio.src = studioMusicSrc;
      }
      audio
        .play()
        .then(() => setPreviewMusicPlaying(true))
        .catch(() => setPreviewMusicPlaying(false));
    }
  }

  function applyThemePatch(patch: Partial<InvitationTheme>) {
    if (onThemePatch) {
      onThemePatch(patch);
      return;
    }
    (Object.keys(patch) as (keyof InvitationTheme)[]).forEach((key) => {
      onTheme(key, patch[key]);
    });
  }

  function selectMusicTrack(
    nextId: MusicId,
    nextSrc: string | null,
    forceTogglePlay = false,
  ) {
    const audio = studioAudioRef.current;
    const activeId = theme.musicId ?? "happy-birthday";
    const isSame = activeId === nextId;

    if (!isSame) {
      onTheme("musicId", nextId);
    }

    if (nextId === "none" || !nextSrc || !audio) {
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
      setPreviewMusicPlaying(false);
      return;
    }

    if (forceTogglePlay && isSame && previewMusicPlaying) {
      audio.pause();
      setPreviewMusicPlaying(false);
      return;
    }

    if (forceTogglePlay || previewMusicPlaying) {
      audio.muted = false;
      const resolved = new URL(nextSrc, window.location.href).href;
      if (audio.src !== resolved) {
        audio.src = resolved;
        audio.currentTime = 0;
      }
      audio
        .play()
        .then(() => setPreviewMusicPlaying(true))
        .catch(() => setPreviewMusicPlaying(false));
    }
  }

  function handleMusicFileUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setMusicError("");
    if (isCustomMusicLocked) {
      setMusicError("Tải nhạc MP3 riêng chỉ mở khóa ở gói Pro (99.000 ₫).");
      return;
    }

    const validType =
      file.type.startsWith("audio/") ||
      /\.(mp3|wav|ogg|m4a|aac)$/i.test(file.name);
    if (!validType) {
      setMusicError("Vui lòng chọn file âm thanh (.mp3, .wav, .ogg, .m4a).");
      return;
    }

    const maxBytes = 4 * 1024 * 1024;
    if (file.size > maxBytes) {
      setMusicError("File nhạc tối đa 4MB để đảm bảo khách mở thiệp nhanh.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!dataUrl.startsWith("data:audio/")) {
        setMusicError("Không thể đọc định dạng file âm thanh này.");
        return;
      }
      applyThemePatch({
        musicCustomDataUrl: dataUrl,
        musicCustomName: file.name,
        musicId: "custom",
      });
      const audio = studioAudioRef.current;
      if (audio) {
        audio.muted = false;
        audio.src = dataUrl;
        audio.currentTime = 0;
        audio
          .play()
          .then(() => setPreviewMusicPlaying(true))
          .catch(() => setPreviewMusicPlaying(false));
      }
    };
    reader.onerror = () => {
      setMusicError("Không thể đọc file nhạc từ thiết bị.");
    };
    reader.readAsDataURL(file);
  }

  const safeBlockIndex = Math.max(
    0,
    layout.blocks.findIndex((b) => b.id === blockId),
  );
  const currentBlock = layout.blocks[safeBlockIndex];
  const canvasBlock =
    currentBlock && isCanvasBlock(currentBlock) ? currentBlock : null;

  const displayBlock: InvitationCanvasBlock | null =
    canvasBlock && transient && transient.blockId === canvasBlock.id
      ? {
          ...canvasBlock,
          layers: canvasBlock.layers.map((item) =>
            item.id === transient.layer.id ? transient.layer : item,
          ),
        }
      : canvasBlock;

  const selectedLayer =
    displayBlock?.layers.find((item) => item.id === selectedId) ?? undefined;

  useEffect(() => {
    return () => {
      if (programmaticScrollTimerRef.current) {
        window.clearTimeout(programmaticScrollTimerRef.current);
      }
    };
  }, []);

  function scrollToBlock(targetId: string, clearSelected = true) {
    setBlockId(targetId);
    if (clearSelected) {
      setSelectedId(undefined);
    }

    const viewport = scrollViewportRef.current;
    const targetEl = blockContainerRefs.current[targetId];
    if (!viewport || !targetEl) return;

    isProgrammaticScrollRef.current = true;
    if (programmaticScrollTimerRef.current) {
      window.clearTimeout(programmaticScrollTimerRef.current);
    }

    const viewportRect = viewport.getBoundingClientRect();
    const targetRect = targetEl.getBoundingClientRect();
    const targetTop = Math.max(
      0,
      targetRect.top - viewportRect.top + viewport.scrollTop - 10,
    );

    viewport.scrollTo({
      behavior: "smooth",
      top: targetTop,
    });

    programmaticScrollTimerRef.current = window.setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, 650);
  }

  function handleStageScroll() {
    if (isProgrammaticScrollRef.current || sessionRef.current) return;
    const viewport = scrollViewportRef.current;
    if (!viewport) return;

    const viewportRect = viewport.getBoundingClientRect();
    const anchorOffset = viewport.scrollTop + viewport.clientHeight * 0.3;

    let closestId = layout.blocks[0]?.id;
    let bestDistance = Number.POSITIVE_INFINITY;

    for (const block of layout.blocks) {
      const el = blockContainerRefs.current[block.id];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      const top = rect.top - viewportRect.top + viewport.scrollTop;
      const bottom = top + rect.height;

      if (anchorOffset >= top && anchorOffset <= bottom) {
        closestId = block.id;
        break;
      }

      const center = top + rect.height / 2;
      const distance = Math.abs(center - anchorOffset);
      if (distance < bestDistance) {
        bestDistance = distance;
        closestId = block.id;
      }
    }

    if (closestId && closestId !== blockId) {
      setBlockId(closestId);
    }
  }

  function toggleInspectorCard(
    card: "border" | "shadow" | "enter" | "motion" | "action",
    buttonEl: HTMLButtonElement,
  ) {
    const next = openInspectorCard === card ? null : card;
    setOpenInspectorCard(next);
    if (next) {
      const cardEl = buttonEl.parentElement;
      window.requestAnimationFrame(() => {
        cardEl?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    }
  }

  function commit(next: LayeredInvitation) {
    onLayout(next);
  }

  function applyBackgroundColor(value: string) {
    if (bgScope === "all") {
      commit({
        ...layout,
        blocks: layout.blocks.map((block) => ({
          ...block,
          background: value,
        })),
      });
      return;
    }

    if (!currentBlock) return;
    updateBlock(currentBlock.id, (block) => ({
      ...block,
      background: value,
    }));
  }

  function applyBackgroundImage(image?: InvitationGalleryImage) {
    if (bgScope === "all") {
      commit({
        ...layout,
        blocks: layout.blocks.map((block) =>
          isCanvasBlock(block) ? { ...block, backgroundImage: image } : block,
        ),
      });
      return;
    }

    const target = ensureCanvasTarget();
    if (!target) return;
    updateBlock(target.id, (block) =>
      isCanvasBlock(block) ? { ...block, backgroundImage: image } : block,
    );
  }

  function updateBlock(
    targetId: string,
    updater: (block: InvitationBlock) => InvitationBlock,
  ) {
    commit({
      ...layout,
      blocks: layout.blocks.map((item) =>
        item.id === targetId ? updater(item) : item,
      ),
    });
  }

  function getCanvasBlockById(targetBlockId?: string): InvitationCanvasBlock | null {
    const resolvedId = targetBlockId ?? canvasBlock?.id;
    if (!resolvedId) return null;
    const found = layout.blocks.find((item) => item.id === resolvedId);
    return found && isCanvasBlock(found) ? found : null;
  }

  function setCanvasLayers(layers: InvitationLayer[], targetBlockId?: string) {
    const target = getCanvasBlockById(targetBlockId);
    if (!target) return;
    updateBlock(target.id, (block) =>
      isCanvasBlock(block) ? { ...block, layers } : block,
    );
  }

  function updateLayer(nextLayer: InvitationLayer, targetBlockId?: string) {
    if (isFreeWidgetsLocked && isWidgetLayerKind(nextLayer.kind)) {
      showStudioNotice("Gói Free giữ nguyên tiện ích của mẫu. Nâng cấp Basic hoặc Pro để chỉnh sửa.");
      return;
    }
    const target = getCanvasBlockById(targetBlockId);
    if (!target) return;
    setCanvasLayers(
      target.layers.map((item) =>
        item.id === nextLayer.id ? nextLayer : item,
      ),
      target.id,
    );
  }

  function ensureCanvasTarget(): InvitationCanvasBlock | null {
    if (canvasBlock) return canvasBlock;
    const firstCanvas = layout.blocks.find((item) => isCanvasBlock(item));
    if (firstCanvas && isCanvasBlock(firstCanvas)) {
      window.requestAnimationFrame(() => scrollToBlock(firstCanvas.id, false));
      return firstCanvas;
    }
    return null;
  }

  function showStudioNotice(message: string) {
    setStudioNotice(message);
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setStudioNotice(null);
      noticeTimerRef.current = null;
    }, 3200);
  }

  function findExistingWidget(kind: InvitationLayer["kind"]) {
    for (const blk of layout.blocks) {
      if (!isCanvasBlock(blk)) continue;
      const match = blk.layers.find((item) => item.kind === kind);
      if (match) return { blockId: blk.id, layer: match };
    }
    return null;
  }

  function insertLayer(layer: InvitationLayer) {
    if (UNIQUE_WIDGET_KINDS.has(layer.kind)) {
      const existing = findExistingWidget(layer.kind);
      if (existing) {
        setBlockId(existing.blockId);
        setSelectedId(existing.layer.id);
        showStudioNotice("Thiệp đã có tiện ích này rồi");
        return;
      }
    }
    const targetBlock = ensureCanvasTarget();
    if (!targetBlock) return;
    const nextLayers = [...targetBlock.layers, layer];
    updateBlock(targetBlock.id, (block) =>
      isCanvasBlock(block) ? { ...block, layers: nextLayers } : block,
    );
    setBlockId(targetBlock.id);
    setSelectedId(layer.id);
    setMobileSheetOpen(true);
  }

  function duplicateLayer(id: string, targetBlockId?: string) {
    const target = getCanvasBlockById(targetBlockId);
    if (!target) return;
    const source = target.layers.find((item) => item.id === id);
    if (!source) return;
    if (UNIQUE_WIDGET_KINDS.has(source.kind)) {
      showStudioNotice("Thiệp đã có tiện ích này rồi");
      return;
    }
    const copy: InvitationLayer =
      source.kind === "text"
        ? {
            ...source,
            field: undefined,
            id: crypto.randomUUID(),
            text: source.field ? content[source.field] || source.text : source.text,
            x: round1(clamp(source.x + 4, 0, 90)),
            y: round1(clamp(source.y + 4, 0, 90)),
          }
        : {
            ...source,
            id: crypto.randomUUID(),
            x: round1(clamp(source.x + 4, 0, 90)),
            y: round1(clamp(source.y + 4, 0, 90)),
          };
    setCanvasLayers([...target.layers, copy], target.id);
    setBlockId(target.id);
    setSelectedId(copy.id);
  }

  function handleAddWidget(
    kind: "calendar" | "countdown" | "details" | "rsvp" | "map" | "particles",
  ) {
    if (kind === "particles" && isEffectsLocked) {
      showStudioNotice("Hiệu ứng hạt chỉ mở khóa từ gói Basic (49k) hoặc Pro (99k).");
      return;
    }
    if (kind !== "particles" && isFreeWidgetsLocked) {
      showStudioNotice("Gói Free giữ nguyên tiện ích mặc định của mẫu. Nâng cấp Basic hoặc Pro để chỉnh sửa.");
      return;
    }
    if (kind === "calendar") {
      const box = getViewportPlacement(68, 0.94);
      insertLayer({
        accentColor: "#cf6f4d",
        id: crypto.randomUUID(),
        kind: "calendar",
        marker: "heart",
        markerScale: 100,
        style: "framed",
        textColor: "#162620",
        width: 68,
        ...box,
      });
      return;
    }

    if (kind === "countdown") {
      const box = getViewportPlacement(78, 0.28);
      insertLayer({
        accentColor: "#2f5543",
        bgColor: "#ffffff",
        id: crypto.randomUUID(),
        kind: "countdown",
        style: "default",
        textColor: "#162620",
        width: 76,
        ...box,
      });
      return;
    }

    if (kind === "details") {
      const box = getViewportPlacement(88, 0.72);
      insertLayer({
        accentColor: "#2f5543",
        bgColor: "rgba(255, 255, 255, 0.92)",
        id: crypto.randomUUID(),
        kind: "details",
        style: "default",
        textColor: "#162620",
        width: 88,
        ...box,
      });
      return;
    }

    if (kind === "rsvp") {
      const box = getViewportPlacement(88, 0.9);
      insertLayer({
        accentColor: "#2f5543",
        bgColor: "#ffffff",
        id: crypto.randomUUID(),
        kind: "rsvp",
        style: "default",
        textColor: "#162620",
        width: 88,
        ...box,
      });
      return;
    }

    if (kind === "map") {
      const box = getViewportPlacement(88, 0.72);
      insertLayer({
        accentColor: "#2f5543",
        bgColor: "rgba(255, 255, 255, 0.92)",
        id: crypto.randomUUID(),
        kind: "map",
        style: "default",
        textColor: "#162620",
        width: 88,
        ...box,
      });
      return;
    }

    const box = getViewportPlacement(84, 0.45);
    insertLayer({
      color: "#eab308",
      density: "medium",
      id: crypto.randomUUID(),
      kind: "particles",
      multicolor: true,
      particleSize: "md",
      preset: "sparkles",
      speed: "normal",
      width: 84,
      ...box,
    });
  }

  function deleteLayer(id: string, targetBlockId?: string) {
    const target = getCanvasBlockById(targetBlockId);
    if (!target) return;
    const found = target.layers.find((item) => item.id === id);
    if (found && isFreeWidgetsLocked && isWidgetLayerKind(found.kind)) {
      showStudioNotice("Gói Free giữ nguyên tiện ích mặc định của mẫu, không thể xóa.");
      return;
    }
    setCanvasLayers(
      target.layers.filter((item) => item.id !== id),
      target.id,
    );
    if (selectedId === id) {
      setSelectedId(undefined);
    }
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (!selectedId || !canvasBlock) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === "Delete" || event.key === "Backspace") {
        event.preventDefault();
        deleteLayer(selectedId);
      } else if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "d"
      ) {
        event.preventDefault();
        duplicateLayer(selectedId);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  function moveLayerOrder(id: string, delta: 1 | -1, targetBlockId?: string) {
    const target = getCanvasBlockById(targetBlockId);
    if (!target) return;
    const layers = [...target.layers];
    const idx = layers.findIndex((item) => item.id === id);
    const nextIndex = idx + delta;
    if (idx < 0 || nextIndex < 0 || nextIndex >= layers.length) return;
    if (isFreeWidgetsLocked && isWidgetLayerKind(layers[idx].kind)) {
      showStudioNotice("Gói Free giữ nguyên tiện ích mặc định của mẫu.");
      return;
    }
    [layers[idx], layers[nextIndex]] = [layers[nextIndex], layers[idx]];
    setCanvasLayers(layers, target.id);
  }

  function setLayerOrder(
    id: string,
    destinationIndex: number,
    targetBlockId?: string,
  ) {
    const target = getCanvasBlockById(targetBlockId);
    if (!target) return;
    const layers = [...target.layers];
    const idx = layers.findIndex((item) => item.id === id);
    const clampedIndex = Math.max(
      0,
      Math.min(layers.length - 1, destinationIndex),
    );
    if (idx < 0 || idx === clampedIndex) return;
    if (isFreeWidgetsLocked && isWidgetLayerKind(layers[idx].kind)) {
      showStudioNotice("Gói Free giữ nguyên tiện ích mặc định của mẫu.");
      return;
    }
    const [moved] = layers.splice(idx, 1);
    layers.splice(clampedIndex, 0, moved);
    setCanvasLayers(layers, target.id);
  }

  function toggleLayerLock(id: string, targetBlockId?: string) {
    const target = getCanvasBlockById(targetBlockId);
    if (!target) return;
    const found = target.layers.find((item) => item.id === id);
    if (found && isFreeWidgetsLocked && isWidgetLayerKind(found.kind)) {
      showStudioNotice("Gói Free giữ nguyên tiện ích mặc định của mẫu.");
      return;
    }
    setCanvasLayers(
      target.layers.map((item) =>
        item.id === id ? { ...item, locked: !item.locked } : item,
      ),
      target.id,
    );
  }

  function moveBlockOrder(delta: 1 | -1) {
    const target = safeBlockIndex + delta;
    if (target < 0 || target >= layout.blocks.length) return;
    const blocks = [...layout.blocks];
    [blocks[safeBlockIndex], blocks[target]] = [
      blocks[target],
      blocks[safeBlockIndex],
    ];
    commit({ ...layout, blocks });
  }

  function getViewportPlacement(desiredWidth: number, visualAspect: number) {
    const target = canvasBlock ?? ensureCanvasTarget();
    const ratio = target ? getBlockHeightRatio(target) : 1.25;
    const height = round1(clamp((desiredWidth * visualAspect) / ratio, 1.5, 92));
    const x = round1(50 - desiredWidth / 2);

    const viewport = scrollViewportRef.current;
    const stageEl = target ? blockStageRefs.current[target.id] : null;
    if (viewport && stageEl) {
      const stageRect = stageEl.getBoundingClientRect();
      const vpRect = viewport.getBoundingClientRect();
      if (stageRect.height > 0) {
        const vpMidClientY = vpRect.top + vpRect.height * 0.45;
        const centerPct = ((vpMidClientY - stageRect.top) / stageRect.height) * 100;
        const y = round1(clamp(centerPct - height / 2, 2, Math.max(2, 96 - height)));
        return { height, x, y };
      }
    }

    return { height, x, y: round1(clamp(12, 2, Math.max(2, 96 - height))) };
  }

  function computeResizedBlock(
    block: InvitationCanvasBlock,
    nextRatio: number,
    nextAspect?: BlockAspectRatioId,
  ): InvitationCanvasBlock {
    const oldRatio = getBlockHeightRatio(block);
    const safeNext = Math.max(1, Number(nextRatio.toFixed(2)));
    const scale = oldRatio / safeNext;
    return {
      ...block,
      aspectRatio: nextAspect ?? block.aspectRatio,
      heightRatio: safeNext,
      layers: block.layers.map((layer) => ({
        ...layer,
        height: round2(clamp(layer.height * scale, 0.15, 100)),
        y: round2(clamp(layer.y * scale, -25, 98)),
      })),
    };
  }

  function resizePageAspect(
    targetBlock: InvitationCanvasBlock,
    nextAspect: BlockAspectRatioId,
    nextRatio: number,
  ) {
    updateBlock(targetBlock.id, (block) =>
      isCanvasBlock(block)
        ? computeResizedBlock(block, nextRatio, nextAspect)
        : block,
    );
  }

  function startHeightResize(
    event: ReactPointerEvent<HTMLDivElement>,
    targetBlock: InvitationCanvasBlock,
  ) {
    const stageEl = blockStageRefs.current[targetBlock.id];
    if (!event.isPrimary || event.button !== 0 || !stageEl) return;
    const rect = stageEl.getBoundingClientRect();
    if (!rect.width) return;

    setBlockId(targetBlock.id);
    setSelectedId(undefined);
    heightResizeSessionRef.current = {
      blockId: targetBlock.id,
      stageWidth: rect.width,
      startRatio: getBlockHeightRatio(targetBlock),
      startY: event.clientY,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveHeightResize(event: ReactPointerEvent<HTMLDivElement>) {
    const session = heightResizeSessionRef.current;
    if (!event.isPrimary || !session) return;
    const deltaRatio =
      (event.clientY - session.startY) / Math.max(1, session.stageWidth);
    const nextRatio = Math.max(
      1,
      Number((session.startRatio + deltaRatio).toFixed(2)),
    );
    setTransientPageHeight({ blockId: session.blockId, heightRatio: nextRatio });
  }

  function cancelHeightResize() {
    heightResizeSessionRef.current = null;
    setTransientPageHeight(null);
  }

  function finishHeightResize(event: ReactPointerEvent<HTMLDivElement>) {
    const session = heightResizeSessionRef.current;
    if (!event.isPrimary || !session) return;
    const deltaRatio =
      (event.clientY - session.startY) / Math.max(1, session.stageWidth);
    const nextRatio = Math.max(
      1,
      Number((session.startRatio + deltaRatio).toFixed(2)),
    );
    heightResizeSessionRef.current = null;
    setTransientPageHeight(null);

    if (Math.abs(nextRatio - session.startRatio) >= 0.02) {
      updateBlock(session.blockId, (block) =>
        isCanvasBlock(block) ? computeResizedBlock(block, nextRatio) : block,
      );
    }
  }

  function addCanvasPage() {
    const id = `page-${crypto.randomUUID().slice(0, 8)}`;
    const newBlock: InvitationCanvasBlock = {
      aspectRatio: "4/5",
      background: layout.blocks[0]?.background || "#faf8f4",
      heightRatio: 1.25,
      id,
      label: `Trang ${layout.blocks.filter(isCanvasBlock).length + 1}`,
      layers: [],
      type: "canvas",
    };
    const blocks = [...layout.blocks, newBlock];
    commit({ ...layout, blocks });
    setBlockId(id);
    setSelectedId(undefined);
    window.requestAnimationFrame(() => scrollToBlock(id));
  }

  function deleteBlockPage(id: string) {
    if (layout.blocks.length <= 1) return;
    const blocks = layout.blocks.filter((b) => b.id !== id);
    commit({ ...layout, blocks });
    setBlockId(blocks[0].id);
    setSelectedId(undefined);
  }

  function addTextPreset(preset: "headline" | "name" | "message" | "custom") {
    if (preset === "headline") {
      const box = getViewportPlacement(78, 0.16);
      insertLayer({
        align: "center",
        bold: true,
        color: "#2f5543",
        font: "playful",
        id: crypto.randomUUID(),
        kind: "text",
        size: 6,
        text: "Chúc mừng sinh nhật!",
        width: 78,
        ...box,
      });
      return;
    }
    if (preset === "name") {
      const box = getViewportPlacement(80, 0.18);
      insertLayer({
        align: "center",
        bold: true,
        color: "#162620",
        font: "elegant",
        id: crypto.randomUUID(),
        kind: "text",
        size: 7.8,
        text: "Tên nhân vật chính",
        width: 80,
        ...box,
      });
      return;
    }
    if (preset === "message") {
      const box = getViewportPlacement(82, 0.24);
      insertLayer({
        align: "center",
        bold: false,
        color: "#1f2d27",
        font: "modern",
        id: crypto.randomUUID(),
        kind: "text",
        size: 3.6,
        text: "Thân mời bạn đến chung vui!",
        width: 82,
        ...box,
      });
      return;
    }

    const box = getViewportPlacement(70, 0.18);
    insertLayer({
      align: "center",
      bold: true,
      color: "#162620",
      font: "modern",
      id: crypto.randomUUID(),
      kind: "text",
      size: 5,
      text: "Nhấp đúp để sửa chữ",
      width: 70,
      ...box,
    });
  }

  async function handleFileUpload(
    event: ChangeEvent<HTMLInputElement>,
    mode: "insert" | "replace" | "bg",
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || uploading) return;

    const replacingExistingUploaded =
      (mode === "bg" && Boolean(canvasBlock?.backgroundImage?.src?.startsWith("data:image/") || canvasBlock?.backgroundImage?.storagePath)) ||
      (mode === "replace" && selectedLayer?.kind === "image" && Boolean(selectedLayer.image.src.startsWith("data:image/") || selectedLayer.image.storagePath));

    if (
      !replacingExistingUploaded &&
      uploadedImageCount >= planLimits.maxImagesPerInvitation
    ) {
      setImageError(
        `Gói ${planLimits.name} cho phép tối đa ${planLimits.maxImagesPerInvitation} ảnh tải lên trên mỗi thiệp. Hãy xóa bớt ảnh hoặc nâng cấp gói.`,
      );
      return;
    }

    setUploading(true);
    onUploadState(true);
    setImageError("");

    try {
      const result = await compressImageFile(file);
      setUploadedLibrary((prev) =>
        [result.dataUrl, ...prev.filter((src) => src !== result.dataUrl)].slice(0, 10),
      );

      if (mode === "bg") {
        applyBackgroundImage({ src: result.dataUrl });
      } else if (mode === "replace" && selectedLayer?.kind === "image") {
        updateLayer({ ...selectedLayer, image: { src: result.dataUrl } });
      } else {
        const box = getViewportPlacement(48, 1);
        insertLayer({
          frameColor: "#ffffff",
          id: crypto.randomUUID(),
          image: { src: result.dataUrl },
          kind: "image",
          radius: "rounded",
          width: 48,
          ...box,
        });
      }
    } catch (err) {
      setImageError(
        err instanceof Error ? err.message : "Không thể tải ảnh lên.",
      );
    } finally {
      setUploading(false);
      onUploadState(false);
    }
  }

  function handleQuickPhotoPick(src: string) {
    if (selectedLayer?.kind === "image") {
      updateLayer({ ...selectedLayer, image: { src } });
      return;
    }
    const box = getViewportPlacement(48, 1);
    insertLayer({
      frameColor: "#ffffff",
      id: crypto.randomUUID(),
      image: { src },
      kind: "image",
      radius: "rounded",
      width: 48,
      ...box,
    });
  }

  function startDragSession(
    event: ReactPointerEvent<HTMLElement>,
    layer: InvitationLayer,
    targetBlockId: string,
  ) {
    if (layer.locked) return;
    if (isFreeWidgetsLocked && isWidgetLayerKind(layer.kind)) {
      showStudioNotice("Gói Free giữ nguyên vị trí tiện ích mặc định của mẫu.");
      return;
    }
    const stageEl = blockStageRefs.current[targetBlockId];
    if (!event.isPrimary || event.button !== 0 || !stageEl) return;
    const rect = stageEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    setBlockId(targetBlockId);
    sessionRef.current = {
      blockId: targetBlockId,
      layer,
      mode: "drag",
      stageHeight: rect.height,
      stageWidth: rect.width,
      startX: event.clientX,
      startY: event.clientY,
    };
    stageEl.setPointerCapture(event.pointerId);
  }

  function startResizeSession(
    event: ReactPointerEvent<HTMLElement>,
    layer: InvitationLayer,
    corner: ResizeCorner,
    targetBlockId: string,
  ) {
    if (layer.locked) return;
    if (isFreeWidgetsLocked && isWidgetLayerKind(layer.kind)) {
      showStudioNotice("Gói Free giữ nguyên kích thước tiện ích mặc định của mẫu.");
      return;
    }
    const stageEl = blockStageRefs.current[targetBlockId];
    if (!event.isPrimary || event.button !== 0 || !stageEl) return;
    const rect = stageEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    setBlockId(targetBlockId);
    sessionRef.current = {
      blockId: targetBlockId,
      corner,
      layer,
      mode: "resize",
      stageHeight: rect.height,
      stageWidth: rect.width,
      startX: event.clientX,
      startY: event.clientY,
    };
    stageEl.setPointerCapture(event.pointerId);
  }

  function startRotateSession(
    event: ReactPointerEvent<HTMLElement>,
    layer: InvitationLayer,
    targetBlockId: string,
  ) {
    if (layer.locked) return;
    if (isFreeWidgetsLocked && isWidgetLayerKind(layer.kind)) {
      showStudioNotice("Gói Free giữ nguyên tiện ích mặc định của mẫu.");
      return;
    }
    const stageEl = blockStageRefs.current[targetBlockId];
    if (!event.isPrimary || event.button !== 0 || !stageEl) return;
    const rect = stageEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    setBlockId(targetBlockId);
    const centerX = rect.left + ((layer.x + layer.width / 2) / 100) * rect.width;
    const centerY = rect.top + ((layer.y + layer.height / 2) / 100) * rect.height;

    sessionRef.current = {
      blockId: targetBlockId,
      centerX,
      centerY,
      layer,
      mode: "rotate",
    };
    stageEl.setPointerCapture(event.pointerId);
  }

  function computePointerUpdate(event: ReactPointerEvent<HTMLElement>): {
    layer: InvitationLayer;
    xCenter: boolean;
    yCenter: boolean;
  } | null {
    const active = sessionRef.current;
    if (!active) return null;

    if (active.mode === "drag") {
      const dx = ((event.clientX - active.startX) / active.stageWidth) * 100;
      const dy = ((event.clientY - active.startY) / active.stageHeight) * 100;
      let nextX = clamp(active.layer.x + dx, -30, 95);
      let nextY = clamp(active.layer.y + dy, -500, 500);

      const centerX = nextX + active.layer.width / 2;
      const centerY = nextY + active.layer.height / 2;
      let xCenter = false;
      let yCenter = false;

      if (Math.abs(centerX - 50) <= 1.6) {
        nextX = 50 - active.layer.width / 2;
        xCenter = true;
      }
      if (Math.abs(centerY - 50) <= 1.6) {
        nextY = 50 - active.layer.height / 2;
        yCenter = true;
      }

      return {
        layer: { ...active.layer, x: round1(nextX), y: round1(nextY) },
        xCenter,
        yCenter,
      };
    }

    if (active.mode === "resize") {
      const dx = ((event.clientX - active.startX) / active.stageWidth) * 100;
      const dy = ((event.clientY - active.startY) / active.stageHeight) * 100;
      let { height, width, x, y } = active.layer;

      if (active.corner.includes("e")) {
        width = clamp(active.layer.width + dx, 6, 130);
      }
      if (active.corner.includes("s")) {
        height = clamp(active.layer.height + dy, 0.3, 130);
      }
      if (active.corner.includes("w")) {
        const nextWidth = clamp(active.layer.width - dx, 6, 130);
        x = active.layer.x + (active.layer.width - nextWidth);
        width = nextWidth;
      }
      if (active.corner.includes("n")) {
        const nextHeight = clamp(active.layer.height - dy, 0.3, 130);
        y = active.layer.y + (active.layer.height - nextHeight);
        height = nextHeight;
      }

      return {
        layer: {
          ...active.layer,
          height: round1(height),
          width: round1(width),
          x: round1(x),
          y: round1(y),
        },
        xCenter: false,
        yCenter: false,
      };
    }

    const angleRad = Math.atan2(
      event.clientY - active.centerY,
      event.clientX - active.centerX,
    );
    let deg = Math.round((angleRad * 180) / Math.PI + 90);
    if (deg > 180) deg -= 360;
    if (Math.abs(deg) <= 4) deg = 0;
    else if (Math.abs(deg - 90) <= 4) deg = 90;
    else if (Math.abs(deg + 90) <= 4) deg = -90;

    return {
      layer: { ...active.layer, rotation: deg },
      xCenter: false,
      yCenter: false,
    };
  }

  function handleStagePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || !sessionRef.current) return;
    const active = sessionRef.current;
    if (
      active.mode === "drag" &&
      Math.hypot(event.clientX - active.startX, event.clientY - active.startY) < 4
    ) {
      return;
    }
    const targetBlockId = active.blockId;
    const result = computePointerUpdate(event);
    if (!result) return;
    setTransient({ blockId: targetBlockId, layer: result.layer });
    setSnapGuides({ xCenter: result.xCenter, yCenter: result.yCenter });
  }

  function cancelStagePointer() {
    if (!sessionRef.current) return;
    sessionRef.current = null;
    setTransient(undefined);
    setSnapGuides({ xCenter: false, yCenter: false });
  }

  function finishStagePointer(event: ReactPointerEvent<HTMLDivElement>) {
    const active = sessionRef.current;
    if (!event.isPrimary || !active) return;

    if (
      active.mode === "drag" &&
      Math.hypot(event.clientX - active.startX, event.clientY - active.startY) < 4
    ) {
      sessionRef.current = null;
      setTransient(undefined);
      setSnapGuides({ xCenter: false, yCenter: false });
      return;
    }

    const targetBlockId = active.blockId;
    const result = computePointerUpdate(event);
    const prev = active.layer;
    sessionRef.current = null;
    setTransient(undefined);
    setSnapGuides({ xCenter: false, yCenter: false });

    if (active.mode === "drag") {
      const sourceEl = blockStageRefs.current[targetBlockId];
      const sourceRect = sourceEl?.getBoundingClientRect();

      if (sourceRect && result) {
        const layerTopPx =
          sourceRect.top + (result.layer.y / 100) * sourceRect.height;
        const layerHeightPx = (result.layer.height / 100) * sourceRect.height;
        const layerCenterY = layerTopPx + layerHeightPx / 2;

        const dropTarget = layout.blocks.find((candidate) => {
          if (!isCanvasBlock(candidate)) {
            return false;
          }
          const candidateEl = blockStageRefs.current[candidate.id];
          const rect = candidateEl?.getBoundingClientRect();
          if (!rect) return false;
          return layerCenterY >= rect.top && layerCenterY <= rect.bottom;
        });

        if (
          dropTarget &&
          dropTarget.id !== targetBlockId &&
          isCanvasBlock(dropTarget)
        ) {
          const dropRect =
            blockStageRefs.current[dropTarget.id]?.getBoundingClientRect();
          if (dropRect && dropRect.width && dropRect.height) {
            const movedLayer: InvitationLayer = {
              ...result.layer,
              height: round1(
                clamp((layerHeightPx / dropRect.height) * 100, 5, 130),
              ),
              y: round1(
                clamp(
                  ((layerTopPx - dropRect.top) / dropRect.height) * 100,
                  -45,
                  95,
                ),
              ),
            };

            commit({
              ...layout,
              blocks: layout.blocks.map((block) => {
                if (!isCanvasBlock(block)) return block;
                if (block.id === targetBlockId) {
                  return {
                    ...block,
                    layers: block.layers.filter((item) => item.id !== prev.id),
                  };
                }
                if (block.id === dropTarget.id) {
                  return {
                    ...block,
                    layers: [...block.layers, movedLayer],
                  };
                }
                return block;
              }),
            });
            setBlockId(dropTarget.id);
            setSelectedId(movedLayer.id);
            return;
          }
        }
      }
    }

    if (result) {
      const clampedLayer =
        active.mode === "drag"
          ? { ...result.layer, y: round1(clamp(result.layer.y, -45, 95)) }
          : result.layer;
      if (
        clampedLayer.x !== prev.x ||
        clampedLayer.y !== prev.y ||
        clampedLayer.width !== prev.width ||
        clampedLayer.height !== prev.height ||
        clampedLayer.rotation !== prev.rotation
      ) {
        updateLayer(clampedLayer, targetBlockId);
      }
    }
  }

  const quickGallery = Array.from(
    new Set([
      ...uploadedLibrary,
      ...(content.imageDataUrl ? [content.imageDataUrl] : []),
      ...content.galleryImages.map((g) => g.src),
      ...STUDIO_QUICK_PHOTOS.map((q) => q.src),
    ]),
  ).slice(0, 8);

  const visibleStickers = STUDIO_STICKERS.filter((item) => {
    const matchCategory =
      stickerFilter === "all" || item.category === stickerFilter;
    const keyword = stickerSearch.trim().toLowerCase();
    const matchSearch =
      !keyword || item.name.toLowerCase().includes(keyword);
    return matchCategory && matchSearch;
  });

  function clearLayerSelection(targetBlockId?: string) {
    if (targetBlockId) {
      setBlockId(targetBlockId);
    }
    setSelectedId(undefined);
    setMobileSheetOpen(false);
  }

  function openMobileInspectorSection(
    card: "border" | "shadow" | "enter" | "motion" | "action",
  ) {
    setOpenInspectorCard(card);
    setMobileSheetOpen(true);
    window.setTimeout(() => {
      const container = mobileSheetBodyRef.current;
      if (!container) return;
      const target = container.querySelector(
        `[data-inspector-card="${card}"]`,
      ) as HTMLElement | null;
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }, 60);
  }

  const toolDrawerContent = (
    <>
          {activeTool === "text" ? (
            <div className="space-y-4">
              <div>
                <h2 className="text-sm font-bold text-sage-950">Thêm văn bản</h2>
                <p className="mt-1 text-xs text-sage-950/60">
                  Bấm để chèn vào trang đang mở rồi kéo đặt vị trí tùy ý.
                </p>
              </div>
              <div className="grid gap-2">
                <button
                  className="rounded-xl border border-sage-200 bg-sage-50/70 px-3.5 py-3 text-left text-base font-bold text-sage-950 transition hover:bg-sage-100"
                  onClick={() => addTextPreset("headline")}
                  type="button"
                >
                  + Thêm tiêu đề lớn
                </button>
                <button
                  className="rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-left text-sm font-semibold text-sage-900 transition hover:bg-sage-50"
                  onClick={() => addTextPreset("name")}
                  type="button"
                >
                  + Tên nhân vật chính
                </button>
                <button
                  className="rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-left text-xs font-medium text-sage-900 transition hover:bg-sage-50"
                  onClick={() => addTextPreset("message")}
                  type="button"
                >
                  + Đoạn lời mời / chúc
                </button>
                <button
                  className="rounded-xl border border-dashed border-sage-300 bg-white px-3.5 py-2.5 text-left text-xs font-semibold text-sage-700 transition hover:bg-sage-50"
                  onClick={() => addTextPreset("custom")}
                  type="button"
                >
                  + Chữ tự do mới
                </button>
              </div>
            </div>
          ) : null}

          {activeTool === "image" ? (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-sage-950">Hình ảnh</h2>
                  <span className="rounded-full bg-sage-100 px-2 py-0.5 text-[11px] font-semibold text-sage-900">
                    Tải lên: {uploadedImageCount}/{planLimits.maxImagesPerInvitation}
                  </span>
                </div>
                <p className="mt-1 text-xs text-sage-950/60">
                  {selectedLayer?.kind === "image"
                    ? "Đang chọn khung ảnh: bấm ảnh bên dưới để thay ngay."
                    : "Tải ảnh từ máy hoặc chọn nhanh để chèn vào thiệp."}
                </p>
              </div>

              <label className="flex min-h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-sage-700 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-sage-800">
                <span>
                  {uploading
                    ? "Đang xử lý ảnh..."
                    : selectedLayer?.kind === "image"
                      ? "Tải ảnh thay thế từ máy"
                      : "+ Tải ảnh từ thiết bị"}
                </span>
                <input
                  accept="image/*"
                  className="sr-only"
                  disabled={uploading}
                  onChange={(e) =>
                    handleFileUpload(
                      e,
                      selectedLayer?.kind === "image" ? "replace" : "insert",
                    )
                  }
                  type="file"
                />
              </label>

              {imageError ? (
                <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
                  {imageError}
                </p>
              ) : null}

              <div>
                <p className="mb-2 text-xs font-semibold text-sage-900">
                  Thư viện ảnh nhanh
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {quickGallery.map((src, idx) => (
                    <button
                      className="group relative aspect-square overflow-hidden rounded-xl border border-sage-100 bg-sage-50 transition hover:ring-2 hover:ring-sage-600"
                      key={`${idx}-${src.slice(0, 40)}`}
                      onClick={() => handleQuickPhotoPick(src)}
                      type="button"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        alt=""
                        className="size-full object-cover transition-transform duration-200 group-hover:scale-105"
                        src={src}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {activeTool === "sticker" ? (
            <div className="space-y-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-sage-950">Đồ họa &amp; Sticker</h2>
                  <p className="mt-0.5 text-xs text-sage-950/60">
                    Bấm để thêm vào thiệp, đổi màu &amp; kéo thả tự do.
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-sage-100 px-2 py-0.5 text-[10px] font-semibold text-sage-800">
                  {STUDIO_STICKERS.length} mẫu
                </span>
              </div>

              <input
                className="min-h-9 w-full rounded-xl border border-sage-200 bg-[#faf8f4] px-3 text-xs text-sage-950 outline-none transition placeholder:text-sage-950/45 focus:border-sage-600 focus:bg-white focus:ring-2 focus:ring-sage-100"
                onChange={(e) => setStickerSearch(e.target.value)}
                placeholder="Tìm đồ họa (vd. bánh, thỏ, hoa, nhãn...)"
                type="search"
                value={stickerSearch}
              />

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ["all", "Tất cả"],
                    ["birthday", "Sinh nhật"],
                    ["character", "Nhân vật"],
                    ["animal", "Thú cưng"],
                    ["decor", "Trang trí"],
                    ["floral", "Hoa lá"],
                    ["badge", "Nhãn chữ"],
                    ["frame", "Khung viền"],
                    ["banner", "Băng rôn"],
                    ["number", "Số tuổi"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      stickerFilter === id
                        ? "bg-sage-700 text-white"
                        : "bg-sage-50 text-sage-900 hover:bg-sage-100"
                    }`}
                    key={id}
                    onClick={() => setStickerFilter(id)}
                    type="button"
                  >
                    {label}
                  </button>
                ))}
              </div>

              {visibleStickers.length === 0 ? (
                <div className="rounded-xl border border-dashed border-sage-200 bg-[#faf8f4] p-4 text-center text-xs text-sage-950/60">
                  Không tìm thấy đồ họa phù hợp. Hãy thử từ khóa khác.
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {visibleStickers.map((item) => (
                    <button
                      className="flex flex-col items-center gap-1 rounded-xl border border-sage-100 bg-[#faf8f4] p-2.5 text-center transition hover:border-sage-400 hover:bg-white"
                      key={item.id}
                      onClick={() => {
                        const aspect = item.aspect ?? 1;
                        const initWidth =
                          item.category === "frame"
                            ? 48
                            : aspect < 0.65
                              ? 46
                              : aspect > 1.3
                                ? 18
                                : 24;
                        const box = getViewportPlacement(initWidth, aspect);
                        insertLayer({
                          color: item.defaultColor,
                          id: crypto.randomUUID(),
                          kind: "sticker",
                          stickerId: item.id,
                          width: initWidth,
                          ...box,
                        });
                      }}
                      title={item.name}
                      type="button"
                    >
                      <div className="size-10">
                        <StudioStickerGraphic
                          color={item.defaultColor}
                          stickerId={item.id}
                        />
                      </div>
                      <span className="line-clamp-1 text-[10px] font-medium text-sage-900/80">
                        {item.name}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : null}

          {activeTool === "shape" ? (
            <div className="space-y-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-sage-950">Hình dạng &amp; Khung</h2>
                  <p className="mt-0.5 text-xs text-sage-950/60">
                    Thêm khung viền, nền thẻ, đường kẻ hoặc hình khối trang trí.
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-sage-100 px-2 py-0.5 text-[10px] font-semibold text-sage-800">
                  {STUDIO_SHAPES.length} mẫu
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ["all", "Tất cả"],
                    ["frame", "Khung viền"],
                    ["shape", "Hình dạng"],
                    ["divider", "Đường kẻ"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      shapeFilter === id
                        ? "bg-sage-700 text-white"
                        : "bg-sage-50 text-sage-900 hover:bg-sage-100"
                    }`}
                    key={id}
                    onClick={() => setShapeFilter(id)}
                    type="button"
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {STUDIO_SHAPES.filter(
                  (shape) =>
                    shapeFilter === "all" || shape.category === shapeFilter,
                ).map((shape) => (
                  <button
                    className="flex flex-col items-center gap-2 rounded-xl border border-sage-100 bg-[#faf8f4] p-3 transition hover:border-sage-400 hover:bg-white"
                    key={shape.id}
                    onClick={() => {
                      const aspect = shape.aspect ?? 1;
                      const w =
                        shape.category === "divider"
                          ? 64
                          : shape.category === "frame"
                            ? 58
                            : aspect < 0.6
                              ? 48
                              : 40;
                      const box = getViewportPlacement(w, aspect);
                      insertLayer({
                        fill: shape.defaultFill,
                        id: crypto.randomUUID(),
                        kind: "shape",
                        opacity: 0.92,
                        shapeId: shape.id,
                        stroke: shape.defaultStroke ?? "#c6dacd",
                        strokeWidth: 1.5,
                        width: w,
                        ...box,
                      });
                    }}
                    type="button"
                  >
                    <div className="flex size-12 items-center justify-center">
                      <StudioShapeGraphic
                        fill={shape.defaultFill}
                        shapeId={shape.id}
                        stroke={shape.defaultStroke ?? "#729e86"}
                        strokeWidth={1.5}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-sage-900">
                      {shape.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {activeTool === "background" ? (
            (() => {
              const hasMultiplePages = layout.blocks.length > 1;
              const effectiveScope = hasMultiplePages ? bgScope : "all";
              const currentBlockLabel = currentBlock?.label || "Trang hiện tại";
              const activeBgValue =
                (effectiveScope === "block"
                  ? currentBlock?.background
                  : layout.blocks[0]?.background) || "#faf8f4";
              const hasAnyBgImage =
                effectiveScope === "all"
                  ? layout.blocks.some(
                      (b) => isCanvasBlock(b) && Boolean(b.backgroundImage?.src),
                    )
                  : Boolean(canvasBlock?.backgroundImage?.src);

              return (
                <div className="space-y-4">
                  <div>
                    <h2 className="text-sm font-bold text-sage-950">
                      {effectiveScope === "all"
                        ? "Nền toàn bộ thiệp"
                        : `Nền (${currentBlockLabel})`}
                    </h2>
                    <p className="mt-1 text-xs text-sage-950/60">
                      {effectiveScope === "all"
                        ? "Đổi màu nền, gradient hoặc ảnh nền đồng bộ cho toàn bộ tấm thiệp."
                        : "Đổi nền riêng cho trang đang chọn."}
                    </p>
                  </div>

                  {hasMultiplePages ? (
                    <div className="grid grid-cols-2 gap-1 rounded-xl bg-sage-100/80 p-1">
                      <button
                        className={`rounded-lg py-1.5 text-[11px] font-semibold transition ${
                          effectiveScope === "all"
                            ? "bg-white text-sage-950 shadow-2xs"
                            : "text-sage-900/70 hover:text-sage-950"
                        }`}
                        onClick={() => setBgScope("all")}
                        type="button"
                      >
                        Cả thiệp
                      </button>
                      <button
                        className={`rounded-lg py-1.5 text-[11px] font-semibold transition ${
                          effectiveScope === "block"
                            ? "bg-white text-sage-950 shadow-2xs"
                            : "text-sage-900/70 hover:text-sage-950"
                        }`}
                        onClick={() => setBgScope("block")}
                        type="button"
                      >
                        Riêng trang này
                      </button>
                    </div>
                  ) : null}


                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold text-sage-900">
                        Màu trơn
                      </span>
                      <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-sage-700">
                        <span>Tùy chọn</span>
                        <input
                          className="size-6 cursor-pointer rounded border border-sage-200"
                          onChange={(e) => applyBackgroundColor(e.target.value)}
                          type="color"
                          value={
                            activeBgValue.startsWith("#")
                              ? activeBgValue
                              : "#faf8f4"
                          }
                        />
                      </label>
                    </div>
                    <div className="grid grid-cols-6 gap-1.5">
                      {STUDIO_SOLID_BACKGROUNDS.map((bg) => (
                        <button
                          aria-label={bg.label}
                          className={`aspect-square rounded-lg border transition ${
                            activeBgValue === bg.value
                              ? "border-sage-800 ring-2 ring-sage-400"
                              : "border-sage-200"
                          }`}
                          key={bg.value}
                          onClick={() => applyBackgroundColor(bg.value)}
                          style={{ backgroundColor: bg.value }}
                          title={bg.label}
                          type="button"
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 text-xs font-semibold text-sage-900">
                      Gradient chuyển sắc
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {STUDIO_GRADIENT_BACKGROUNDS.map((grad) => (
                        <button
                          className={`h-11 rounded-xl border transition ${
                            activeBgValue === grad.value
                              ? "border-sage-800 ring-2 ring-sage-400"
                              : "border-sage-200"
                          }`}
                          key={grad.label}
                          onClick={() => applyBackgroundColor(grad.value)}
                          style={{ background: grad.value }}
                          title={grad.label}
                          type="button"
                        />
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2 border-t border-sage-100 pt-3">
                    <label className="flex min-h-10 w-full cursor-pointer items-center justify-center rounded-xl border border-sage-200 bg-sage-50 px-3 text-xs font-semibold text-sage-900 hover:bg-sage-100">
                      <span>
                        {effectiveScope === "all"
                          ? "Tải ảnh nền cho thiệp"
                          : "Tải ảnh nền cho trang này"}
                      </span>
                      <input
                        accept="image/*"
                        className="sr-only"
                        disabled={uploading}
                        onChange={(e) => handleFileUpload(e, "bg")}
                        type="file"
                      />
                    </label>
                    {hasAnyBgImage ? (
                      <button
                        className="w-full rounded-xl border border-peach-200 bg-peach-50 px-3 py-2 text-xs font-semibold text-peach-700 hover:bg-peach-100"
                        onClick={() => applyBackgroundImage(undefined)}
                        type="button"
                      >
                        {effectiveScope === "all"
                          ? "Xóa ảnh nền thiệp"
                          : "Xóa ảnh nền trang này"}
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })()
          ) : null}

          {activeTool === "widgets" ? (
            <div className="space-y-4">
              <div>
                <h2 className="text-sm font-bold text-sage-950">Tiện ích</h2>
                <p className="mt-1 text-xs text-sage-950/60">
                  Bấm để thêm vào thiệp. Mỗi loại tiện ích chỉ dùng 1 lần trên thiệp.
                </p>
              </div>

              {isFreeWidgetsLocked ? (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                  <p className="font-semibold">
                    Gói Free giữ nguyên tiện ích mặc định của mẫu
                  </p>
                  <p className="mt-1 text-[11px] leading-4 text-amber-900/80">
                    Nâng cấp gói Basic (49.000 ₫) hoặc Pro (99.000 ₫) để thêm mới, xóa và tùy chỉnh giao diện các khối tiện ích.
                  </p>
                  <Link
                    className="mt-2 inline-flex rounded-full bg-sage-800 px-3 py-1 text-[11px] font-semibold text-white hover:bg-sage-900"
                    href="/thanh-toan?goi=basic"
                  >
                    Nâng cấp ngay &rarr;
                  </Link>
                </div>
              ) : null}

              {studioNotice ? (
                <div
                  className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 shadow-xs"
                  role="alert"
                >
                  <span>⚠</span>
                  <span>{studioNotice}</span>
                </div>
              ) : null}

              <div className="grid grid-cols-2 gap-2.5">
                {WIDGET_CARD_ITEMS.map((item) => {
                  const exists = Boolean(findExistingWidget(item.kind));
                  return (
                    <button
                      className={`group relative flex flex-col items-center gap-1.5 rounded-2xl border p-3 text-center transition ${
                        exists
                          ? "border-sage-200 bg-sage-50/75 hover:border-amber-300"
                          : "border-sage-200/80 bg-[#faf8f4] hover:border-sage-400 hover:bg-white hover:shadow-xs"
                      }`}
                      key={item.kind}
                      onClick={() => handleAddWidget(item.kind)}
                      type="button"
                    >
                      {exists ? (
                        <span className="absolute right-2 top-2 rounded-full bg-sage-800 px-1.5 py-0.5 text-[9px] font-semibold text-white">
                          Đã có
                        </span>
                      ) : null}
                      <WidgetTilePreview kind={item.kind} />
                      <span className="text-xs font-semibold text-sage-950">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2 border-t border-sage-100 pt-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-sage-900">Hiệu ứng</p>
                  {isEffectsLocked ? (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                      Basic / Pro
                    </span>
                  ) : null}
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    className={`relative flex flex-col items-center gap-1.5 rounded-2xl border p-3 text-center transition ${
                      isEffectsLocked
                        ? "border-sage-200 bg-sage-50/50 opacity-65"
                        : findExistingWidget("particles")
                          ? "border-peach-200 bg-peach-50/75 hover:border-amber-300"
                          : "border-peach-200/80 bg-peach-50/45 hover:border-peach-400 hover:bg-white hover:shadow-xs"
                    }`}
                    onClick={() => handleAddWidget("particles")}
                    type="button"
                  >
                    {findExistingWidget("particles") ? (
                      <span className="absolute right-2 top-2 rounded-full bg-sage-800 px-1.5 py-0.5 text-[9px] font-semibold text-white">
                        Đã có
                      </span>
                    ) : null}
                    <WidgetTilePreview kind="particles" />
                    <span className="text-xs font-semibold text-sage-950">
                      Hiệu ứng hạt
                    </span>
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          {activeTool === "effects" ? (
            <div className="space-y-5">
              {/* 1. Âm nhạc nền */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-sage-950">Âm nhạc nền</h2>
                    <p className="text-[11px] text-sage-950/55">
                      Đang chọn:{" "}
                      <span className="font-semibold text-sage-900">
                        {theme.musicId === "none"
                          ? "Không có nhạc"
                          : theme.musicId === "custom"
                            ? theme.musicCustomName || "Nhạc tải từ máy"
                            : (STUDIO_MUSIC_OPTIONS.find(
                                (o) => o.id === (theme.musicId ?? "happy-birthday"),
                              )?.name ?? STUDIO_MUSIC_OPTIONS[0]?.name)}
                      </span>
                    </p>
                  </div>
                  {studioHasMusic ? (
                    <button
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                        previewMusicPlaying
                          ? "bg-sage-800 text-white"
                          : "border border-sage-200 bg-white text-sage-900 hover:bg-sage-50"
                      }`}
                      onClick={toggleStudioMusicPreview}
                      type="button"
                    >
                      <span>{previewMusicPlaying ? "⏸" : "▶"}</span>
                      <span>{previewMusicPlaying ? "Dừng nghe" : "Nghe thử"}</span>
                    </button>
                  ) : null}
                </div>

                {/* Upload Custom MP3 from Device (Pro only) */}
                <div className="space-y-2 rounded-2xl border border-sage-200/80 bg-[#faf8f4] p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-sage-900">
                      Nhạc MP3 riêng
                    </span>
                    {isCustomMusicLocked ? (
                      <Link
                        className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900 hover:bg-amber-200"
                        href="/thanh-toan?goi=pro"
                      >
                        Mở khóa ở gói Pro (99k)
                      </Link>
                    ) : (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                        Gói Pro
                      </span>
                    )}
                  </div>
                  <label
                    className={`flex min-h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-dashed px-3 text-xs font-semibold transition ${
                      isCustomMusicLocked
                        ? "cursor-not-allowed border-sage-200 bg-sage-50 text-sage-900/50"
                        : "cursor-pointer border-sage-400 bg-white text-sage-900 hover:bg-sage-50"
                    }`}
                  >
                    <span>+ Tải nhạc MP3 từ thiết bị</span>
                    <input
                      accept="audio/*,.mp3,.wav,.ogg,.m4a"
                      className="sr-only"
                      disabled={isCustomMusicLocked}
                      onChange={handleMusicFileUpload}
                      type="file"
                    />
                  </label>
                  {musicError ? (
                    <p className="text-[11px] font-medium text-red-700">
                      {musicError}
                    </p>
                  ) : null}
                  {theme.musicCustomDataUrl ? (
                    <div
                      className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-xs ${
                        theme.musicId === "custom"
                          ? "border-sage-700 bg-sage-50 ring-1 ring-sage-500"
                          : "border-sage-200 bg-white"
                      }`}
                    >
                      <button
                        className="min-w-0 flex-1 text-left"
                        onClick={() =>
                          selectMusicTrack(
                            "custom",
                            theme.musicCustomDataUrl ?? null,
                            true,
                          )
                        }
                        type="button"
                      >
                        <p className="truncate font-bold text-sage-950">
                          ♪ {theme.musicCustomName || "Nhạc tải từ máy"}
                        </p>
                        <p className="text-[10px] text-sage-950/60">
                          Nhạc cá nhân của bạn · Bấm để phát thử
                        </p>
                      </button>
                      <button
                        aria-label="Xóa nhạc tải lên"
                        className="shrink-0 rounded-lg border border-sage-200 px-2 py-1 text-[10px] font-semibold text-sage-800 hover:bg-red-50 hover:text-red-700"
                        onClick={() => {
                          if (studioAudioRef.current && theme.musicId === "custom") {
                            studioAudioRef.current.pause();
                            setPreviewMusicPlaying(false);
                          }
                          applyThemePatch({
                            musicCustomDataUrl: undefined,
                            musicCustomName: undefined,
                            musicId:
                              theme.musicId === "custom"
                                ? "happy-birthday"
                                : theme.musicId,
                          });
                        }}
                        type="button"
                      >
                        Xóa
                      </button>
                    </div>
                  ) : null}
                </div>

                {/* Preset Music Search & Category Filters */}
                <input
                  className="min-h-9 w-full rounded-xl border border-sage-200 bg-[#faf8f4] px-3 text-xs text-sage-950 outline-none transition placeholder:text-sage-950/45 focus:border-sage-600 focus:bg-white focus:ring-2 focus:ring-sage-100"
                  onChange={(e) => setMusicSearch(e.target.value)}
                  placeholder="Tìm tên bài hát (vd. piano, ukulele, kids...)"
                  type="search"
                  value={musicSearch}
                />

                <div className="flex flex-wrap gap-1.5">
                  {STUDIO_MUSIC_CATEGORIES.map((cat) => (
                    <button
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                        musicFilter === cat.id
                          ? "bg-sage-700 text-white"
                          : "bg-sage-50 text-sage-900 hover:bg-sage-100"
                      }`}
                      key={cat.id}
                      onClick={() => setMusicFilter(cat.id)}
                      type="button"
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                {(() => {
                  const kw = musicSearch.trim().toLowerCase();
                  const presetTracks = STUDIO_MUSIC_OPTIONS.filter((option) => {
                    if (option.id === "none") return false;
                    const matchCat =
                      musicFilter === "all" || option.category === musicFilter;
                    const matchKw =
                      !kw ||
                      option.name.toLowerCase().includes(kw) ||
                      option.description.toLowerCase().includes(kw);
                    return matchCat && matchKw;
                  });
                  const activeMusicId = theme.musicId ?? "happy-birthday";
                  return (
                    <>
                      <div className="max-h-64 space-y-1.5 overflow-y-auto pr-1">
                        {presetTracks.length === 0 ? (
                          <div className="rounded-xl border border-dashed border-sage-200 bg-[#faf8f4] p-3 text-center text-xs text-sage-950/60">
                            Không tìm thấy bài nhạc phù hợp.
                          </div>
                        ) : (
                          presetTracks.map((option) => {
                            const active = activeMusicId === option.id;
                            const isThisPlaying = active && previewMusicPlaying;
                            return (
                              <div
                                className={`flex items-center gap-2 rounded-xl border p-2.5 transition ${
                                  active
                                    ? "border-sage-700 bg-sage-50 ring-1 ring-sage-500"
                                    : "border-sage-100 bg-white hover:border-sage-200"
                                }`}
                                key={option.id}
                              >
                                <button
                                  className="min-w-0 flex-1 text-left"
                                  onClick={() =>
                                    selectMusicTrack(option.id, option.src, false)
                                  }
                                  type="button"
                                >
                                  <p className="truncate text-xs font-bold text-sage-950">
                                    ♪ {option.name}
                                  </p>
                                  <p className="mt-0.5 line-clamp-1 text-[11px] text-sage-950/65">
                                    {option.description}
                                  </p>
                                </button>
                                <button
                                  aria-label={
                                    isThisPlaying
                                      ? `Tạm dừng ${option.name}`
                                      : `Nghe thử ${option.name}`
                                  }
                                  className={`flex size-7 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold transition ${
                                    isThisPlaying
                                      ? "border-sage-800 bg-sage-800 text-white"
                                      : "border-sage-200 bg-[#faf8f4] text-sage-900 hover:bg-sage-100"
                                  }`}
                                  onClick={() =>
                                    selectMusicTrack(option.id, option.src, true)
                                  }
                                  type="button"
                                >
                                  {isThisPlaying ? "⏸" : "▶"}
                                </button>
                              </div>
                            );
                          })
                        )}
                      </div>

                      <button
                        className={`w-full rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                          activeMusicId === "none"
                            ? "border-sage-700 bg-sage-50 text-sage-950 ring-1 ring-sage-500"
                            : "border-sage-200 bg-white text-sage-800 hover:bg-sage-50"
                        }`}
                        onClick={() => selectMusicTrack("none", null)}
                        type="button"
                      >
                        🔇 Không có nhạc (tắt nhạc nền)
                      </button>
                    </>
                  );
                })()}

                {studioHasMusic ? (
                  <div className="space-y-2.5 rounded-2xl border border-sage-100 bg-[#faf8f4] p-3 text-xs">
                    <label className="flex items-center justify-between gap-2 font-medium text-sage-950">
                      <span>Hiển thị nút nhạc góc phải</span>
                      <input
                        checked={theme.showMusicButton !== false}
                        className="size-4 accent-sage-700"
                        onChange={(e) =>
                          onTheme("showMusicButton", e.target.checked)
                        }
                        type="checkbox"
                      />
                    </label>
                    <label className="flex items-center justify-between gap-2 font-medium text-sage-950">
                      <span>Tự phát nhạc khi mở thiệp</span>
                      <input
                        checked={theme.musicAutoPlay !== false}
                        className="size-4 accent-sage-700"
                        onChange={(e) =>
                          onTheme("musicAutoPlay", e.target.checked)
                        }
                        type="checkbox"
                      />
                    </label>

                    {theme.showMusicButton !== false ? (
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="font-medium text-sage-900">
                          Màu nút âm nhạc
                        </span>
                        <div className="flex items-center gap-1.5">
                          {["#2f5543", "#b84367", "#cf6f4d", "#ffffff"].map(
                            (clr) => (
                              <button
                                aria-label={`Chọn màu nút nhạc ${clr}`}
                                className={`size-5 rounded-full border transition ${
                                  (theme.musicBtnColor || "#2f5543") === clr
                                    ? "scale-110 border-sage-950 ring-1 ring-sage-700"
                                    : "border-sage-200"
                                }`}
                                key={clr}
                                onClick={() => onTheme("musicBtnColor", clr)}
                                style={{ backgroundColor: clr }}
                                type="button"
                              />
                            ),
                          )}
                          <input
                            aria-label="Màu tùy chọn nút âm nhạc"
                            className="size-6 cursor-pointer rounded border border-sage-200"
                            onChange={(e) =>
                              onTheme("musicBtnColor", e.target.value)
                            }
                            type="color"
                            value={theme.musicBtnColor || "#2f5543"}
                          />
                        </div>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>

              {/* 2. Nút tự động cuộn thiệp */}
              <div className="space-y-3 border-t border-sage-100 pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-bold text-sage-950">
                      Nút tự động cuộn
                    </h2>
                    <p className="text-[11px] text-sage-950/60">
                      Icon phát góc trái trên giúp khách cuộn xem toàn thiệp.
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 rounded-2xl border border-sage-100 bg-[#faf8f4] p-3 text-xs">
                  <label className="flex items-center justify-between gap-2 font-medium text-sage-950">
                    <span>Hiển thị nút tự cuộn góc trái</span>
                    <input
                      checked={theme.showAutoScroll !== false}
                      className="size-4 accent-sage-700"
                      onChange={(e) =>
                        onTheme("showAutoScroll", e.target.checked)
                      }
                      type="checkbox"
                    />
                  </label>

                  {theme.showAutoScroll !== false ? (
                    <>
                      <div>
                        <p className="mb-1.5 text-[11px] font-medium text-sage-900">
                          Tốc độ tự cuộn
                        </p>
                        <div className="grid grid-cols-3 gap-1.5">
                          {AUTO_SCROLL_SPEED_OPTIONS.map((opt) => (
                            <button
                              className={`rounded-lg border py-1.5 text-[11px] font-semibold transition ${
                                studioAutoScrollSpeed === opt.id
                                  ? "border-sage-700 bg-sage-700 text-white"
                                  : "border-sage-200 bg-white text-sage-900 hover:bg-sage-50"
                              }`}
                              key={opt.id}
                              onClick={() =>
                                onTheme(
                                  "autoScrollSpeed",
                                  opt.id as AutoScrollSpeedId,
                                )
                              }
                              type="button"
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <span className="font-medium text-sage-900">
                          Màu nút cuộn
                        </span>
                        <div className="flex items-center gap-1.5">
                          {["#ffffff", "#fff1f5", "#2f5543", "#cf6f4d"].map(
                            (clr) => (
                              <button
                                aria-label={`Chọn màu nút cuộn ${clr}`}
                                className={`size-5 rounded-full border transition ${
                                  (theme.autoScrollBtnColor || "#ffffff") ===
                                  clr
                                    ? "scale-110 border-sage-950 ring-1 ring-sage-700"
                                    : "border-sage-200"
                                }`}
                                key={clr}
                                onClick={() =>
                                  onTheme("autoScrollBtnColor", clr)
                                }
                                style={{ backgroundColor: clr }}
                                type="button"
                              />
                            ),
                          )}
                          <input
                            aria-label="Màu tùy chọn nút tự cuộn"
                            className="size-6 cursor-pointer rounded border border-sage-200"
                            onChange={(e) =>
                              onTheme("autoScrollBtnColor", e.target.value)
                            }
                            type="color"
                            value={theme.autoScrollBtnColor || "#ffffff"}
                          />
                        </div>
                      </div>

                      <button
                        className={`w-full rounded-xl border py-2 text-xs font-semibold transition ${
                          previewAutoScrolling
                            ? "border-amber-300 bg-peach-500 text-white hover:bg-peach-600"
                            : "border-sage-200 bg-white text-sage-900 hover:bg-sage-50"
                        }`}
                        data-preview-control="true"
                        onClick={toggleStudioAutoScroll}
                        type="button"
                      >
                        {previewAutoScrolling
                          ? "⏸ Dừng chạy thử cuộn"
                          : "▶ Chạy thử cuộn trên thiệp"}
                      </button>
                    </>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}

          {activeTool === "pages" ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-sage-950">
                    Xem nhanh toàn trang
                  </h2>
                  <p className="text-[11px] text-sage-950/60">
                    Bấm vào ảnh thu nhỏ để cuộn nhanh tới vị trí cần sửa.
                  </p>
                </div>
                <button
                  className="shrink-0 rounded-full bg-sage-700 px-3 py-1 text-[11px] font-semibold text-white hover:bg-sage-800"
                  onClick={addCanvasPage}
                  type="button"
                >
                  + Thêm trang
                </button>
              </div>

              <div className="space-y-3">
                {layout.blocks.map((block, index) => {
                  const isCurrent = block.id === currentBlock?.id;
                  const blockRatio = getBlockHeightRatio(block);
                  const thumbWidth = 236;
                  const scale = thumbWidth / 400;
                  const thumbHeight = Math.max(120, Math.round(thumbWidth * blockRatio));

                  return (
                    <div
                      className={`overflow-hidden rounded-2xl border bg-[#faf8f4] p-2 transition ${
                        isCurrent
                          ? "border-sage-700 ring-2 ring-sage-700/20"
                          : "border-sage-200 hover:border-sage-400"
                      }`}
                      key={block.id}
                    >
                      <div className="mb-1.5 flex items-center justify-between gap-2 px-1 text-xs">
                        <span className="truncate font-semibold text-sage-950">
                          {block.label || `Trang ${index + 1}`} ·{" "}
                          {isCanvasBlock(block) ? `${block.layers.length} khối` : ""}
                        </span>
                        {layout.blocks.length > 1 ? (
                          <div className="flex items-center gap-1">
                            <button
                              className="rounded px-1.5 py-0.5 hover:bg-sage-200/70 disabled:opacity-30"
                              disabled={index === 0}
                              onClick={() => moveBlockOrder(-1)}
                              title="Đưa lên"
                              type="button"
                            >
                              ↑
                            </button>
                            <button
                              className="rounded px-1.5 py-0.5 hover:bg-sage-200/70 disabled:opacity-30"
                              disabled={index === layout.blocks.length - 1}
                              onClick={() => moveBlockOrder(1)}
                              title="Đưa xuống"
                              type="button"
                            >
                              ↓
                            </button>
                            <button
                              className="rounded px-1.5 py-0.5 text-red-600 hover:bg-red-50"
                              onClick={() => deleteBlockPage(block.id)}
                              title="Xóa trang"
                              type="button"
                            >
                              ✕
                            </button>
                          </div>
                        ) : null}
                      </div>

                      {isCanvasBlock(block) ? (
                        <button
                          aria-label={`Xem nhanh ${block.label || `Trang ${index + 1}`}`}
                          className="relative block w-full overflow-hidden rounded-xl border border-sage-200/80 bg-white text-left shadow-xs transition hover:ring-2 hover:ring-sage-500/40"
                          onClick={(event) => {
                            const rect = event.currentTarget.getBoundingClientRect();
                            const relY = clamp(
                              (event.clientY - rect.top) / Math.max(1, rect.height),
                              0,
                              1,
                            );
                            setBlockId(block.id);
                            setSelectedId(undefined);
                            const viewport = scrollViewportRef.current;
                            const targetEl = blockContainerRefs.current[block.id];
                            if (viewport && targetEl) {
                              const vpRect = viewport.getBoundingClientRect();
                              const targetRect = targetEl.getBoundingClientRect();
                              const blockTop =
                                targetRect.top - vpRect.top + viewport.scrollTop;
                              const destY = Math.max(
                                0,
                                blockTop +
                                  relY * targetRect.height -
                                  viewport.clientHeight * 0.35,
                              );
                              viewport.scrollTo({
                                behavior: "smooth",
                                top: destY,
                              });
                            }
                          }}
                          style={{ height: `${thumbHeight}px` }}
                          type="button"
                        >
                          <div
                            className="pointer-events-none origin-top-left [container-type:inline-size]"
                            style={{
                              transform: `scale(${scale})`,
                              width: "400px",
                            }}
                          >
                            <StudioCanvas
                              block={block}
                              content={content}
                              interactive={false}
                              isFirstBlock={index === 0}
                              sections={sections}
                            />
                          </div>
                        </button>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}
  </>
  );

  const stageSection = (
    <div className="studio-stage relative flex min-h-0 min-w-0 flex-1 flex-col bg-[#e8ede9] p-2.5 sm:p-4 xl:h-full">
          {studioNotice ? (
            <div
              className="pointer-events-none absolute left-1/2 top-4 z-30 -translate-x-1/2"
              role="status"
            >
              <div className="flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-950 shadow-[0_10px_28px_rgba(22,38,32,0.14)]">
                <span>⚠</span>
                <span>{studioNotice}</span>
              </div>
            </div>
          ) : null}
          {/* Continuous Unified Card Viewport */}
          {studioHasMusic && studioMusicSrc ? (
            <audio loop preload="metadata" ref={studioAudioRef} src={studioMusicSrc} />
          ) : null}
          <div
            className="studio-stage-viewport relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 pb-10 pt-2 scroll-smooth xl:pb-24"
            onScroll={handleStageScroll}
            ref={scrollViewportRef}
          >
            <div
              className="studio-card-frame relative mx-auto w-full transition-all duration-200"
              style={{
                maxWidth: isMobileStudio
                  ? canvasScale === 85
                    ? "320px"
                    : "400px"
                  : canvasScale === 85
                    ? "360px"
                    : "430px",
              }}
            >
              <InvitationCornerControls
                autoScrollBg={theme.autoScrollBtnColor || "#ffffff"}
                autoScrolling={previewAutoScrolling}
                musicBg={theme.musicBtnColor || "#2f5543"}
                musicPlaying={previewMusicPlaying}
                onToggleAutoScroll={toggleStudioAutoScroll}
                onToggleMusic={toggleStudioMusicPreview}
                showAutoScroll={studioShowAutoScroll}
                showMusic={studioShowMusicButton}
              />
              <div className="w-full overflow-hidden rounded-2xl bg-white shadow-[0_18px_50px_rgba(22,38,32,0.16)] ring-1 ring-black/5 [container-type:inline-size]">
              {layout.blocks.map((block, index) => {
                const isBlockActive = block.id === currentBlock?.id;
                let renderedCanvas = isCanvasBlock(block) ? block : null;
                if (
                  renderedCanvas &&
                  transientPageHeight &&
                  transientPageHeight.blockId === renderedCanvas.id
                ) {
                  renderedCanvas = computeResizedBlock(
                    renderedCanvas,
                    transientPageHeight.heightRatio,
                  );
                }
                if (
                  renderedCanvas &&
                  transient &&
                  transient.blockId === renderedCanvas.id
                ) {
                  renderedCanvas = {
                    ...renderedCanvas,
                    layers: renderedCanvas.layers.map((item) =>
                      item.id === transient.layer.id ? transient.layer : item,
                    ),
                  };
                }

                return (
                  <div
                    className="relative"
                    key={block.id}
                    ref={(el) => {
                      blockContainerRefs.current[block.id] = el;
                    }}
                  >
                    {renderedCanvas ? (
                      <div
                        className="relative"
                        onPointerCancel={cancelStagePointer}
                        onPointerMove={handleStagePointerMove}
                        onPointerUp={finishStagePointer}
                        ref={(el) => {
                          blockStageRefs.current[block.id] = el;
                        }}
                      >
                        <StudioCanvas
                          block={renderedCanvas}
                          content={content}
                          interactive
                          isFirstBlock={index === 0}
                          onBringForward={(id) =>
                            moveLayerOrder(id, 1, block.id)
                          }
                          onBringToFront={(id) =>
                            setLayerOrder(
                              id,
                              renderedCanvas.layers.length - 1,
                              block.id,
                            )
                          }
                          onClearSelection={() => clearLayerSelection(block.id)}
                          onDeleteLayer={(id) => deleteLayer(id, block.id)}
                          onDuplicateLayer={(id) =>
                            duplicateLayer(id, block.id)
                          }
                          onLayerDoubleClick={(layer) => {
                            setBlockId(block.id);
                            if (layer.kind === "text") {
                              setSelectedId(layer.id);
                              setMobileSheetOpen(true);
                              window.setTimeout(() => {
                                inlineInputRef.current?.focus();
                                inlineInputRef.current?.select();
                              }, 30);
                            }
                          }}
                          onSelect={(id) => {
                            setBlockId(block.id);
                            setSelectedId(id);
                            setMobileSheetOpen(true);
                          }}
                          onSendBackward={(id) =>
                            moveLayerOrder(id, -1, block.id)
                          }
                          onSendToBack={(id) => setLayerOrder(id, 0, block.id)}
                          onSetLayerOrder={(id, orderIndex) =>
                            setLayerOrder(id, orderIndex, block.id)
                          }
                          onStartDrag={(event, layer) =>
                            startDragSession(event, layer, block.id)
                          }
                          onStartResize={(event, layer, corner) =>
                            startResizeSession(event, layer, corner, block.id)
                          }
                          onStartRotate={(event, layer) =>
                            startRotateSession(event, layer, block.id)
                          }
                          onToggleLock={(id) => toggleLayerLock(id, block.id)}
                          replaySignal={replaySignal}
                          sections={sections}
                          selectedId={isBlockActive ? selectedId : undefined}
                          snapGuides={isBlockActive ? snapGuides : undefined}
                        />
                        <div
                          aria-label="Kéo lên hoặc xuống để chỉnh chiều dài thiệp"
                          className="group/height relative z-20 flex h-8 cursor-ns-resize touch-none select-none items-center justify-center gap-2 border-t border-sage-200/80 bg-[#faf8f4] text-[11px] font-medium text-sage-800 transition hover:bg-sage-100"
                          onPointerCancel={cancelHeightResize}
                          onPointerDown={(event) =>
                            startHeightResize(event, renderedCanvas)
                          }
                          onPointerMove={moveHeightResize}
                          onPointerUp={finishHeightResize}
                          title="Kéo xuống để kéo dài, kéo lên để thu ngắn chiều dài thiệp"
                        >
                          <span className="h-1 w-10 rounded-full bg-sage-400 transition group-hover/height:w-14 group-hover/height:bg-sage-700" />
                          <span className="text-[10px] text-sage-950/65">
                            Kéo dài / ngắn (
                            {getBlockHeightRatio(renderedCanvas).toFixed(2)}x)
                          </span>
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              })}
              </div>
            </div>
          </div>
    </div>
  );

  const inspectorContent = (
    <>
      {selectedLayer ? (
            <div
              className="space-y-4"
              key={`inspector-layer-${selectedLayer.id}-${selectedLayer.kind}`}
            >
              <div className="flex items-center justify-between border-b border-sage-100 pb-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-sage-700">
                    Đang chỉnh sửa
                  </p>
                  <h2 className="text-sm font-bold text-sage-950">
                    {selectedLayer.kind === "text"
                      ? "Văn bản"
                      : selectedLayer.kind === "image"
                        ? "Hình ảnh"
                        : selectedLayer.kind === "sticker"
                          ? "Đồ họa / Sticker"
                          : selectedLayer.kind === "shape"
                            ? "Hình dạng"
                            : selectedLayer.kind === "calendar"
                              ? "Lịch ngày tiệc"
                              : selectedLayer.kind === "countdown"
                                ? "Đồng hồ đếm ngược"
                                : selectedLayer.kind === "details"
                                  ? "Khối Thông tin tiệc"
                                  : selectedLayer.kind === "map"
                                    ? "Bản đồ Google Maps"
                                    : selectedLayer.kind === "particles"
                                      ? "Hiệu ứng hạt"
                                      : "Khối Phản hồi khách mời"}
                  </h2>
                </div>
                {isFreeWidgetsLocked && isWidgetLayerKind(selectedLayer.kind) ? (
                  <span className="rounded-lg bg-amber-100 px-2 py-1 text-[10px] font-semibold text-amber-900">
                    Cố định (Free)
                  </span>
                ) : (
                  <button
                    className="rounded-lg bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
                    onClick={() => deleteLayer(selectedLayer.id)}
                    type="button"
                  >
                    Xóa
                  </button>
                )}
              </div>
              {isFreeWidgetsLocked && isWidgetLayerKind(selectedLayer.kind) ? (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                  <p className="font-semibold">
                    Tiện ích mặc định được giữ nguyên ở gói Free
                  </p>
                  <p className="mt-1 text-[11px] leading-4 text-amber-900/80">
                    Bạn vẫn có thể sửa ngày giờ, địa điểm trong Cài đặt chung. Nâng cấp Basic hoặc Pro để đổi kiểu dáng và vị trí khối tiện ích.
                  </p>
                  <Link
                    className="mt-2 inline-flex rounded-full bg-sage-800 px-3 py-1 text-[11px] font-semibold text-white hover:bg-sage-900"
                    href="/thanh-toan?goi=basic"
                  >
                    Nâng cấp gói
                  </Link>
                </div>
              ) : null}

              {/* TEXT INSPECTOR */}
              {selectedLayer.kind === "text" ? (
                <div className="space-y-3.5">
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold text-sage-900">
                      Nội dung chữ
                    </span>
                    <textarea
                      className="min-h-20 w-full rounded-xl border border-sage-200 px-3 py-2 text-sm text-sage-950 outline-none focus:border-sage-600 focus:ring-2 focus:ring-sage-100"
                      onChange={(e) => {
                        const val = e.target.value;
                        if (selectedLayer.field) {
                          onContent(selectedLayer.field, val);
                        } else {
                          updateLayer({ ...selectedLayer, text: val });
                        }
                      }}
                      ref={inlineInputRef}
                      value={
                        (selectedLayer.field
                          ? content[selectedLayer.field]
                          : selectedLayer.text) ?? ""
                      }
                    />
                  </label>

                  <div className="relative">
                    <span className="mb-1.5 block text-xs font-semibold text-sage-900">
                      Liên kết dữ liệu thiệp
                    </span>
                    <button
                      aria-expanded={fieldMenuOpen}
                      className={`flex min-h-10 w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition ${
                        fieldMenuOpen
                          ? "border-sage-600 bg-white ring-2 ring-sage-100"
                          : "border-sage-200 bg-sage-50/40 hover:border-sage-300 hover:bg-white"
                      }`}
                      onClick={() => setFieldMenuOpen((prev) => !prev)}
                      type="button"
                    >
                      <span className="truncate font-medium text-sage-950">
                        {FIELD_LABELS.find(
                          (item) => item.id === (selectedLayer.field ?? ""),
                        )?.label ?? "Chữ tự do (không đồng bộ)"}
                      </span>
                      <svg
                        aria-hidden="true"
                        className={`size-3.5 shrink-0 text-sage-600 transition-transform duration-200 ${
                          fieldMenuOpen ? "rotate-180 text-sage-900" : ""
                        }`}
                        fill="none"
                        viewBox="0 0 16 16"
                      >
                        <path
                          d="M4 6l4 4 4-4"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.75"
                        />
                      </svg>
                    </button>

                    {fieldMenuOpen ? (
                      <>
                        <div
                          aria-hidden="true"
                          className="fixed inset-0 z-20"
                          onClick={() => setFieldMenuOpen(false)}
                        />
                        <div className="absolute left-0 right-0 top-full z-30 mt-1.5 overflow-hidden rounded-2xl border border-sage-200/90 bg-white p-1.5 shadow-[0_16px_38px_rgba(22,38,32,0.14)]">
                          <div className="space-y-0.5">
                            {FIELD_LABELS.map((item) => {
                              const active =
                                (selectedLayer.field ?? "") === item.id;
                              return (
                                <button
                                  className={`flex w-full items-start justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition ${
                                    active
                                      ? "bg-sage-800 text-white"
                                      : "text-sage-950 hover:bg-sage-50"
                                  }`}
                                  key={item.label}
                                  onClick={() => {
                                    const field = (item.id || undefined) as
                                      | InvitationTextField
                                      | undefined;
                                    updateLayer({
                                      ...selectedLayer,
                                      field,
                                      text: field
                                        ? content[field] || selectedLayer.text
                                        : content[
                                            selectedLayer.field ?? "headline"
                                          ] || selectedLayer.text,
                                    });
                                    setFieldMenuOpen(false);
                                  }}
                                  type="button"
                                >
                                  <span className="min-w-0">
                                    <span className="block truncate text-xs font-semibold">
                                      {item.label}
                                    </span>
                                    <span
                                      className={`mt-0.5 block truncate text-[10px] ${
                                        active
                                          ? "text-white/75"
                                          : "text-sage-950/55"
                                      }`}
                                    >
                                      {item.hint}
                                    </span>
                                  </span>
                                  {active ? (
                                    <span className="mt-0.5 shrink-0 text-xs font-bold">
                                      ✓
                                    </span>
                                  ) : null}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </>
                    ) : null}
                  </div>

                  <div>
                    <span className="mb-1.5 block text-xs font-semibold text-sage-900">
                      Kiểu chữ ({fontOptions.length} mẫu)
                    </span>
                    <div className="grid max-h-60 grid-cols-2 gap-1.5 overflow-y-auto pr-0.5">
                      {fontOptions.map((font) => {
                        const active = (selectedLayer.font ?? "playful") === font.id;
                        return (
                          <button
                            className={`rounded-xl border px-2.5 py-2 text-left transition ${
                              active
                                ? "border-sage-700 bg-sage-50 ring-1 ring-sage-600"
                                : "border-sage-200 bg-white hover:bg-sage-50/70"
                            }`}
                            key={font.id}
                            onClick={() =>
                              updateLayer({
                                ...selectedLayer,
                                font: font.id as FontId,
                              })
                            }
                            type="button"
                          >
                            <span
                              className="block truncate text-sm font-semibold text-sage-950"
                              style={{ fontFamily: font.fontFamily }}
                            >
                              Chúc mừng
                            </span>
                            <span className="block truncate text-[10px] text-sage-950/60">
                              {font.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-5 gap-1.5">
                    {(
                      [
                        ["left", "Trái"],
                        ["center", "Giữa"],
                        ["right", "Phải"],
                      ] as const
                    ).map(([align, label]) => (
                      <button
                        className={`rounded-lg border py-1.5 text-xs font-semibold ${
                          (selectedLayer.align ?? "center") === align
                            ? "border-sage-700 bg-sage-700 text-white"
                            : "border-sage-200 bg-white text-sage-900"
                        }`}
                        key={align}
                        onClick={() => updateLayer({ ...selectedLayer, align })}
                        type="button"
                      >
                        {label}
                      </button>
                    ))}
                    <button
                      className={`rounded-lg border py-1.5 text-xs font-bold ${
                        selectedLayer.bold !== false
                          ? "border-sage-700 bg-sage-100 text-sage-950"
                          : "border-sage-200 bg-white text-sage-700"
                      }`}
                      onClick={() =>
                        updateLayer({
                          ...selectedLayer,
                          bold: selectedLayer.bold === false,
                        })
                      }
                      type="button"
                    >
                      B
                    </button>
                    <button
                      className={`rounded-lg border py-1.5 text-xs italic font-semibold ${
                        selectedLayer.italic
                          ? "border-sage-700 bg-sage-100 text-sage-950"
                          : "border-sage-200 bg-white text-sage-700"
                      }`}
                      onClick={() =>
                        updateLayer({
                          ...selectedLayer,
                          italic: !selectedLayer.italic,
                        })
                      }
                      type="button"
                    >
                      I
                    </button>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-sage-900">
                      <span>Màu chữ</span>
                      <input
                        className="size-6 cursor-pointer rounded border border-sage-200"
                        onChange={(e) =>
                          updateLayer({ ...selectedLayer, color: e.target.value })
                        }
                        type="color"
                        value={
                          (selectedLayer.color ?? "").startsWith("#")
                            ? selectedLayer.color
                            : "#111827"
                        }
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {STUDIO_COLOR_SWATCHES.map((hex) => (
                        <button
                          className={`size-6 rounded-full border ${
                            selectedLayer.color === hex
                              ? "border-sage-900 ring-2 ring-sage-400"
                              : "border-sage-200"
                          }`}
                          key={hex}
                          onClick={() =>
                            updateLayer({ ...selectedLayer, color: hex })
                          }
                          style={{ backgroundColor: hex }}
                          type="button"
                        />
                      ))}
                    </div>
                  </div>

                  <label className="block">
                    <div className="mb-1 flex justify-between text-xs font-semibold text-sage-900">
                      <span>Cỡ chữ</span>
                      <span>{selectedLayer.size}</span>
                    </div>
                    <input
                      className="w-full accent-sage-700"
                      max="16"
                      min="2.5"
                      onChange={(e) =>
                        updateLayer({
                          ...selectedLayer,
                          size: Number(e.target.value),
                        })
                      }
                      step="0.2"
                      type="range"
                      value={selectedLayer.size ?? 4}
                    />
                  </label>
                </div>
              ) : null}

              {/* IMAGE INSPECTOR */}
              {selectedLayer.kind === "image" ? (
                <div className="space-y-3.5">
                  <label className="flex min-h-10 w-full cursor-pointer items-center justify-center rounded-xl bg-sage-700 px-3 text-xs font-semibold text-white hover:bg-sage-800">
                    <span>Đổi ảnh từ thiết bị</span>
                    <input
                      accept="image/*"
                      className="sr-only"
                      disabled={uploading}
                      key={`image-file-${selectedLayer.id}`}
                      onChange={(e) => handleFileUpload(e, "replace")}
                      type="file"
                    />
                  </label>

                  <button
                    className="flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-sage-200 bg-[#faf8f4] px-3 text-xs font-semibold text-sage-950 transition hover:border-sage-400 hover:bg-white"
                    onClick={() => setCropModalOpen(true)}
                    type="button"
                  >
                    <svg
                      aria-hidden="true"
                      className="size-3.5 text-sage-800"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path d="M6 2v14a2 2 0 0 0 2 2h14" />
                      <path d="M18 22V8a2 2 0 0 0-2-2H2" />
                    </svg>
                    <span>Cắt ảnh</span>
                  </button>

                  <div>
                    <p className="mb-1.5 text-xs font-semibold text-sage-900">
                      Kiểu khung / bo góc
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {IMAGE_RADIUS_OPTIONS.map((opt) => (
                        <button
                          className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                            (selectedLayer.radius ?? "rounded") === opt.id
                              ? "border-sage-700 bg-sage-700 text-white"
                              : "border-sage-200 bg-white text-sage-900"
                          }`}
                          key={opt.id}
                          onClick={() =>
                            updateLayer({ ...selectedLayer, radius: opt.id })
                          }
                          type="button"
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs font-semibold text-sage-900">
                    <span>Viền ảnh</span>
                    <div className="flex items-center gap-2">
                      <input
                        className="size-6 cursor-pointer rounded border border-sage-200"
                        onChange={(e) =>
                          updateLayer({
                            ...selectedLayer,
                            frameColor: e.target.value,
                          })
                        }
                        type="color"
                        value={selectedLayer.frameColor || "#ffffff"}
                      />
                      {selectedLayer.frameColor ? (
                        <button
                          className="rounded-lg border border-sage-200 px-2 py-1 text-[11px]"
                          onClick={() =>
                            updateLayer({
                              ...selectedLayer,
                              frameColor: undefined,
                            })
                          }
                          type="button"
                        >
                          Bỏ viền
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              ) : null}

              {/* STICKER INSPECTOR */}
              {selectedLayer.kind === "sticker" ? (
                selectedLayer.stickerId in EXTERNAL_SVG_STICKER_SRCS ? (
                  <div className="rounded-xl border border-sage-100 bg-[#faf8f4] px-3 py-2.5 text-xs text-sage-950/75">
                    Mẫu đồ họa nhiều màu nguyên bản. Bạn có thể kéo thả,
                    xoay góc hoặc thêm viền &amp; đổ bóng bên dưới.
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-sage-900">
                      <span>Màu sticker</span>
                      <input
                        className="size-7 cursor-pointer rounded border border-sage-200"
                        onChange={(e) =>
                          updateLayer({ ...selectedLayer, color: e.target.value })
                        }
                        type="color"
                        value={selectedLayer.color || "#e16b8c"}
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {STUDIO_COLOR_SWATCHES.map((hex) => (
                        <button
                          className={`size-6 rounded-full border ${
                            selectedLayer.color === hex
                              ? "border-sage-900 ring-2 ring-sage-400"
                              : "border-sage-200"
                          }`}
                          key={hex}
                          onClick={() =>
                            updateLayer({ ...selectedLayer, color: hex })
                          }
                          style={{ backgroundColor: hex }}
                          type="button"
                        />
                      ))}
                    </div>
                  </div>
                )
              ) : null}

              {/* SHAPE INSPECTOR */}
              {selectedLayer.kind === "shape" ? (
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-sage-900">
                    <span>Màu nền hình</span>
                    <input
                      className="size-7 cursor-pointer rounded border border-sage-200"
                      onChange={(e) =>
                        updateLayer({ ...selectedLayer, fill: e.target.value })
                      }
                      type="color"
                      value={
                        (selectedLayer.fill ?? "").startsWith("#")
                          ? selectedLayer.fill
                          : "#ffffff"
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold text-sage-900">
                    <span>Màu viền</span>
                    <input
                      className="size-7 cursor-pointer rounded border border-sage-200"
                      onChange={(e) =>
                        updateLayer({
                          ...selectedLayer,
                          stroke: e.target.value,
                        })
                      }
                      type="color"
                      value={selectedLayer.stroke || "#c6dacd"}
                    />
                  </div>
                  <label className="block">
                    <div className="mb-1 flex justify-between text-xs font-semibold text-sage-900">
                      <span>Độ dày viền</span>
                      <span>{selectedLayer.strokeWidth ?? 1.5}px</span>
                    </div>
                    <input
                      className="w-full accent-sage-700"
                      max="6"
                      min="0"
                      onChange={(e) =>
                        updateLayer({
                          ...selectedLayer,
                          strokeWidth: Number(e.target.value),
                        })
                      }
                      step="0.5"
                      type="range"
                      value={selectedLayer.strokeWidth ?? 1.5}
                    />
                  </label>
                </div>
              ) : null}

              {/* CALENDAR INSPECTOR (matches reference screenshot 2) */}
              {selectedLayer.kind === "calendar" ? (
                <div className="space-y-3.5">
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold text-sage-900">
                      Ngày
                    </span>
                    <input
                      className="min-h-10 w-full rounded-xl border border-sage-200 px-3 text-xs text-sage-950"
                      onChange={(e) => {
                        onContent("date", e.target.value);
                        updateLayer({
                          ...selectedLayer,
                          customDate: e.target.value,
                        });
                      }}
                      type="date"
                      value={selectedLayer.customDate || content.date || "2026-12-20"}
                    />
                  </label>

                  <div>
                    <p className="mb-1.5 text-xs font-semibold text-sage-900">
                      Giao diện
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {CALENDAR_STYLES.map((st) => (
                        <button
                          className={`rounded-xl border py-2 text-xs font-medium transition ${
                            selectedLayer.style === st.id
                              ? "border-sage-700 bg-sage-700 text-white"
                              : "border-sage-200 bg-white text-sage-900 hover:bg-sage-50"
                          }`}
                          key={st.id}
                          onClick={() =>
                            updateLayer({ ...selectedLayer, style: st.id })
                          }
                          type="button"
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="mb-1.5 text-xs font-semibold text-sage-900">
                      Biểu tượng ngày chọn
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {CALENDAR_MARKERS.map((mk) => (
                        <button
                          className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                            selectedLayer.marker === mk.id
                              ? "border-sage-700 bg-sage-100 text-sage-950"
                              : "border-sage-200 bg-white text-sage-800 hover:bg-sage-50"
                          }`}
                          key={mk.id}
                          onClick={() =>
                            updateLayer({ ...selectedLayer, marker: mk.id })
                          }
                          type="button"
                        >
                          {mk.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="block">
                    <div className="mb-1 flex justify-between text-xs font-semibold text-sage-900">
                      <span>Cỡ biểu tượng</span>
                      <span>{selectedLayer.markerScale ?? 100}%</span>
                    </div>
                    <input
                      className="w-full accent-sage-700"
                      max="140"
                      min="70"
                      onChange={(e) =>
                        updateLayer({
                          ...selectedLayer,
                          markerScale: Number(e.target.value),
                        })
                      }
                      type="range"
                      value={selectedLayer.markerScale ?? 100}
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex items-center justify-between rounded-xl border border-sage-100 px-2.5 py-1.5 text-xs">
                      <span>Màu nhấn</span>
                      <input
                        className="size-6 cursor-pointer"
                        onChange={(e) =>
                          updateLayer({
                            ...selectedLayer,
                            accentColor: e.target.value,
                          })
                        }
                        type="color"
                        value={selectedLayer.accentColor || "#cf6f4d"}
                      />
                    </label>
                    <label className="flex items-center justify-between rounded-xl border border-sage-100 px-2.5 py-1.5 text-xs">
                      <span>Màu chữ</span>
                      <input
                        className="size-6 cursor-pointer"
                        onChange={(e) =>
                          updateLayer({
                            ...selectedLayer,
                            textColor: e.target.value,
                          })
                        }
                        type="color"
                        value={selectedLayer.textColor || "#162620"}
                      />
                    </label>
                  </div>
                </div>
              ) : null}

              {/* COUNTDOWN / DETAILS / RSVP / MAP INSPECTOR */}
              {selectedLayer.kind === "countdown" ||
              selectedLayer.kind === "details" ||
              selectedLayer.kind === "map" ||
              selectedLayer.kind === "rsvp" ? (
                <div className="space-y-3">
                  {selectedLayer.kind === "countdown" ? (
                    <div className="space-y-3" key={`countdown-inspector-${selectedLayer.id}`}>
                      <div className="grid grid-cols-2 gap-2">
                        <label className="block">
                          <span className="mb-1 block text-xs font-semibold text-sage-900">
                            Ngày tiệc
                          </span>
                          <input
                            className="min-h-10 w-full rounded-xl border border-sage-200 px-2.5 text-xs text-sage-950"
                            onChange={(e) => onContent("date", e.target.value)}
                            type="date"
                            value={content.date ?? ""}
                          />
                        </label>
                        <label className="block">
                          <span className="mb-1 block text-xs font-semibold text-sage-900">
                            Giờ tiệc
                          </span>
                          <input
                            className="min-h-10 w-full rounded-xl border border-sage-200 px-2.5 text-xs text-sage-950"
                            onChange={(e) => onContent("time", e.target.value)}
                            type="time"
                            value={content.time ?? ""}
                          />
                        </label>
                      </div>

                      <div>
                        <p className="mb-1.5 text-xs font-semibold text-sage-900">
                          Giao diện đếm ngược
                        </p>
                        <div className="grid grid-cols-2 gap-1.5">
                          {COUNTDOWN_STYLES.map((st) => (
                            <button
                              className={`rounded-xl border py-2 text-xs font-medium transition ${
                                (selectedLayer.style ?? "default") === st.id
                                  ? "border-sage-700 bg-sage-700 text-white"
                                  : "border-sage-200 bg-white text-sage-900 hover:bg-sage-50"
                              }`}
                              key={st.id}
                              onClick={() =>
                                updateLayer({ ...selectedLayer, style: st.id })
                              }
                              type="button"
                            >
                              {st.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : null}


                  {selectedLayer.kind === "details" ? (
                    <div className="space-y-2.5" key={`details-inspector-${selectedLayer.id}`}>
                      <div className="grid grid-cols-2 gap-2">
                        <label className="block">
                          <span className="mb-1 block text-xs font-semibold text-sage-900">
                            Ngày tiệc
                          </span>
                          <input
                            className="min-h-10 w-full rounded-xl border border-sage-200 px-2.5 text-xs text-sage-950"
                            onChange={(e) => onContent("date", e.target.value)}
                            type="date"
                            value={content.date ?? ""}
                          />
                        </label>
                        <label className="block">
                          <span className="mb-1 block text-xs font-semibold text-sage-900">
                            Giờ tiệc
                          </span>
                          <input
                            className="min-h-10 w-full rounded-xl border border-sage-200 px-2.5 text-xs text-sage-950"
                            onChange={(e) => onContent("time", e.target.value)}
                            type="time"
                            value={content.time ?? ""}
                          />
                        </label>
                      </div>

                      <label className="block">
                        <span className="mb-1 block text-xs font-semibold text-sage-900">
                          Địa điểm tổ chức
                        </span>
                        <input
                          className="min-h-10 w-full rounded-xl border border-sage-200 px-3 text-xs text-sage-950"
                          onChange={(e) => onContent("venue", e.target.value)}
                          placeholder="Ví dụ: Nhà hàng Hoa Hồng, Q.1, TP.HCM"
                          type="text"
                          value={content.venue ?? ""}
                        />
                      </label>

                      <label className="block">
                        <span className="mb-1 block text-xs font-semibold text-sage-900">
                          Lời mời / lời chúc
                        </span>
                        <textarea
                          className="min-h-20 w-full rounded-xl border border-sage-200 px-3 py-2 text-xs text-sage-950"
                          onChange={(e) => onContent("message", e.target.value)}
                          placeholder="Thân mời bạn đến chung vui..."
                          value={content.message ?? ""}
                        />
                      </label>

                      <label className="block">
                        <span className="mb-1 block text-xs font-semibold text-sage-900">
                          Link Google Maps (tùy chọn)
                        </span>
                        <input
                          className="min-h-10 w-full rounded-xl border border-sage-200 px-3 text-xs text-sage-950"
                          onChange={(e) => onContent("mapUrl", e.target.value)}
                          placeholder="Dán link maps hoặc bỏ trống để tự tìm theo địa điểm"
                          type="url"
                          value={content.mapUrl ?? ""}
                        />
                      </label>

                      <div className="space-y-1.5 rounded-xl border border-sage-100 bg-sage-50/60 px-3 py-2">
                        <label className="flex items-center justify-between text-xs font-medium text-sage-950">
                          <span>Hiện lời mời / lời chúc</span>
                          <input
                            checked={sections.showMessage}
                            className="size-4 accent-sage-700"
                            onChange={() => onToggleSection("showMessage")}
                            type="checkbox"
                          />
                        </label>
                        <label className="flex items-center justify-between text-xs font-medium text-sage-950">
                          <span>Hiện nút chỉ đường Maps</span>
                          <input
                            checked={sections.showVenueMap}
                            className="size-4 accent-sage-700"
                            onChange={() => onToggleSection("showVenueMap")}
                            type="checkbox"
                          />
                        </label>
                      </div>

                      <div>
                        <p className="mb-1.5 text-xs font-semibold text-sage-900">
                          Giao diện thông tin tiệc
                        </p>
                        <div className="grid grid-cols-2 gap-1.5">
                          {DETAILS_STYLES.map((st) => (
                            <button
                              className={`rounded-xl border py-2 text-xs font-medium transition ${
                                (selectedLayer.style ?? "default") === st.id
                                  ? "border-sage-700 bg-sage-700 text-white"
                                  : "border-sage-200 bg-white text-sage-900 hover:bg-sage-50"
                              }`}
                              key={st.id}
                              onClick={() =>
                                updateLayer({ ...selectedLayer, style: st.id })
                              }
                              type="button"
                            >
                              {st.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : null}


                  {selectedLayer.kind === "map" ? (
                    <div className="space-y-2.5">
                      <label className="block">
                        <span className="mb-1 block text-xs font-semibold text-sage-900">
                          Địa điểm tổ chức
                        </span>
                        <input
                          className="min-h-10 w-full rounded-xl border border-sage-200 px-3 text-xs text-sage-950"
                          onChange={(e) => onContent("venue", e.target.value)}
                          placeholder="Ví dụ: Nhà hàng Hoa Hồng, Q.1, TP.HCM"
                          type="text"
                          value={content.venue ?? ""}
                        />
                      </label>
                      <label className="block">
                        <span className="mb-1 block text-xs font-semibold text-sage-900">
                          Link Google Maps (tùy chọn)
                        </span>
                        <input
                          className="min-h-10 w-full rounded-xl border border-sage-200 px-3 text-xs text-sage-950"
                          onChange={(e) => onContent("mapUrl", e.target.value)}
                          placeholder="Dán link maps hoặc bỏ trống để tự tìm theo địa điểm"
                          type="url"
                          value={content.mapUrl ?? ""}
                        />
                      </label>
                      <label className="flex items-center justify-between rounded-xl border border-sage-100 bg-sage-50/60 px-3 py-2 text-xs font-medium text-sage-950">
                        <span>Hiện bản đồ khi gửi khách</span>
                        <input
                          checked={sections.showVenueMap}
                          className="size-4 accent-sage-700"
                          onChange={() => onToggleSection("showVenueMap")}
                          type="checkbox"
                        />
                      </label>

                      <div>
                        <p className="mb-1.5 text-xs font-semibold text-sage-900">
                          Giao diện bản đồ
                        </p>
                        <div className="grid grid-cols-2 gap-1.5">
                          {MAP_STYLES.map((st) => (
                            <button
                              className={`rounded-xl border py-2 text-xs font-medium transition ${
                                (selectedLayer.style ?? "default") === st.id
                                  ? "border-sage-700 bg-sage-700 text-white"
                                  : "border-sage-200 bg-white text-sage-900 hover:bg-sage-50"
                              }`}
                              key={st.id}
                              onClick={() =>
                                updateLayer({ ...selectedLayer, style: st.id })
                              }
                              type="button"
                            >
                              {st.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : null}


                  {selectedLayer.kind === "rsvp" ? (
                    <div className="space-y-2.5">
                      <label className="flex items-center justify-between rounded-xl border border-sage-100 bg-sage-50/60 px-3 py-2 text-xs font-medium text-sage-950">
                        <span>Hiện khung phản hồi khi gửi khách</span>
                        <input
                          checked={sections.showRsvp}
                          className="size-4 accent-sage-700"
                          disabled={isFreeWidgetsLocked}
                          onChange={() => onToggleSection("showRsvp")}
                          type="checkbox"
                        />
                      </label>

                      <div>
                        <p className="mb-1.5 text-xs font-semibold text-sage-900">
                          Giao diện khối phản hồi
                        </p>
                        <div className="grid grid-cols-2 gap-1.5">
                          {RSVP_STYLES.map((st) => (
                            <button
                              className={`rounded-xl border py-2 text-xs font-medium transition ${
                                (selectedLayer.style ?? "default") === st.id
                                  ? "border-sage-700 bg-sage-700 text-white"
                                  : "border-sage-200 bg-white text-sage-900 hover:bg-sage-50"
                              }`}
                              key={st.id}
                              onClick={() =>
                                updateLayer({ ...selectedLayer, style: st.id })
                              }
                              type="button"
                            >
                              {st.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : null}

                  <div className="grid grid-cols-3 gap-1.5">
                    <label className="flex flex-col items-center gap-1 rounded-xl border border-sage-100 p-2 text-[11px]">
                      <span>Màu nhấn</span>
                      <input
                        className="size-6 cursor-pointer"
                        onChange={(e) =>
                          updateLayer({
                            ...selectedLayer,
                            accentColor: e.target.value,
                          })
                        }
                        type="color"
                        value={selectedLayer.accentColor || "#2f5543"}
                      />
                    </label>
                    <label className="flex flex-col items-center gap-1 rounded-xl border border-sage-100 p-2 text-[11px]">
                      <span>Màu chữ</span>
                      <input
                        className="size-6 cursor-pointer"
                        onChange={(e) =>
                          updateLayer({
                            ...selectedLayer,
                            textColor: e.target.value,
                          })
                        }
                        type="color"
                        value={selectedLayer.textColor || "#162620"}
                      />
                    </label>
                    <label className="flex flex-col items-center gap-1 rounded-xl border border-sage-100 p-2 text-[11px]">
                      <span>Màu nền</span>
                      <input
                        className="size-6 cursor-pointer"
                        onChange={(e) =>
                          updateLayer({
                            ...selectedLayer,
                            bgColor: e.target.value,
                          })
                        }
                        type="color"
                        value={
                          (selectedLayer.bgColor ?? "").startsWith("#")
                            ? selectedLayer.bgColor
                            : "#ffffff"
                        }
                      />
                    </label>
                  </div>
                </div>
              ) : null}

              {/* PARTICLES INSPECTOR */}
              {selectedLayer.kind === "particles" ? (
                isEffectsLocked ? (
                  <div className="space-y-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                    <p className="font-semibold">
                      🔒 Hiệu ứng hạt thuộc gói Basic / Pro
                    </p>
                    <p className="leading-5 text-amber-900/90">
                      Gói Free không hỗ trợ xuất bản thiệp có hiệu ứng hạt. Bạn có thể nâng cấp gói hoặc gỡ hiệu ứng này (khi bấm Lưu, hệ thống cũng sẽ hỏi lại).
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <Link
                        className="inline-flex min-h-8 items-center justify-center rounded-full bg-peach-500 px-3 py-1 font-semibold text-white hover:bg-peach-600"
                        href="/bang-gia"
                      >
                        Nâng cấp gói
                      </Link>
                      <button
                        className="inline-flex min-h-8 cursor-pointer items-center justify-center rounded-full border border-amber-300 bg-white px-3 py-1 font-semibold text-amber-950 hover:bg-amber-100"
                        onClick={() => deleteLayer(selectedLayer.id)}
                        type="button"
                      >
                        Gỡ hiệu ứng hạt
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                  <div>
                    <p className="mb-1.5 text-xs font-semibold text-sage-900">
                      Kiểu hiệu ứng hạt
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {PARTICLE_PRESETS.map((p) => (
                        <button
                          className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-medium transition ${
                            selectedLayer.preset === p.id
                              ? "border-sage-700 bg-sage-700 text-white"
                              : "border-sage-200 bg-white text-sage-900 hover:bg-sage-50"
                          }`}
                          key={p.id}
                          onClick={() =>
                            updateLayer({
                              ...selectedLayer,
                              color: p.defaultColor,
                              preset: p.id,
                            })
                          }
                          type="button"
                        >
                          <span>{p.icon}</span>
                          <span>{p.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="text-xs font-semibold text-sage-900">
                        Màu sắc hạt
                      </span>
                      <input
                        className="size-6 cursor-pointer rounded border border-sage-200"
                        onChange={(e) =>
                          updateLayer({
                            ...selectedLayer,
                            color: e.target.value,
                            multicolor: false,
                          })
                        }
                        type="color"
                        value={
                          (selectedLayer.color ?? "").startsWith("#")
                            ? selectedLayer.color
                            : "#eab308"
                        }
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {STUDIO_COLOR_SWATCHES.map((swatch) => (
                        <button
                          aria-label={`Chọn màu ${swatch}`}
                          className={`size-6 rounded-full border ${
                            !selectedLayer.multicolor &&
                            selectedLayer.color === swatch
                              ? "border-sage-950 ring-2 ring-sage-400"
                              : "border-sage-200"
                          }`}
                          key={swatch}
                          onClick={() =>
                            updateLayer({
                              ...selectedLayer,
                              color: swatch,
                              multicolor: false,
                            })
                          }
                          style={{ backgroundColor: swatch }}
                          type="button"
                        />
                      ))}
                    </div>
                    <label className="mt-2 flex items-center justify-between rounded-xl border border-sage-100 bg-sage-50/60 px-3 py-2 text-xs font-medium text-sage-950">
                      <span>Phối nhiều màu lễ hội</span>
                      <input
                        checked={Boolean(selectedLayer.multicolor)}
                        className="size-4 accent-sage-700"
                        onChange={() =>
                          updateLayer({
                            ...selectedLayer,
                            multicolor: !selectedLayer.multicolor,
                          })
                        }
                        type="checkbox"
                      />
                    </label>
                  </div>

                  <div>
                    <p className="mb-1.5 text-xs font-semibold text-sage-900">
                      Mật độ hạt
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {PARTICLE_DENSITY_OPTIONS.map((opt) => (
                        <button
                          className={`rounded-lg border py-1.5 text-xs font-medium transition ${
                            selectedLayer.density === opt.id
                              ? "border-sage-700 bg-sage-700 text-white"
                              : "border-sage-200 bg-white text-sage-900 hover:bg-sage-50"
                          }`}
                          key={opt.id}
                          onClick={() =>
                            updateLayer({ ...selectedLayer, density: opt.id })
                          }
                          type="button"
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="mb-1.5 text-xs font-semibold text-sage-900">
                      Tốc độ bay / rơi
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {LAYER_ANIMATION_SPEEDS.map((sp) => (
                        <button
                          className={`rounded-lg border py-1.5 text-xs font-medium transition ${
                            selectedLayer.speed === sp.id
                              ? "border-sage-700 bg-sage-700 text-white"
                              : "border-sage-200 bg-white text-sage-900 hover:bg-sage-50"
                          }`}
                          key={sp.id}
                          onClick={() =>
                            updateLayer({ ...selectedLayer, speed: sp.id })
                          }
                          type="button"
                        >
                          {sp.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="mb-1.5 text-xs font-semibold text-sage-900">
                      Kích cỡ hạt
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {PARTICLE_SIZE_OPTIONS.map((sz) => (
                        <button
                          className={`rounded-lg border py-1.5 text-xs font-medium transition ${
                            (selectedLayer.particleSize ?? "md") === sz.id
                              ? "border-sage-700 bg-sage-700 text-white"
                              : "border-sage-200 bg-white text-sage-900 hover:bg-sage-50"
                          }`}
                          key={sz.id}
                          onClick={() =>
                            updateLayer({
                              ...selectedLayer,
                              particleSize: sz.id,
                            })
                          }
                          type="button"
                        >
                          {sz.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                )
              ) : null}

              {/* COMMON TRANSFORM CONTROLS (Size / Position / Rotation / Opacity) */}
              <div className="space-y-3 border-t border-sage-100 pt-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-sage-700">
                  Vị trí &amp; Kích thước
                </p>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <label className="block">
                    <span className="text-sage-950/65">Rộng (%)</span>
                    <input
                      className="mt-1 w-full rounded-lg border border-sage-200 px-2 py-1.5"
                      max="130"
                      min="6"
                      onChange={(e) =>
                        updateLayer({
                          ...selectedLayer,
                          width: clamp(Number(e.target.value), 6, 130),
                        })
                      }
                      type="number"
                      value={Math.round(selectedLayer.width)}
                    />
                  </label>
                  <label className="block">
                    <span className="text-sage-950/65">Cao (%)</span>
                    <input
                      className="mt-1 w-full rounded-lg border border-sage-200 px-2 py-1.5"
                      max="130"
                      min="0.3"
                      onChange={(e) =>
                        updateLayer({
                          ...selectedLayer,
                          height: clamp(Number(e.target.value), 0.3, 130),
                        })
                      }
                      step="0.5"
                      type="number"
                      value={Number(selectedLayer.height.toFixed(1))}
                    />
                  </label>
                </div>

                <label className="block">
                  <div className="mb-1 flex justify-between text-xs font-semibold text-sage-900">
                    <span>Xoay góc</span>
                    <span>{selectedLayer.rotation ?? 0}°</span>
                  </div>
                  <input
                    className="w-full accent-sage-700"
                    max="180"
                    min="-180"
                    onChange={(e) =>
                      updateLayer({
                        ...selectedLayer,
                        rotation: Number(e.target.value),
                      })
                    }
                    type="range"
                    value={selectedLayer.rotation ?? 0}
                  />
                </label>

                <label className="block">
                  <div className="mb-1 flex justify-between text-xs font-semibold text-sage-900">
                    <span>Độ rõ (Opacity)</span>
                    <span>{Math.round((selectedLayer.opacity ?? 1) * 100)}%</span>
                  </div>
                  <input
                    className="w-full accent-sage-700"
                    max="1"
                    min="0.1"
                    onChange={(e) =>
                      updateLayer({
                        ...selectedLayer,
                        opacity: Number(e.target.value),
                      })
                    }
                    step="0.05"
                    type="range"
                    value={selectedLayer.opacity ?? 1}
                  />
                </label>

                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    className="rounded-lg border border-sage-200 py-1.5 text-[11px] font-semibold text-sage-900 hover:bg-sage-50"
                    onClick={() =>
                      updateLayer({
                        ...selectedLayer,
                        x: round1(50 - selectedLayer.width / 2),
                      })
                    }
                    type="button"
                  >
                    Căn giữa X
                  </button>
                  <button
                    className="rounded-lg border border-sage-200 py-1.5 text-[11px] font-semibold text-sage-900 hover:bg-sage-50"
                    onClick={() => duplicateLayer(selectedLayer.id)}
                    type="button"
                  >
                    Nhân bản
                  </button>
                  <button
                    className={`rounded-lg border py-1.5 text-[11px] font-semibold transition ${
                      selectedLayer.locked
                        ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
                        : "border-sage-200 text-sage-900 hover:bg-sage-50"
                    }`}
                    onClick={() => toggleLayerLock(selectedLayer.id)}
                    type="button"
                  >
                    {selectedLayer.locked ? "Mở khóa" : "Khóa vị trí"}
                  </button>
                </div>

                {canvasBlock ? (
                  <div className="grid grid-cols-4 gap-1">
                    <button
                      className="rounded-lg border border-sage-200 py-1 text-[11px] font-medium text-sage-900 hover:bg-sage-50"
                      onClick={() =>
                        setLayerOrder(
                          selectedLayer.id,
                          canvasBlock.layers.length - 1,
                        )
                      }
                      title="Đưa lên trên cùng"
                      type="button"
                    >
                      Trên cùng
                    </button>
                    <button
                      className="rounded-lg border border-sage-200 py-1 text-[11px] font-medium text-sage-900 hover:bg-sage-50"
                      onClick={() => moveLayerOrder(selectedLayer.id, 1)}
                      title="Đưa lên một lớp"
                      type="button"
                    >
                      Lên 1 lớp
                    </button>
                    <button
                      className="rounded-lg border border-sage-200 py-1 text-[11px] font-medium text-sage-900 hover:bg-sage-50"
                      onClick={() => moveLayerOrder(selectedLayer.id, -1)}
                      title="Đưa xuống một lớp"
                      type="button"
                    >
                      Xuống 1
                    </button>
                    <button
                      className="rounded-lg border border-sage-200 py-1 text-[11px] font-medium text-sage-900 hover:bg-sage-50"
                      onClick={() => setLayerOrder(selectedLayer.id, 0)}
                      title="Đưa xuống dưới cùng"
                      type="button"
                    >
                      Dưới cùng
                    </button>
                  </div>
                ) : null}

                  <button
                    className="w-full rounded-lg border border-sage-200 py-1.5 text-[11px] font-semibold text-sage-900 hover:bg-sage-50"
                    onClick={() => clearLayerSelection()}
                    type="button"
                  >
                    Xong ✓
                  </button>
                </div>

                {/* COLLAPSIBLE ACCORDION STYLING / ANIMATION / ACTION CARDS */}
                <div className="space-y-2.5 border-t border-sage-100 pt-3">
                  {/* 1. Đường viền */}
                  <div
                    data-inspector-card="border"
                    className={`overflow-hidden rounded-2xl border bg-white transition-all ${
                      openInspectorCard === "border"
                        ? "border-sage-300 shadow-[0_6px_18px_rgba(22,38,32,0.06)]"
                        : "border-sage-200/80 hover:border-sage-300"
                    }`}
                  >
                    <button
                      aria-expanded={openInspectorCard === "border"}
                      className={`flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-semibold text-sage-950 transition ${
                        openInspectorCard === "border"
                          ? "bg-sage-50/75"
                          : "hover:bg-sage-50/60"
                      }`}
                      onClick={(e) => toggleInspectorCard("border", e.currentTarget)}
                      type="button"
                    >
                      <span className="flex items-center gap-2">
                        <AccordionChevron open={openInspectorCard === "border"} />
                        <span className="flex size-5 items-center justify-center rounded-md bg-sage-100/80 text-[11px] text-sage-800">
                          ▢
                        </span>
                        <span>Đường viền</span>
                      </span>
                      {(selectedLayer.borderWidth ?? 0) > 0 ? (
                        <span className="rounded-full bg-sage-800 px-2 py-0.5 text-[10px] font-semibold text-white">
                          {selectedLayer.borderWidth}px
                        </span>
                      ) : null}
                    </button>
                    {openInspectorCard === "border" ? (
                      <div className="space-y-2.5 border-t border-sage-100 px-3.5 py-3 text-xs">
                        <label className="block">
                          <div className="mb-1 flex justify-between font-medium text-sage-900">
                            <span>Độ dày viền</span>
                            <span>{selectedLayer.borderWidth ?? 0}px</span>
                          </div>
                          <input
                            className="w-full accent-sage-700"
                            max="8"
                            min="0"
                            onChange={(e) =>
                              updateLayer({
                                ...selectedLayer,
                                borderWidth: Number(e.target.value),
                              })
                            }
                            step="1"
                            type="range"
                            value={selectedLayer.borderWidth ?? 0}
                          />
                        </label>

                        <div className="grid grid-cols-3 gap-1.5">
                          {LAYER_BORDER_STYLES.map((st) => (
                            <button
                              className={`rounded-lg border py-1 text-[11px] font-medium transition ${
                                (selectedLayer.borderStyle ?? "solid") === st.id
                                  ? "border-sage-700 bg-sage-700 text-white"
                                  : "border-sage-200 bg-white text-sage-900 hover:bg-sage-50"
                              }`}
                              key={st.id}
                              onClick={() =>
                                updateLayer({
                                  ...selectedLayer,
                                  borderStyle: st.id,
                                })
                              }
                              type="button"
                            >
                              {st.label}
                            </button>
                          ))}
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-sage-900">Màu viền</span>
                          <input
                            className="size-6 cursor-pointer rounded border border-sage-200"
                            onChange={(e) =>
                              updateLayer({
                                ...selectedLayer,
                                borderColor: e.target.value,
                              })
                            }
                            type="color"
                            value={selectedLayer.borderColor || "#2f5543"}
                          />
                        </div>

                        <label className="block">
                          <div className="mb-1 flex justify-between font-medium text-sage-900">
                            <span>Bo góc</span>
                            <span>{selectedLayer.borderRadius ?? 0}px</span>
                          </div>
                          <input
                            className="w-full accent-sage-700"
                            max="48"
                            min="0"
                            onChange={(e) =>
                              updateLayer({
                                ...selectedLayer,
                                borderRadius: Number(e.target.value),
                              })
                            }
                            step="2"
                            type="range"
                            value={selectedLayer.borderRadius ?? 0}
                          />
                        </label>
                      </div>
                    ) : null}
                  </div>

                  {/* 2. Đổ bóng */}
                  <div
                    data-inspector-card="shadow"
                    className={`overflow-hidden rounded-2xl border bg-white transition-all ${
                      openInspectorCard === "shadow"
                        ? "border-sage-300 shadow-[0_6px_18px_rgba(22,38,32,0.06)]"
                        : "border-sage-200/80 hover:border-sage-300"
                    }`}
                  >
                    <button
                      aria-expanded={openInspectorCard === "shadow"}
                      className={`flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-semibold text-sage-950 transition ${
                        openInspectorCard === "shadow"
                          ? "bg-sage-50/75"
                          : "hover:bg-sage-50/60"
                      }`}
                      onClick={(e) => toggleInspectorCard("shadow", e.currentTarget)}
                      type="button"
                    >
                      <span className="flex items-center gap-2">
                        <AccordionChevron open={openInspectorCard === "shadow"} />
                        <span className="flex size-5 items-center justify-center rounded-md bg-sage-100/80 text-[11px] text-sage-800">
                          ❐
                        </span>
                        <span>Đổ bóng</span>
                      </span>
                      {selectedLayer.shadow && selectedLayer.shadow !== "none" ? (
                        <span className="rounded-full bg-sage-800 px-2 py-0.5 text-[10px] font-semibold text-white">
                          {
                            LAYER_SHADOW_OPTIONS.find(
                              (s) => s.id === selectedLayer.shadow,
                            )?.label
                          }
                        </span>
                      ) : null}
                    </button>
                    {openInspectorCard === "shadow" ? (
                      <div className="grid grid-cols-2 gap-1.5 border-t border-sage-100 px-3.5 py-3">
                        {LAYER_SHADOW_OPTIONS.map((opt) => (
                          <button
                            className={`rounded-lg border px-2 py-1.5 text-[11px] font-medium transition ${
                              (selectedLayer.shadow ?? "none") === opt.id
                                ? "border-sage-700 bg-sage-700 text-white"
                                : "border-sage-200 bg-white text-sage-900 hover:bg-sage-50"
                            }`}
                            key={opt.id}
                            onClick={() =>
                              updateLayer({ ...selectedLayer, shadow: opt.id })
                            }
                            type="button"
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  {/* 3. Hiệu ứng xuất hiện */}
                  <div
                    data-inspector-card="enter"
                    className={`overflow-hidden rounded-2xl border bg-white transition-all ${
                      openInspectorCard === "enter"
                        ? "border-sage-300 shadow-[0_6px_18px_rgba(22,38,32,0.06)]"
                        : "border-sage-200/80 hover:border-sage-300"
                    }`}
                  >
                    <button
                      aria-expanded={openInspectorCard === "enter"}
                      className={`flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-semibold text-sage-950 transition ${
                        openInspectorCard === "enter"
                          ? "bg-sage-50/75"
                          : "hover:bg-sage-50/60"
                      }`}
                      onClick={(e) => toggleInspectorCard("enter", e.currentTarget)}
                      type="button"
                    >
                      <span className="flex items-center gap-2">
                        <AccordionChevron open={openInspectorCard === "enter"} />
                        <span className="flex size-5 items-center justify-center rounded-md bg-sage-100/80 text-[11px] text-sage-800">
                          ✧
                        </span>
                        <span>Hiệu ứng xuất hiện</span>
                      </span>
                      {selectedLayer.animationEnter &&
                      selectedLayer.animationEnter !== "none" ? (
                        <span className="max-w-28 truncate rounded-full bg-peach-100 px-2 py-0.5 text-[10px] font-semibold text-peach-700">
                          {
                            LAYER_ENTER_ANIMATIONS.find(
                              (e) => e.id === selectedLayer.animationEnter,
                            )?.label
                          }
                        </span>
                      ) : null}
                    </button>
                    {openInspectorCard === "enter" ? (
                      <div className="space-y-2.5 border-t border-sage-100 px-3.5 py-3">
                        {isEffectsLocked ? (
                          <div className="rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-[11px] text-amber-950">
                            <p className="font-semibold">
                              Hiệu ứng xuất hiện dành cho gói Basic (49k) và Pro (99k).
                            </p>
                            <Link
                              className="mt-1.5 inline-flex rounded-full bg-sage-800 px-2.5 py-0.5 text-[10px] font-semibold text-white hover:bg-sage-900"
                              href="/thanh-toan?goi=basic"
                            >
                              Nâng cấp ngay &rarr;
                            </Link>
                          </div>
                        ) : (
                        <>
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold text-sage-900">
                            Bật hiệu ứng xuất hiện
                          </span>
                          <button
                            aria-pressed={Boolean(
                              selectedLayer.animationEnter &&
                                selectedLayer.animationEnter !== "none",
                            )}
                            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition ${
                              selectedLayer.animationEnter &&
                              selectedLayer.animationEnter !== "none"
                                ? "bg-sage-800"
                                : "bg-sage-200"
                            }`}
                            onClick={() => {
                              const enabled = Boolean(
                                selectedLayer.animationEnter &&
                                  selectedLayer.animationEnter !== "none",
                              );
                              if (enabled) {
                                updateLayer({
                                  ...selectedLayer,
                                  animationEnter: "none",
                                });
                              } else {
                                updateLayer({
                                  ...selectedLayer,
                                  animationEnter: "fade-up",
                                  enterDelay: selectedLayer.enterDelay ?? 0,
                                  enterDuration:
                                    selectedLayer.enterDuration ?? 1,
                                  enterEasing:
                                    selectedLayer.enterEasing ?? "ease-out",
                                });
                                setReplaySignal((prev) => ({
                                  layerId: selectedLayer.id,
                                  tick: (prev?.tick ?? 0) + 1,
                                }));
                              }
                            }}
                            type="button"
                          >
                            <span
                              className={`inline-block size-3.5 rounded-full bg-white shadow-xs transition ${
                                selectedLayer.animationEnter &&
                                selectedLayer.animationEnter !== "none"
                                  ? "translate-x-4.5"
                                  : "translate-x-1"
                              }`}
                            />
                          </button>
                        </div>

                        {selectedLayer.animationEnter &&
                        selectedLayer.animationEnter !== "none" ? (
                          <div className="space-y-2.5 rounded-xl bg-sage-50/70 p-2.5">
                            <div className="flex items-center gap-1.5">
                              <button
                                className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-xl border border-sage-200 bg-white px-2.5 py-2 text-left text-xs font-medium text-sage-950 hover:border-sage-400"
                                onClick={() => setEnterModalOpen(true)}
                                type="button"
                              >
                                <span className="flex min-w-0 items-center gap-2">
                                  <span className="size-4 shrink-0 rounded-sm bg-sage-800" />
                                  <span className="truncate">
                                    {LAYER_ENTER_ANIMATIONS.find(
                                      (e) =>
                                        e.id ===
                                        selectedLayer.animationEnter,
                                    )?.label ?? "Chọn hiệu ứng"}
                                  </span>
                                </span>
                                <span className="text-sage-500">▾</span>
                              </button>
                              <button
                                className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-sage-200 bg-white text-sm font-bold text-sage-800 hover:bg-sage-100"
                                onClick={() =>
                                  setReplaySignal((prev) => ({
                                    layerId: selectedLayer.id,
                                    tick: (prev?.tick ?? 0) + 1,
                                  }))
                                }
                                title="Phát thử hiệu ứng trên thiệp"
                                type="button"
                              >
                                ↻
                              </button>
                            </div>

                            <label className="block text-[11px]">
                              <div className="mb-1 flex justify-between font-medium text-sage-900">
                                <span>Thời gian</span>
                                <span>{selectedLayer.enterDuration ?? 1}s</span>
                              </div>
                              <input
                                className="w-full accent-sage-700"
                                max="3"
                                min="0.3"
                                onChange={(e) =>
                                  updateLayer({
                                    ...selectedLayer,
                                    enterDuration: Number(e.target.value),
                                  })
                                }
                                step="0.1"
                                type="range"
                                value={selectedLayer.enterDuration ?? 1}
                              />
                            </label>

                            <label className="block text-[11px]">
                              <div className="mb-1 flex justify-between font-medium text-sage-900">
                                <span>Độ trễ</span>
                                <span>{selectedLayer.enterDelay ?? 0}s</span>
                              </div>
                              <input
                                className="w-full accent-sage-700"
                                max="2.5"
                                min="0"
                                onChange={(e) =>
                                  updateLayer({
                                    ...selectedLayer,
                                    enterDelay: Number(e.target.value),
                                  })
                                }
                                step="0.1"
                                type="range"
                                value={selectedLayer.enterDelay ?? 0}
                              />
                            </label>

                            <div className="text-[11px]">
                              <span className="mb-1.5 block font-medium text-sage-900">
                                Kiểu chuyển động
                              </span>
                              <div className="grid grid-cols-2 gap-1.5">
                                {LAYER_EASING_OPTIONS.map((opt) => {
                                  const active =
                                    (selectedLayer.enterEasing ?? "ease-out") ===
                                    opt.id;
                                  return (
                                    <button
                                      className={`rounded-lg border px-2 py-1.5 text-left text-[11px] font-medium transition ${
                                        active
                                          ? "border-sage-800 bg-sage-800 text-white shadow-xs"
                                          : "border-sage-200 bg-white text-sage-900 hover:border-sage-300 hover:bg-sage-50"
                                      }`}
                                      key={opt.id}
                                      onClick={() =>
                                        updateLayer({
                                          ...selectedLayer,
                                          enterEasing: opt.id as LayerEasingId,
                                        })
                                      }
                                      type="button"
                                    >
                                      {opt.label}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        ) : null}
                        </>
                        )}
                      </div>
                    ) : null}
                  </div>

                  {/* 4. Hiệu ứng chuyển động (Liên tục) */}
                  <div
                    data-inspector-card="motion"
                    className={`overflow-hidden rounded-2xl border bg-white transition-all ${
                      openInspectorCard === "motion"
                        ? "border-sage-300 shadow-[0_6px_18px_rgba(22,38,32,0.06)]"
                        : "border-sage-200/80 hover:border-sage-300"
                    }`}
                  >
                    <button
                      aria-expanded={openInspectorCard === "motion"}
                      className={`flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-semibold text-sage-950 transition ${
                        openInspectorCard === "motion"
                          ? "bg-sage-50/75"
                          : "hover:bg-sage-50/60"
                      }`}
                      onClick={(e) => toggleInspectorCard("motion", e.currentTarget)}
                      type="button"
                    >
                      <span className="flex items-center gap-2">
                        <AccordionChevron open={openInspectorCard === "motion"} />
                        <span className="flex size-5 items-center justify-center rounded-md bg-sage-100/80 text-[11px] text-sage-800">
                          ✦
                        </span>
                        <span>Hiệu ứng chuyển động</span>
                      </span>
                      {selectedLayer.animationLoop &&
                      selectedLayer.animationLoop !== "none" ? (
                        <span className="max-w-28 truncate rounded-full bg-peach-100 px-2 py-0.5 text-[10px] font-semibold text-peach-700">
                          {
                            LAYER_ANIMATION_OPTIONS.find(
                              (a) => a.id === selectedLayer.animationLoop,
                            )?.label
                          }
                        </span>
                      ) : null}
                    </button>
                    {openInspectorCard === "motion" ? (
                      <div className="space-y-2.5 border-t border-sage-100 px-3.5 py-3">
                        {isEffectsLocked ? (
                          <div className="rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-[11px] text-amber-950">
                            <p className="font-semibold">
                              Hiệu ứng chuyển động liên tục dành cho gói Basic (49k) và Pro (99k).
                            </p>
                            <Link
                              className="mt-1.5 inline-flex rounded-full bg-sage-800 px-2.5 py-0.5 text-[10px] font-semibold text-white hover:bg-sage-900"
                              href="/thanh-toan?goi=basic"
                            >
                              Nâng cấp ngay &rarr;
                            </Link>
                          </div>
                        ) : (
                        <>
                        <div className="grid grid-cols-2 gap-1.5">
                          {LAYER_ANIMATION_OPTIONS.map((anim) => (
                            <button
                              className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] font-medium transition ${
                                (selectedLayer.animationLoop ?? "none") ===
                                anim.id
                                  ? "border-sage-700 bg-sage-700 text-white"
                                  : "border-sage-200 bg-white text-sage-900 hover:bg-sage-50"
                              }`}
                              key={anim.id}
                              onClick={() =>
                                updateLayer({
                                  ...selectedLayer,
                                  animationLoop: anim.id,
                                })
                              }
                              type="button"
                            >
                              <span>{anim.icon}</span>
                              <span>{anim.label}</span>
                            </button>
                          ))}
                        </div>

                        {(selectedLayer.animationLoop ?? "none") !== "none" ? (
                          <div>
                            <p className="mb-1 text-[11px] font-medium text-sage-950/65">
                              Tốc độ chuyển động
                            </p>
                            <div className="grid grid-cols-3 gap-1.5">
                              {LAYER_ANIMATION_SPEEDS.map((sp) => (
                                <button
                                  className={`rounded-lg border py-1 text-[11px] font-medium transition ${
                                    (selectedLayer.animationSpeed ??
                                      "normal") === sp.id
                                      ? "border-sage-700 bg-sage-100 text-sage-950"
                                      : "border-sage-200 bg-white text-sage-900 hover:bg-sage-50"
                                  }`}
                                  key={sp.id}
                                  onClick={() =>
                                    updateLayer({
                                      ...selectedLayer,
                                      animationSpeed: sp.id,
                                    })
                                  }
                                  type="button"
                                >
                                  {sp.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        ) : null}
                        </>
                        )}
                      </div>
                    ) : null}
                  </div>

                  {/* 5. Hành động khi bấm */}
                  <div
                    data-inspector-card="action"
                    className={`overflow-hidden rounded-2xl border bg-white transition-all ${
                      openInspectorCard === "action"
                        ? "border-sage-300 shadow-[0_6px_18px_rgba(22,38,32,0.06)]"
                        : "border-sage-200/80 hover:border-sage-300"
                    }`}
                  >
                    <button
                      aria-expanded={openInspectorCard === "action"}
                      className={`flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-semibold text-sage-950 transition ${
                        openInspectorCard === "action"
                          ? "bg-sage-50/75"
                          : "hover:bg-sage-50/60"
                      }`}
                      onClick={(e) => toggleInspectorCard("action", e.currentTarget)}
                      type="button"
                    >
                      <span className="flex items-center gap-2">
                        <AccordionChevron open={openInspectorCard === "action"} />
                        <span className="flex size-5 items-center justify-center rounded-md bg-sage-100/80 text-[11px] text-sage-800">
                          👆
                        </span>
                        <span>Hành động khi bấm</span>
                      </span>
                      {selectedLayer.clickAction &&
                      selectedLayer.clickAction !== "none" ? (
                        <span className="rounded-full bg-sage-800 px-2 py-0.5 text-[10px] font-semibold text-white">
                          Đã gắn
                        </span>
                      ) : null}
                    </button>
                    {openInspectorCard === "action" ? (
                      <div className="space-y-2 border-t border-sage-100 bg-sage-50/35 px-3 py-3 text-xs">
                        {isEffectsLocked ? (
                          <div className="rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-[11px] text-amber-950">
                            <p className="font-semibold">
                              Hành động khi bấm dành cho gói Basic (49k) và Pro (99k).
                            </p>
                            <Link
                              className="mt-1.5 inline-flex rounded-full bg-sage-800 px-2.5 py-0.5 text-[10px] font-semibold text-white hover:bg-sage-900"
                              href="/thanh-toan?goi=basic"
                            >
                              Nâng cấp ngay &rarr;
                            </Link>
                          </div>
                        ) : (
                        <>
                        <div className="space-y-1.5">
                          {LAYER_CLICK_ACTIONS.map((act) => {
                            const active =
                              (selectedLayer.clickAction ?? "none") === act.id;
                            const meta = CLICK_ACTION_META[act.id];
                            return (
                              <button
                                className={`flex w-full items-center justify-between gap-2.5 rounded-xl border px-2.5 py-2 text-left transition ${
                                  active
                                    ? "border-sage-700 bg-white shadow-[0_3px_10px_rgba(22,38,32,0.06)] ring-1 ring-sage-600/80"
                                    : "border-sage-200/80 bg-white/80 hover:border-sage-300 hover:bg-white"
                                }`}
                                key={act.id}
                                onClick={() =>
                                  updateLayer({
                                    ...selectedLayer,
                                    clickAction: act.id,
                                  })
                                }
                                type="button"
                              >
                                <span className="flex min-w-0 items-center gap-2.5">
                                  <span
                                    className={`flex size-7 shrink-0 items-center justify-center rounded-lg text-xs font-semibold ${
                                      active
                                        ? "bg-sage-800 text-white"
                                        : "bg-sage-100/90 text-sage-700"
                                    }`}
                                  >
                                    {meta.icon}
                                  </span>
                                  <span className="min-w-0">
                                    <span className="block truncate text-xs font-semibold text-sage-950">
                                      {act.label}
                                    </span>
                                    <span className="block truncate text-[10px] text-sage-950/55">
                                      {meta.desc}
                                    </span>
                                  </span>
                                </span>
                                <span
                                  className={`flex size-4 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold transition ${
                                    active
                                      ? "border-sage-800 bg-sage-800 text-white"
                                      : "border-sage-300 bg-white text-transparent"
                                  }`}
                                >
                                  ✓
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {selectedLayer.clickAction === "url" ? (
                          <label className="block rounded-xl border border-sage-200 bg-white p-2.5">
                            <span className="mb-1.5 block text-[11px] font-semibold text-sage-900">
                              Đường dẫn mở khi khách bấm
                            </span>
                            <input
                              className="min-h-9 w-full rounded-xl border border-sage-200 bg-sage-50/40 px-2.5 text-xs text-sage-950 outline-none transition focus:border-sage-600 focus:bg-white focus:ring-2 focus:ring-sage-100"
                              onChange={(e) =>
                                updateLayer({
                                  ...selectedLayer,
                                  clickUrl: e.target.value,
                                })
                              }
                              placeholder="https://example.com/album"
                              type="url"
                              value={selectedLayer.clickUrl ?? ""}
                            />
                          </label>
                        ) : null}
                        </>
                        )}
                      </div>
                    ) : null}
                  </div>
                </div>
            </div>
          ) : (
            /* GENERAL / PAGE INSPECTOR when nothing selected */
            <div className="space-y-4" key="canvas-inspector">
              <div className="border-b border-sage-100 pb-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-sage-700">
                  Thiết lập chung
                </p>
                <h2 className="text-sm font-bold text-sage-950">
                  Cài đặt thiệp &amp; Buổi tiệc
                </h2>
              </div>

              {canvasBlock ? (
                <div>
                  <p className="mb-1.5 text-xs font-semibold text-sage-900">
                    Chiều dài trang ({canvasBlock.label || canvasBlock.id})
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {BLOCK_ASPECT_OPTIONS.map((opt) => (
                      <button
                        className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition ${
                          Math.abs(getBlockHeightRatio(canvasBlock) - opt.ratio) < 0.2
                            ? "border-sage-700 bg-sage-700 text-white"
                            : "border-sage-200 bg-white text-sage-900 hover:bg-sage-50"
                        }`}
                        key={opt.id}
                        onClick={() => resizePageAspect(canvasBlock, opt.id, opt.ratio)}
                        type="button"
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="space-y-2.5 border-t border-sage-100 pt-3">
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-sage-900">
                    Tên nhân vật chính
                  </span>
                  <input
                    className="min-h-10 w-full rounded-xl border border-sage-200 px-3 text-xs text-sage-950"
                    onChange={(e) => onContent("name", e.target.value)}
                    placeholder="Ví dụ: Bé Minh Khang"
                    type="text"
                    value={content.name ?? ""}
                  />
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold text-sage-900">
                      Ngày tiệc
                    </span>
                    <input
                      className="min-h-10 w-full rounded-xl border border-sage-200 px-2.5 text-xs text-sage-950"
                      onChange={(e) => onContent("date", e.target.value)}
                      type="date"
                      value={content.date ?? ""}
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold text-sage-900">
                      Giờ tiệc
                    </span>
                    <input
                      className="min-h-10 w-full rounded-xl border border-sage-200 px-2.5 text-xs text-sage-950"
                      onChange={(e) => onContent("time", e.target.value)}
                      type="time"
                      value={content.time ?? ""}
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-sage-900">
                    Địa điểm tổ chức
                  </span>
                  <input
                    className="min-h-10 w-full rounded-xl border border-sage-200 px-3 text-xs text-sage-950"
                    onChange={(e) => onContent("venue", e.target.value)}
                    placeholder="Ví dụ: Nhà hàng Hoa Hồng, Q.1"
                    type="text"
                    value={content.venue ?? ""}
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-sage-900">
                    Link Google Maps
                  </span>
                  <input
                    className="min-h-10 w-full rounded-xl border border-sage-200 px-3 text-xs text-sage-950"
                    onChange={(e) => onContent("mapUrl", e.target.value)}
                    placeholder="https://maps.google.com/..."
                    type="url"
                    value={content.mapUrl ?? ""}
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-sage-900">
                    Lời mời / lời chúc
                  </span>
                  <textarea
                    className="min-h-20 w-full rounded-xl border border-sage-200 px-3 py-2 text-xs text-sage-950"
                    onChange={(e) => onContent("message", e.target.value)}
                    value={content.message ?? ""}
                  />
                </label>
              </div>

              <div className="space-y-2 border-t border-sage-100 pt-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-sage-700">
                  Nút tương tác &amp; Hiển thị
                </p>
                <label className="flex items-center justify-between text-xs font-medium text-sage-950">
                  <span>Hiện nút tự động cuộn (góc trái)</span>
                  <input
                    checked={theme.showAutoScroll !== false}
                    className="size-4 accent-sage-700"
                    onChange={(e) => onTheme("showAutoScroll", e.target.checked)}
                    type="checkbox"
                  />
                </label>
                <label className="flex items-center justify-between text-xs font-medium text-sage-950">
                  <span>Hiện nút âm nhạc (góc phải)</span>
                  <input
                    checked={theme.showMusicButton !== false}
                    className="size-4 accent-sage-700"
                    onChange={(e) =>
                      onTheme("showMusicButton", e.target.checked)
                    }
                    type="checkbox"
                  />
                </label>
                <label className="flex items-center justify-between text-xs font-medium text-sage-950">
                  <span>Hiện nút chỉ đường Maps</span>
                  <input
                    checked={sections.showVenueMap}
                    className="size-4 accent-sage-700"
                    disabled={isFreeWidgetsLocked}
                    onChange={() => {
                      if (isFreeWidgetsLocked) {
                        showStudioNotice("Gói Free giữ nguyên tiện ích mặc định của mẫu.");
                        return;
                      }
                      onToggleSection("showVenueMap");
                    }}
                    type="checkbox"
                  />
                </label>
                <label className="flex items-center justify-between text-xs font-medium text-sage-950">
                  <span>Hiện khung phản hồi khách mời</span>
                  <input
                    checked={sections.showRsvp}
                    className="size-4 accent-sage-700"
                    disabled={isFreeWidgetsLocked}
                    onChange={() => {
                      if (isFreeWidgetsLocked) {
                        showStudioNotice("Gói Free giữ nguyên tiện ích mặc định của mẫu.");
                        return;
                      }
                      onToggleSection("showRsvp");
                    }}
                    type="checkbox"
                  />
                </label>
                <button
                  className="mt-1 w-full rounded-xl border border-sage-200 bg-sage-50/70 py-2 text-xs font-semibold text-sage-900 transition hover:bg-sage-100"
                  onClick={() => {
                    setActiveTool("effects");
                    if (isMobileStudio) {
                      setSelectedId(undefined);
                      setMobileSheetMode("tool");
                      setMobileSheetOpen(true);
                    }
                  }}
                  type="button"
                >
                  ♪ Tùy chỉnh Nhạc nền &amp; Tốc độ cuộn →
                </button>
              </div>
            </div>
          )}
    </>
  );

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-white">
      {isMobileStudio ? (
        /* MOBILE & TABLET (<1280px): 1-Column CapCut Studio */
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          {stageSection}

          <div className="relative z-30 flex shrink-0 flex-col border-t border-sage-200/90 bg-white shadow-[0_-10px_30px_rgba(22,38,32,0.08)]">
            {mobileSheetOpen ? (
              <div className="flex max-h-[46dvh] min-h-0 flex-col border-b border-sage-100 bg-white">
                <div className="flex shrink-0 items-center justify-between gap-2 border-b border-sage-100 bg-[#faf8f4] px-3 py-2">
                  <div className="flex min-w-0 items-center gap-2">
                    {selectedLayer ? (
                      <button
                        className="inline-flex shrink-0 items-center gap-1 rounded-full bg-sage-900 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-sage-800"
                        onClick={() => clearLayerSelection()}
                        type="button"
                      >
                        <span>&larr;</span>
                        <span>Công cụ</span>
                      </button>
                    ) : (
                      <button
                        className="inline-flex shrink-0 items-center gap-1 rounded-full border border-sage-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-sage-900 transition hover:bg-sage-50"
                        onClick={() => setMobileSheetOpen(false)}
                        type="button"
                      >
                        <span>&larr;</span>
                        <span>Đóng</span>
                      </button>
                    )}
                    <span className="truncate text-xs font-bold text-sage-950">
                      {selectedLayer
                        ? getLayerDisplayLabel(selectedLayer.kind)
                        : mobileSheetMode === "settings"
                          ? "Cài đặt thiệp & Buổi tiệc"
                          : (TOOL_ITEMS.find((t) => t.id === activeTool)?.label ?? "Công cụ")}
                    </span>
                  </div>
                  <button
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-sage-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-sage-800 hover:bg-sage-50"
                    onClick={() => setMobileSheetOpen(false)}
                    type="button"
                  >
                    <span>Thu gọn</span>
                    <span aria-hidden="true">▾</span>
                  </button>
                </div>

                <div
                  className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 pb-6"
                  ref={mobileSheetBodyRef}
                >
                  {selectedLayer || mobileSheetMode === "settings"
                    ? inspectorContent
                    : toolDrawerContent}
                </div>
              </div>
            ) : null}

            {selectedLayer ? (
              <div className="flex items-center gap-1.5 overflow-x-auto bg-[#faf8f4] px-2.5 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
                <button
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-sage-900 px-3 py-2 text-[11px] font-semibold text-white shadow-xs transition hover:bg-sage-800"
                  onClick={() => clearLayerSelection()}
                  type="button"
                >
                  <span>&larr;</span>
                  <span>Công cụ</span>
                </button>

                <button
                  className={`inline-flex shrink-0 items-center gap-1 rounded-xl border px-3 py-2 text-[11px] font-semibold transition ${
                    mobileSheetOpen
                      ? "border-sage-700 bg-sage-700 text-white"
                      : "border-sage-200 bg-white text-sage-950 hover:bg-sage-50"
                  }`}
                  onClick={() => setMobileSheetOpen((prev) => !prev)}
                  type="button"
                >
                  <span>
                    {mobileSheetOpen
                      ? "Thu gọn"
                      : selectedLayer.kind === "text"
                        ? "Sửa chữ"
                        : "Chỉnh sửa"}
                  </span>
                </button>

                {selectedLayer.kind === "image" ? (
                  <>
                    <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-sage-200 bg-white px-3 py-2 text-[11px] font-semibold text-sage-900 hover:bg-sage-50">
                      <span>{uploading ? "Đang tải..." : "Đổi ảnh"}</span>
                      <input
                        accept="image/*"
                        className="sr-only"
                        disabled={uploading}
                        onChange={(e) => handleFileUpload(e, "replace")}
                        type="file"
                      />
                    </label>
                    <button
                      className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-sage-200 bg-white px-3 py-2 text-[11px] font-semibold text-sage-900 hover:bg-sage-50"
                      onClick={() => setCropModalOpen(true)}
                      type="button"
                    >
                      <span>✂ Cắt ảnh</span>
                    </button>
                  </>
                ) : null}

                {!(isFreeWidgetsLocked && isWidgetLayerKind(selectedLayer.kind)) ? (
                  <>
                    <button
                      className="shrink-0 rounded-xl border border-sage-200 bg-white px-2.5 py-2 text-[11px] font-medium text-sage-900 hover:bg-sage-50"
                      onClick={() => openMobileInspectorSection("border")}
                      type="button"
                    >
                      Viền
                    </button>
                    <button
                      className="shrink-0 rounded-xl border border-sage-200 bg-white px-2.5 py-2 text-[11px] font-medium text-sage-900 hover:bg-sage-50"
                      onClick={() => openMobileInspectorSection("shadow")}
                      type="button"
                    >
                      Bóng
                    </button>
                    <button
                      className="shrink-0 rounded-xl border border-sage-200 bg-white px-2.5 py-2 text-[11px] font-medium text-sage-900 hover:bg-sage-50"
                      onClick={() => openMobileInspectorSection("enter")}
                      type="button"
                    >
                      Xuất hiện
                    </button>
                    <button
                      className="shrink-0 rounded-xl border border-sage-200 bg-white px-2.5 py-2 text-[11px] font-medium text-sage-900 hover:bg-sage-50"
                      onClick={() => openMobileInspectorSection("motion")}
                      type="button"
                    >
                      Chuyển động
                    </button>
                    <button
                      className="shrink-0 rounded-xl border border-sage-200 bg-white px-2.5 py-2 text-[11px] font-medium text-sage-900 hover:bg-sage-50"
                      onClick={() => openMobileInspectorSection("action")}
                      type="button"
                    >
                      Khi bấm
                    </button>
                    <button
                      className="shrink-0 rounded-xl border border-sage-200 bg-white px-2.5 py-2 text-[11px] font-medium text-sage-900 hover:bg-sage-50"
                      onClick={() => duplicateLayer(selectedLayer.id)}
                      type="button"
                    >
                      Nhân bản
                    </button>
                    <button
                      className="shrink-0 rounded-xl border border-red-200 bg-red-50 px-2.5 py-2 text-[11px] font-semibold text-red-700 hover:bg-red-100"
                      onClick={() => {
                        deleteLayer(selectedLayer.id);
                        setMobileSheetOpen(false);
                      }}
                      type="button"
                    >
                      Xóa
                    </button>
                  </>
                ) : null}
              </div>
            ) : (
              <div className="flex items-center gap-1 overflow-x-auto bg-[#faf8f4] px-2 pt-1.5 pb-[max(0.45rem,env(safe-area-inset-bottom))]">
                {TOOL_ITEMS.map((tool) => {
                  const active =
                    mobileSheetOpen &&
                    mobileSheetMode === "tool" &&
                    activeTool === tool.id;
                  return (
                    <button
                      className={`flex shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl px-2.5 py-1.5 text-[10px] font-medium transition ${
                        active
                          ? "bg-sage-700 text-white shadow-xs"
                          : "text-sage-950/80 hover:bg-sage-100/80 hover:text-sage-950"
                      }`}
                      key={tool.id}
                      onClick={() => {
                        if (active) {
                          setMobileSheetOpen(false);
                        } else {
                          setActiveTool(tool.id);
                          setMobileSheetMode("tool");
                          setMobileSheetOpen(true);
                        }
                      }}
                      type="button"
                    >
                      <span aria-hidden="true" className="text-base leading-none">
                        {tool.icon}
                      </span>
                      <span className="whitespace-nowrap">{tool.label}</span>
                    </button>
                  );
                })}
                <button
                  className={`flex shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl px-2.5 py-1.5 text-[10px] font-medium transition ${
                    mobileSheetOpen && mobileSheetMode === "settings"
                      ? "bg-sage-700 text-white shadow-xs"
                      : "text-sage-950/80 hover:bg-sage-100/80 hover:text-sage-950"
                  }`}
                  onClick={() => {
                    if (mobileSheetOpen && mobileSheetMode === "settings") {
                      setMobileSheetOpen(false);
                    } else {
                      setMobileSheetMode("settings");
                      setMobileSheetOpen(true);
                    }
                  }}
                  type="button"
                >
                  <span aria-hidden="true" className="text-base leading-none">
                    ⚙
                  </span>
                  <span className="whitespace-nowrap">Cài đặt</span>
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* DESKTOP / LAPTOP (>=1280px): 4-Column Full-Viewport Studio Workspace */
        <div className="studio-workspace grid min-h-0 min-w-0 flex-1 grid-cols-[4.5rem_17.5rem_minmax(0,1fr)_18.5rem] grid-rows-[minmax(0,1fr)]">
          {/* 1. Left Tool Icon Rail */}
          <aside className="studio-rail flex h-full min-h-0 min-w-0 flex-col gap-1 overflow-x-hidden overflow-y-auto border-r border-sage-100 bg-[#faf8f4] p-2">
            {TOOL_ITEMS.map((tool) => {
              const active = activeTool === tool.id;
              return (
                <button
                  className={`flex w-full shrink-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2.5 text-[11px] font-medium transition ${
                    active
                      ? "bg-sage-700 text-white shadow-xs"
                      : "text-sage-950/75 hover:bg-sage-100/80 hover:text-sage-950"
                  }`}
                  key={tool.id}
                  onClick={() => setActiveTool(tool.id)}
                  type="button"
                >
                  <span aria-hidden="true" className="text-base leading-none">
                    {tool.icon}
                  </span>
                  <span className="text-center text-[10px] leading-tight">
                    {tool.label}
                  </span>
                </button>
              );
            })}
          </aside>

          {/* 2. Tool Drawer Panel */}
          <aside className="studio-drawer h-full min-h-0 min-w-0 overflow-y-auto overscroll-contain border-r border-sage-100 bg-white p-4 pb-16">
            {toolDrawerContent}
          </aside>

          {/* 3. Center Interactive Stage */}
          {stageSection}

          {/* 4. Right Contextual Property Inspector */}
          <aside className="studio-inspector h-full min-h-0 min-w-0 overflow-y-auto overscroll-contain border-l border-sage-100 bg-white p-4 pb-28">
            {inspectorContent}
          </aside>
        </div>
      )}

      {/* Image Crop Modal */}
      {cropModalOpen && selectedLayer?.kind === "image" ? (
        <ImageCropModal
          onApply={(dataUrl) => {
            updateLayer({
              ...selectedLayer,
              image: { src: dataUrl },
            });
            setUploadedLibrary((prev) => [dataUrl, ...prev.slice(0, 7)]);
            setCropModalOpen(false);
          }}
          onClose={() => setCropModalOpen(false)}
          src={selectedLayer.image.src}
        />
      ) : null}

      {/* Entrance Animation Picker Modal */}
      {enterModalOpen && selectedLayer ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
          onClick={() => setEnterModalOpen(false)}
          role="dialog"
        >
          <div
            className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-sage-200 bg-white shadow-[0_24px_70px_rgba(22,38,32,0.28)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-sage-100 px-5 py-4">
              <div>
                <h3 className="text-base font-bold text-sage-950">
                  Hiệu ứng xuất hiện
                </h3>
                <p className="mt-0.5 text-xs text-sage-950/65">
                  Rê chuột hoặc chạm vào ô để xem thử chuyển động
                </p>
              </div>
              <button
                aria-label="Đóng"
                className="flex size-8 items-center justify-center rounded-full text-sage-700 hover:bg-sage-100"
                onClick={() => setEnterModalOpen(false)}
                type="button"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 border-b border-sage-100 px-5 py-3">
              <input
                className="min-h-10 w-full rounded-xl border border-sage-200 bg-[#faf8f4] px-3.5 text-xs text-sage-950 outline-none focus:border-sage-600 focus:bg-white"
                onChange={(e) => setEnterSearch(e.target.value)}
                placeholder="Tìm hiệu ứng (vd. trượt, nảy, phóng, lật...)"
                type="search"
                value={enterSearch}
              />

              <div className="flex flex-wrap gap-1.5">
                {LAYER_ENTER_CATEGORIES.map((cat) => (
                  <button
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                      enterCategory === cat.id
                        ? "border-sage-700 bg-sage-50 font-semibold text-sage-900"
                        : "border-sage-200 bg-white text-sage-800 hover:bg-sage-50"
                    }`}
                    key={cat.id}
                    onClick={() => setEnterCategory(cat.id)}
                    type="button"
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {LAYER_ENTER_ANIMATIONS.filter((item) => {
                  if (
                    enterCategory !== "all" &&
                    item.category !== enterCategory
                  ) {
                    return false;
                  }
                  const q = enterSearch.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    item.label.toLowerCase().includes(q) ||
                    item.keywords.toLowerCase().includes(q)
                  );
                }).map((item) => {
                  const isActive = selectedLayer.animationEnter === item.id;
                  const isPreviewing = hoveredEnterId === item.id;
                  return (
                    <button
                      className={`group flex flex-col items-center rounded-2xl border p-3 text-center transition ${
                        isActive
                          ? "border-sage-700 bg-sage-50/70 ring-1 ring-sage-600"
                          : "border-sage-200 bg-white hover:border-sage-400"
                      }`}
                      key={item.id}
                      onClick={() => {
                        updateLayer({
                          ...selectedLayer,
                          animationEnter: item.id as LayerEnterAnimationId,
                          enterDuration: selectedLayer.enterDuration ?? 1,
                        });
                        setHoveredEnterId(item.id);
                        setReplaySignal((prev) => ({
                          layerId: selectedLayer.id,
                          tick: (prev?.tick ?? 0) + 1,
                        }));
                      }}
                      onMouseEnter={() => setHoveredEnterId(item.id)}
                      onMouseLeave={() =>
                        setHoveredEnterId((prev) =>
                          prev === item.id ? null : prev,
                        )
                      }
                      type="button"
                    >
                      <div className="flex h-14 w-full items-center justify-center overflow-hidden rounded-xl bg-sage-100/75">
                        <span
                          className={`size-5 rounded-md bg-sage-800 ${
                            isPreviewing ? item.className : ""
                          }`}
                        />
                      </div>
                      <span
                        className={`mt-2 text-xs font-medium ${
                          isActive ? "font-semibold text-sage-900" : "text-sage-950"
                        }`}
                      >
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end border-t border-sage-100 px-5 py-3">
              <button
                className="rounded-full bg-sage-950 px-5 py-2 text-xs font-semibold text-white hover:bg-sage-800"
                onClick={() => setEnterModalOpen(false)}
                type="button"
              >
                Xong
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
