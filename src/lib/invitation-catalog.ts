import type {
  EffectId,
  FontId,
  FrameId,
  InvitationConfig,
  LayoutId,
  PaletteId,
} from "./invitation-config";

export const categories = [
  {
    age: "0-1 tuổi",
    description: "Những kỷ niệm đầu đời, ngọt ngào và đáng nhớ.",
    name: "Thôi nôi",
    number: "01",
    slug: "thoi-noi",
  },
  {
    age: "2-10 tuổi",
    description: "Sắc màu vui nhộn cho ngày sinh nhật của bé.",
    name: "Trẻ em",
    number: "02",
    slug: "tre-em",
  },
  {
    age: "11-17 tuổi",
    description: "Cá tính riêng cho những năm tháng rực rỡ.",
    name: "Thiếu niên",
    number: "03",
    slug: "thieu-nien",
  },
  {
    age: "18-35 tuổi",
    description: "Phong cách trẻ trung cho một ngày thật riêng.",
    name: "Trẻ trung",
    number: "04",
    slug: "tre-trung",
  },
  {
    age: "Từ 36 tuổi",
    description: "Thanh lịch, ấm áp và phù hợp với từng dịp vui.",
    name: "Người lớn",
    number: "05",
    slug: "nguoi-lon",
  },
] as const;

export type CategorySlug = (typeof categories)[number]["slug"];

export type SampleInvitation = {
  accent: string;
  ageLine: string;
  background: string;
  categorySlug: CategorySlug;
  effectId: EffectId;
  fontId: FontId;
  frameId: FrameId;
  headline: string;
  id: string;
  layoutId: LayoutId;
  name: string;
  paletteId: PaletteId;
};

export const CUSTOM_TEMPLATE_ID = "tu-tao";

export const sampleInvitations: SampleInvitation[] = [
  {
    accent: "#a83c68",
    ageLine: "Mừng bé tròn 1 tuổi",
    background: "#fff0f2",
    categorySlug: "thoi-noi",
    effectId: "bubbles",
    fontId: "playful",
    frameId: "floral-corners",
    headline: "Ngày đầu tiên",
    id: "ngay-dau-tien",
    layoutId: "classic-center",
    name: "Nắng hồng",
    paletteId: "rose-blush",
  },
  {
    accent: "#8a6517",
    ageLine: "Một ngày vui rực rỡ",
    background: "#fff7d9",
    categorySlug: "tre-em",
    effectId: "confetti",
    fontId: "playful",
    frameId: "dashed-stamp",
    headline: "Cùng thổi nến nhé!",
    id: "cung-thoi-nen",
    layoutId: "photo-hero",
    name: "Sắc màu tuổi thơ",
    paletteId: "sunshine-honey",
  },
  {
    accent: "#7046a2",
    ageLine: "Tuổi mới thật rực rỡ",
    background: "#f3edff",
    categorySlug: "thieu-nien",
    effectId: "sparkles",
    fontId: "modern",
    frameId: "double-line",
    headline: "Đêm đáng nhớ",
    id: "dem-dang-nho",
    layoutId: "editorial-split",
    name: "Ánh tím",
    paletteId: "lavender-dream",
  },
  {
    accent: "#8c3156",
    ageLine: "Tối nay là của mình",
    background: "#fce9ed",
    categorySlug: "tre-trung",
    effectId: "sparkles",
    fontId: "modern",
    frameId: "none",
    headline: "Sinh nhật thật chill",
    id: "sinh-nhat-that-chill",
    layoutId: "minimal-card",
    name: "Hẹn nhau tối nay",
    paletteId: "berry-chill",
  },
  {
    accent: "#5c6846",
    ageLine: "Mời bạn đến chung vui",
    background: "#f1f3e8",
    categorySlug: "nguoi-lon",
    effectId: "none",
    fontId: "elegant",
    frameId: "double-line",
    headline: "Một dịp thật ấm áp",
    id: "dip-am-ap",
    layoutId: "classic-center",
    name: "Vườn thanh lịch",
    paletteId: "sage-garden",
  },
];

export function createConfigFromSample(
  sample: SampleInvitation,
): InvitationConfig {
  return {
    categorySlug: sample.categorySlug,
    content: {
      age: sample.ageLine,
      date: "",
      galleryImages: [],
      headline: sample.headline,
      imageDataUrl: "",
      mapUrl: "",
      message: "",
      name: "",
      time: "",
      venue: "",
    },
    sections: {
      showAge: true,
      showImage: true,
      showMessage: true,
      showRsvp: true,
      showVenueMap: true,
    },
    templateId: sample.id,
    theme: {
      effectId: sample.effectId,
      fontId: sample.fontId,
      frameId: sample.frameId,
      layoutId: sample.layoutId,
      paletteId: sample.paletteId,
    },
  };
}

export function createBlankInvitationConfig(
  categorySlug: CategorySlug = "tre-trung",
): InvitationConfig {
  return {
    categorySlug,
    content: {
      age: "",
      date: "",
      galleryImages: [],
      headline: "Mừng sinh nhật!",
      imageDataUrl: "",
      mapUrl: "",
      message: "",
      name: "",
      time: "",
      venue: "",
    },
    sections: {
      showAge: true,
      showImage: true,
      showMessage: true,
      showRsvp: true,
      showVenueMap: true,
    },
    templateId: CUSTOM_TEMPLATE_ID,
    theme: {
      effectId: "sparkles",
      fontId: "modern",
      frameId: "double-line",
      layoutId: "classic-center",
      paletteId: "rose-blush",
    },
  };
}
