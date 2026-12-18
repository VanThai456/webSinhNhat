import type { CategorySlug } from "./invitation-catalog";
import type {
  BlockAspectRatioId,
  CalendarMarkerId,
  CalendarStyleId,
  CountdownStyleId,
  DetailsStyleId,
  ImageRadiusId,
  LayerAnimationLoopId,
  LayerAnimationSpeed,
  LayerBorderStyleId,
  LayerClickActionId,
  LayerEasingId,
  LayerEnterAnimationId,
  LayerShadowId,
  MapStyleId,
  MusicId,
  ParticleDensityId,
  ParticlePresetId,
  ParticleSizeId,
  RsvpStyleId,
  StudioShapeId,
  StudioStickerId,
} from "./studio-assets";

export type LayoutId =
  | "classic-center"
  | "photo-hero"
  | "editorial-split"
  | "minimal-card";

export type PaletteId =
  | "rose-blush"
  | "sunshine-honey"
  | "lavender-dream"
  | "berry-chill"
  | "sage-garden"
  | "sky-breeze";

export type FontId =
  | "modern"
  | "elegant"
  | "playful"
  | "script"
  | "signature"
  | "handwriting"
  | "serif-luxury"
  | "serif-editorial"
  | "festive"
  | "bold-display"
  | "cute"
  | "calligraphy"
  | "script-royal"
  | "script-soft"
  | "brush-classic"
  | "calligraphy-romance"
  | "cute-hand"
  | "comic-kids"
  | "itim-soft"
  | "bubble-fun"
  | "retro-brush"
  | "tall-sketch"
  | "serif-classic"
  | "serif-warm";

export type FrameId =
  | "none"
  | "double-line"
  | "floral-corners"
  | "dashed-stamp";

export type EffectId = "none" | "confetti" | "sparkles" | "bubbles";

export type InvitationDetails = {
  age: string;
  date: string;
  galleryImages: InvitationGalleryImage[];
  headline: string;
  imageDataUrl: string;
  mapUrl: string;
  message: string;
  name: string;
  time: string;
  venue: string;
};

export type InvitationGalleryImage = {
  src: string;
  storagePath?: string;
};

export type AutoScrollSpeedId = "slow" | "normal" | "fast";

export type InvitationTheme = {
  autoScrollBtnColor?: string;
  autoScrollSpeed?: AutoScrollSpeedId;
  customAccent?: string;
  customBackground?: string;
  effectId: EffectId;
  fontId: FontId;
  frameId: FrameId;
  layoutId: LayoutId;
  musicAutoPlay?: boolean;
  musicBtnColor?: string;
  musicCustomDataUrl?: string;
  musicCustomName?: string;
  musicId?: MusicId;
  paletteId: PaletteId;
  showAutoScroll?: boolean;
  showMusicButton?: boolean;
};

export const AUTO_SCROLL_SPEED_OPTIONS: {
  id: AutoScrollSpeedId;
  label: string;
  pxPerSec: number;
}[] = [
  { id: "slow", label: "Chậm", pxPerSec: 52 },
  { id: "normal", label: "Vừa", pxPerSec: 88 },
  { id: "fast", label: "Nhanh", pxPerSec: 138 },
];

