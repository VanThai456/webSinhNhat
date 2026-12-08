import type { CategorySlug } from "./invitation-catalog";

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

export type FontId = "modern" | "elegant" | "playful";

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

export type InvitationTheme = {
  customAccent?: string;
  customBackground?: string;
  effectId: EffectId;
  fontId: FontId;
  frameId: FrameId;
  layoutId: LayoutId;
  paletteId: PaletteId;
};

export type InvitationSections = {
  showAge: boolean;
  showImage: boolean;
  showMessage: boolean;
  showRsvp: boolean;
  showVenueMap: boolean;
};

export type InvitationConfig = {
  categorySlug: CategorySlug;
  content: InvitationDetails;
  sections: InvitationSections;
  templateId: string;
  theme: InvitationTheme;
};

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