export function isLightHexColor(hex?: string): boolean {
  if (!hex || !hex.startsWith("#")) return false;
  const clean = hex.slice(1);
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  if (full.length !== 6) return false;
  const r = Number.parseInt(full.slice(0, 2), 16);
  const g = Number.parseInt(full.slice(2, 4), 16);
  const b = Number.parseInt(full.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return false;
  return (r * 299 + g * 587 + b * 114) / 1000 > 165;
}

export type InvitationSections = {
  showAge: boolean;
  showImage: boolean;
  showMessage: boolean;
  showRsvp: boolean;
  showVenueMap: boolean;
};

export type InvitationConfig = {
  layered?: LayeredInvitation;
  categorySlug: CategorySlug;
  content: InvitationDetails;
  sections: InvitationSections;
  templateId: string;
  theme: InvitationTheme;
};

export type InvitationTextField = "headline" | "name" | "age" | "message";

type LayerPosition = {
  animationEnter?: LayerEnterAnimationId;
  animationLoop?: LayerAnimationLoopId;
  animationSpeed?: LayerAnimationSpeed;
  borderColor?: string;
  borderRadius?: number;
  borderStyle?: LayerBorderStyleId;
  borderWidth?: number;
  clickAction?: LayerClickActionId;
  clickUrl?: string;
  enterDelay?: number;
  enterDuration?: number;
  enterEasing?: LayerEasingId;
  height: number;
  id: string;
  locked?: boolean;
  opacity?: number;
  rotation?: number;
  shadow?: LayerShadowId;
  width: number;
  x: number;
  y: number;
};

export type InvitationLayer = LayerPosition &
  (
    | {
        align?: "left" | "center" | "right";
        bgColor?: string;
        bold?: boolean;
        color: string;
        field?: InvitationTextField;
        font?: FontId;
        italic?: boolean;
        kind: "text";
        size: number;
        text: string;
      }
    | {
        frameColor?: string;
        image: InvitationGalleryImage;
        kind: "image";
        radius?: ImageRadiusId;
      }
    | {
        color?: string;
        kind: "sticker";
        stickerId: StudioStickerId;
      }
    | {
        fill: string;
        kind: "shape";
        shapeId: StudioShapeId;
        stroke?: string;
        strokeWidth?: number;
      }
    | {
        accentColor: string;
        customDate?: string;
        kind: "calendar";
        marker: CalendarMarkerId;
        markerScale?: number;
        style: CalendarStyleId;
        textColor: string;
      }
    | {
        accentColor: string;
        bgColor: string;
        kind: "countdown";
        style?: CountdownStyleId;
        textColor: string;
      }
    | {
        accentColor: string;
        bgColor: string;
        kind: "details";
        style?: DetailsStyleId;
        textColor: string;
      }
    | {
        accentColor: string;
        bgColor: string;
        kind: "rsvp";
        style?: RsvpStyleId;
        textColor: string;
      }
    | {
        accentColor: string;
        bgColor: string;
        kind: "map";
        style?: MapStyleId;
        textColor: string;
      }
    | {
        color: string;
        density: ParticleDensityId;
        kind: "particles";
        multicolor?: boolean;
        particleSize?: ParticleSizeId;
        preset: ParticlePresetId;
        speed: LayerAnimationSpeed;
      }
  );

export type InvitationCanvasBlock = {
  aspectRatio?: BlockAspectRatioId;
  background?: string;
  backgroundImage?: InvitationGalleryImage;
  heightRatio?: number;
  id: string;
  label?: string;
  layers: InvitationLayer[];
  type?: "canvas";
};

export type InvitationSpecialBlock = {
  accentColor?: string;
  background?: string;
  id: "details" | "rsvp";
  label?: string;
  textColor?: string;
};

export type InvitationBlock = InvitationCanvasBlock | InvitationSpecialBlock;

export type LayeredInvitation = {
  blocks: InvitationBlock[];
  version: 1;
};

export function isCanvasBlock(
  block: InvitationBlock,
): block is InvitationCanvasBlock {
  return (
    "layers" in block &&
    Array.isArray(block.layers) &&
    block.id !== "details" &&
    block.id !== "rsvp"
  );
}

export function createBirthdayLayers(): LayeredInvitation {
  return {
    version: 1,
    blocks: [
      {
        aspectRatio: "4/5",
        background:
          "linear-gradient(155deg, #fffbe8 0%, #ffe6b8 60%, #fff4e0 100%)",
        id: "cover",
        label: "Bìa thiệp",
        layers: [
          {
            fill: "#ffffff",
            height: 82,
            id: "cover-card-bg",
            kind: "shape",
            opacity: 0.72,
            shapeId: "rounded-rect",
            stroke: "#d97706",
            strokeWidth: 1,
            width: 86,
            x: 7,
            y: 9,
          },
          {
            color: "#eab308",
            height: 15,
            id: "cover-crown",
            kind: "sticker",
            rotation: -8,
            stickerId: "crown",
            width: 18,
            x: 41,
            y: 4,
          },
          {
            align: "center",
            bold: true,
            color: "#8a6517",
            field: "headline",
            font: "playful",
            height: 14,
            id: "headline",
            kind: "text",
            size: 7.5,
            text: "Cùng thổi nến nhé!",
            width: 78,
            x: 11,
            y: 16,
          },
          {
            align: "center",
            bold: true,
            color: "#4a360b",
            field: "name",
            font: "elegant",
            height: 15,
            id: "name",
            kind: "text",
            size: 8.5,
            text: "Tên nhân vật chính",
            width: 80,
            x: 10,
            y: 33,
          },
          {
            align: "center",
            bold: true,
            color: "#b45309",
            field: "age",
            font: "playful",
            height: 10,
            id: "age",
            kind: "text",
            size: 4.5,
            text: "Một ngày vui rực rỡ",
            width: 72,
            x: 14,
            y: 50,
          },
          {
            color: "#e88a68",
            height: 22,
            id: "cover-balloons",
            kind: "sticker",
            rotation: -6,
            stickerId: "balloons",
            width: 24,
            x: 11,
            y: 66,
          },
          {
            color: "#d97757",
            height: 22,
            id: "cover-cake",
            kind: "sticker",
            rotation: 4,
            stickerId: "birthday-cake",
            width: 26,
            x: 63,
            y: 66,
          },
        ],
        type: "canvas",
      },
      {
        accentColor: "#b45309",
        background: "#fffdf5",
        id: "details",
        label: "Thông tin tiệc",
        textColor: "#4a360b",
      },
      {
        aspectRatio: "5/4",
        background: "#fff9e8",
        id: "album",
        label: "Lịch & Album",
        layers: [
          {
            accentColor: "#d97757",
            height: 66,
            id: "party-calendar",
            kind: "calendar",
            marker: "heart",
            markerScale: 100,
            style: "framed",
            textColor: "#4a360b",
            width: 68,
            x: 16,
            y: 12,
          },
          {
            accentColor: "#b45309",
            bgColor: "#ffffff",
            height: 14,
            id: "party-countdown",
            kind: "countdown",
            textColor: "#4a360b",
            width: 76,
            x: 12,
            y: 81,
          },
        ],
        type: "canvas",
      },
      {
        accentColor: "#b45309",
        background: "#fff7ed",
        id: "rsvp",
        label: "Xác nhận tham dự",
      },
    ],
  };
}

export function getBlockHeightRatio(block: InvitationBlock): number {
  if (!isCanvasBlock(block)) {
    return block.id === "details" ? 0.72 : 0.92;
  }
  if (block.heightRatio && Number.isFinite(block.heightRatio) && block.heightRatio > 0.4) {
    return block.heightRatio;
  }
  switch (block.aspectRatio) {
    case "5/4":
      return 0.8;
    case "1/1":
      return 1.0;
    case "9/16":
      return 1.78;
    case "9/24":
      return 2.67;
    case "9/32":
      return 3.56;
    default:
      return 1.25;
  }
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function flattenToUnifiedLayout(
  raw: LayeredInvitation,
  colors: { accent: string; background: string; surface: string; text: string },
): LayeredInvitation {
  const isAlreadyUnified =
    raw.blocks.length >= 1 &&
    raw.blocks.every(
      (b) =>
        isCanvasBlock(b) &&
        (b.id === "main" || b.id.startsWith("page-")) &&
        Boolean(b.heightRatio),
    );
  if (isAlreadyUnified) {
    return raw;
  }

  const hasExistingMap = raw.blocks.some(
    (b) => isCanvasBlock(b) && b.layers.some((layer) => layer.kind === "map"),
  );
  const detailsIdx = raw.blocks.findIndex((b) => b.id === "details");
  const extraMapRatio = detailsIdx >= 0 && !hasExistingMap ? 0.72 : 0;

  const ratios = raw.blocks.map(getBlockHeightRatio);
  const totalRatio = Math.max(
    1.25,
    Number((ratios.reduce((sum, r) => sum + r, 0) + extraMapRatio).toFixed(2)),
  );
  const firstCanvas = raw.blocks.find(isCanvasBlock);
  const unifiedLayers: InvitationLayer[] = [];

  let offset = 0;
  raw.blocks.forEach((block, idx) => {
    const r = ratios[idx];
    if (isCanvasBlock(block)) {
      for (const layer of block.layers) {
        unifiedLayers.push({
          ...layer,
          height: round1(((layer.height / 100) * r / totalRatio) * 100),
          y: round1(((offset + (layer.y / 100) * r) / totalRatio) * 100),
        });
      }
    } else if (block.id === "details") {
      unifiedLayers.push({
        accentColor: block.accentColor || colors.accent,
        bgColor: "rgba(255, 255, 255, 0.9)",
        height: round1(((0.9 * r) / totalRatio) * 100),
        id: "party-details",
        kind: "details",
        textColor: block.textColor || colors.text,
        width: 88,
        x: 6,
        y: round1(((offset + 0.05 * r) / totalRatio) * 100),
      });
      if (extraMapRatio > 0) {
        offset += r;
        unifiedLayers.push({
          accentColor: block.accentColor || colors.accent,
          bgColor: "rgba(255, 255, 255, 0.92)",
          height: round1(((0.9 * extraMapRatio) / totalRatio) * 100),
          id: "party-map",
          kind: "map",
          textColor: block.textColor || colors.text,
          width: 88,
          x: 6,
          y: round1(((offset + 0.05 * extraMapRatio) / totalRatio) * 100),
        });
        offset += extraMapRatio;
        return;
      }
    } else if (block.id === "rsvp") {
      unifiedLayers.push({
        accentColor: block.accentColor || colors.accent,
        bgColor: colors.surface || "#ffffff",
        height: round1(((0.9 * r) / totalRatio) * 100),
        id: "party-rsvp",
        kind: "rsvp",
        textColor: colors.text,
        width: 88,
        x: 6,
        y: round1(((offset + 0.05 * r) / totalRatio) * 100),
      });
    }
    offset += r;
  });

  return {
    version: 1,
    blocks: [
      {
        aspectRatio: "9/32",
        background: firstCanvas?.background || colors.background,
        backgroundImage: firstCanvas?.backgroundImage,
        heightRatio: totalRatio,
        id: "main",
        label: "Trang 1",
        layers: unifiedLayers,
        type: "canvas",
      },
    ],
  };
}

export function ensureLayeredInvitation(
  config: InvitationConfig,
): LayeredInvitation {
  const colors = resolveThemeColors(config.theme);
  if (
    config.layered?.version === 1 &&
    Array.isArray(config.layered.blocks) &&
    config.layered.blocks.length > 0
  ) {
    return flattenToUnifiedLayout(config.layered, colors);
  }

  const layers: InvitationLayer[] = [
    {
      fill: colors.surface,
      height: 86,
      id: "auto-bg-card",
      kind: "shape",
      opacity: 0.85,
      shapeId: "rounded-rect",
      stroke: colors.accent,
      strokeWidth: 1,
      width: 88,
      x: 6,
      y: 7,
    },
    {
      align: "center",
      bold: true,
      color: colors.accent,
      field: "headline",
      font: config.theme.fontId,
      height: 13,
      id: "headline",
      kind: "text",
      size: 6.8,
      text: config.content.headline || "Mừng sinh nhật!",
      width: 80,
      x: 10,
      y: 13,
    },
    {
      align: "center",
      bold: true,
      color: colors.text,
      field: "name",
      font: config.theme.fontId,
      height: 14,
      id: "name",
      kind: "text",
      size: 8.2,
      text: config.content.name || "Tên nhân vật chính",
      width: 82,
      x: 9,
      y: 27,
    },
    {
      align: "center",
      bold: false,
      color: colors.accent,
      field: "age",
      font: config.theme.fontId,
      height: 9,
      id: "age",
      kind: "text",
      size: 4.3,
      text: config.content.age || "Tuổi mới thật rực rỡ",
      width: 74,
      x: 13,
      y: 41,
    },
  ];

  if (config.content.imageDataUrl) {
    layers.push({
      id: "cover-photo",
      image: { src: config.content.imageDataUrl },
      kind: "image",
      radius: "arch",
      x: 24,
      y: 52,
      width: 52,
      height: 37,
    });
  } else {
    layers.push({
      color: colors.accent,
      id: "cover-cake",
      kind: "sticker",
      stickerId: "birthday-cake",
      x: 37,
      y: 58,
      width: 26,
      height: 24,
    });
  }

  const fallbackLayout: LayeredInvitation = {
    version: 1,
    blocks: [
      {
        aspectRatio: "4/5",
        background: colors.background,
        id: "cover",
        label: "Bìa thiệp",
        layers,
        type: "canvas",
      },
      {
        accentColor: colors.accent,
        background: colors.surface,
        id: "details",
        label: "Thông tin tiệc",
        textColor: colors.text,
      },
      {
        accentColor: colors.accent,
        background: colors.background,
        id: "rsvp",
        label: "Xác nhận tham dự",
      },
    ],
  };

  return flattenToUnifiedLayout(fallbackLayout, colors);
}

export const layoutOptions: {
  description: string;
  id: LayoutId;
  name: string;
}[] = [
  {
    description: "Cân đối giữa trang, trang trọng và dễ đọc.",
    id: "classic-center",
    name: "Cổ điển cân đối",
  },
  {
    description: "Ảnh nổi bật ở phần đầu, tạo ấn tượng ngay khi mở.",
    id: "photo-hero",
    name: "Ảnh nổi bật",
  },
  {
    description: "Chữ căn trái hiện đại, thời gian và địa điểm chia ô rõ.",
    id: "editorial-split",
    name: "Hiện đại chia ô",
  },
  {
    description: "Khoảng thoáng rộng, chữ lớn tinh tế và tối giản.",
    id: "minimal-card",
    name: "Tối giản tinh tế",
  },
];

export const paletteOptions: {
  accent: string;
  background: string;
  id: PaletteId;
  name: string;
  surface: string;
  text: string;
}[] = [
  {
    accent: "#a83c68",
    background: "#fff0f2",
    id: "rose-blush",
    name: "Nắng hồng",
    surface: "#ffffff",
    text: "#4a1c30",
  },
  {
    accent: "#8a6517",
    background: "#fff7d9",
    id: "sunshine-honey",
    name: "Nắng vàng",
    surface: "#fffdf5",
    text: "#4a360b",
  },
  {
    accent: "#7046a2",
    background: "#f3edff",
    id: "lavender-dream",
    name: "Ánh tím",
    surface: "#fcfaff",
    text: "#341d52",
  },
  {
    accent: "#8c3156",
    background: "#fce9ed",
    id: "berry-chill",
    name: "Hồng trầm",
    surface: "#fff9fa",
    text: "#451428",
  },
  {
    accent: "#5c6846",
    background: "#f1f3e8",
    id: "sage-garden",
    name: "Vườn xanh",
    surface: "#fbfcf8",
    text: "#2c331f",
  },
  {
    accent: "#245b8f",
    background: "#eef6ff",
    id: "sky-breeze",
    name: "Biển nhẹ",
    surface: "#fafdff",
    text: "#15324f",
  },
];

export const fontOptions: {
  fontFamily: string;
  id: FontId;
  name: string;
  sample: string;
}[] = [
  {
    fontFamily: "var(--font-be-vietnam), var(--font-geist-sans), sans-serif",
    id: "modern",
    name: "Hiện đại",
    sample: "Gọn gàng & sắc nét",
  },
  {
    fontFamily: "var(--font-lora), Georgia, serif",
    id: "elegant",
    name: "Thanh lịch",
    sample: "Mềm mại & trang nhã",
  },
  {
    fontFamily: "var(--font-quicksand), var(--font-be-vietnam), sans-serif",
    id: "playful",
    name: "Vui tươi",
    sample: "Thân thiện & đáng yêu",
  },
  {
    fontFamily: "var(--font-dancing-script), cursive",
    id: "script",
    name: "Viết tay bay bổng",
    sample: "Mềm mại, lãng mạn",
  },
  {
    fontFamily: "var(--font-great-vibes), cursive",
    id: "signature",
    name: "Chữ ký nghệ thuật",
    sample: "Nét uốn thiệp mời",
  },
  {
    fontFamily: "var(--font-charm), cursive",
    id: "calligraphy",
    name: "Thư pháp",
    sample: "Nét bút thanh thoát",
  },
  {
    fontFamily: "var(--font-pacifico), cursive",
    id: "festive",
    name: "Nét cọ tiệc vui",
    sample: "Nổi bật & rộn ràng",
  },
  {
    fontFamily: "var(--font-patrick-hand), sans-serif",
    id: "handwriting",
    name: "Chữ viết tay",
    sample: "Gần gũi, tự nhiên",
  },
  {
    fontFamily: "var(--font-playfair), Georgia, serif",
    id: "serif-luxury",
    name: "Sang trọng",
    sample: "Quý phái, cổ điển",
  },
  {
    fontFamily: "var(--font-cormorant), Georgia, serif",
    id: "serif-editorial",
    name: "Tạp chí tinh tế",
    sample: "Thanh mảnh cao cấp",
  },
  {
    fontFamily: "var(--font-comfortaa), sans-serif",
    id: "cute",
    name: "Bo tròn dễ thương",
    sample: "Ngọt ngào, nhẹ nhàng",
  },
  {
    fontFamily: "var(--font-oswald), sans-serif",
    id: "bold-display",
    name: "Tiêu đề đậm",
    sample: "Mạnh mẽ & thu hút",
  },
  {
    fontFamily: "var(--font-pinyon-script), cursive",
    id: "script-royal",
    name: "Viết tay hoàng gia",
    sample: "Kiêu sa, trang trọng",
  },
  {
    fontFamily: "var(--font-allura), cursive",
    id: "script-soft",
    name: "Uốn lượn mềm mại",
    sample: "Nhẹ nhàng bay bổng",
  },
  {
    fontFamily: "var(--font-alex-brush), cursive",
    id: "brush-classic",
    name: "Cọ bút cổ điển",
    sample: "Nét cọ thanh lịch",
  },
  {
    fontFamily: "var(--font-montecarlo), cursive",
    id: "calligraphy-romance",
    name: "Lãng mạn dịu êm",
    sample: "Thiệp mời tinh tế",
  },
  {
    fontFamily: "var(--font-mali), sans-serif",
    id: "cute-hand",
    name: "Đáng yêu viết tay",
    sample: "Hồn nhiên, dễ thương",
  },
  {
    fontFamily: "var(--font-pangolin), sans-serif",
    id: "comic-kids",
    name: "Nhí nhảnh tuổi thơ",
    sample: "Tinh nghịch, sinh động",
  },
  {
    fontFamily: "var(--font-itim), sans-serif",
    id: "itim-soft",
    name: "Tròn trịa ngộ nghĩnh",
    sample: "Dễ đọc, thân thiện",
  },
  {
    fontFamily: "var(--font-baloo), sans-serif",
    id: "bubble-fun",
    name: "Nổi bật vui nhộn",
    sample: "Phù hợp tiệc bé",
  },
  {
    fontFamily: "var(--font-lobster), cursive",
    id: "retro-brush",
    name: "Cổ điển ấn tượng",
    sample: "Đậm nét nổi bật",
  },
  {
    fontFamily: "var(--font-amatic), sans-serif",
    id: "tall-sketch",
    name: "Nét cao nghệ thuật",
    sample: "Phóng khoáng tự nhiên",
  },
  {
    fontFamily: "var(--font-prata), Georgia, serif",
    id: "serif-classic",
    name: "Thanh tao sắc nét",
    sample: "Sang trọng hiện đại",
  },
  {
    fontFamily: "var(--font-fraunces), Georgia, serif",
    id: "serif-warm",
    name: "Cổ điển ấm áp",
    sample: "Mềm mại có chân",
  },
];

export const frameOptions: {
  id: FrameId;
  name: string;
}[] = [
  { id: "none", name: "Không khung" },
  { id: "double-line", name: "Viền đôi" },
  { id: "floral-corners", name: "Góc hoa văn" },
  { id: "dashed-stamp", name: "Nét đứt" },
];

export const effectOptions: {
  id: EffectId;
  name: string;
}[] = [
  { id: "none", name: "Không hiệu ứng" },
  { id: "confetti", name: "Pháo giấy" },
  { id: "sparkles", name: "Lấp lánh" },
  { id: "bubbles", name: "Bong bóng" },
];

export function resolveThemeColors(theme: InvitationTheme) {
  const base =
    paletteOptions.find((item) => item.id === theme.paletteId) ??
    paletteOptions[0];

  const background = theme.customBackground || base.background;
  const accent = theme.customAccent || base.accent;

  return {
    accent,
    background,
    surface: base.surface,
    text: theme.customAccent ? accent : base.text,
  };
}

export function resolveFontFamily(fontId: FontId): string {
  return (
    fontOptions.find((item) => item.id === fontId)?.fontFamily ??
    fontOptions[0].fontFamily
  );
}

export function getSafeHttpUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    return null;
  }

  return null;
}

export function resolveGoogleMapsLink(
  rawUrl?: string,
  venue?: string,
): string | null {
  const safe = rawUrl ? getSafeHttpUrl(rawUrl) : null;
  if (safe) return safe;

  const query = venue?.trim();
  if (!query) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function resolveGoogleMapsEmbedUrl(
  rawUrl?: string,
  venue?: string,
): string | null {
  const query = venue?.trim();
  if (query) {
    return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  }

  const safe = rawUrl ? getSafeHttpUrl(rawUrl) : null;
  if (!safe) return null;

  try {
    const parsed = new URL(safe);
    const host = parsed.hostname.toLowerCase();
    if (!host.includes("google.")) return null;

    const qParam = parsed.searchParams.get("q") || parsed.searchParams.get("query");
    if (qParam) {
      return `https://maps.google.com/maps?q=${encodeURIComponent(qParam)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
    }

    const placeMatch = parsed.pathname.match(/\/maps\/place\/([^/]+)/);
    if (placeMatch?.[1]) {
      return `https://maps.google.com/maps?q=${encodeURIComponent(decodeURIComponent(placeMatch[1].replaceAll("+", " ")))}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
    }
  } catch {
    return null;
  }

  return null;
}
