import hero3 from "@/assets/image/hero3.jpg";
import hero5 from "@/assets/image/hero5.jpg";
import hero6 from "@/assets/image/hero6.jpg";
import {
  createBlankInvitationConfig,
  type SampleInvitation,
} from "./invitation-catalog";
import type { InvitationConfig } from "./invitation-config";

const SAMPLE_DEMO_NAMES: Record<string, string> = {
  "cung-thoi-nen": "Bé Minh Khang",
  "dem-dang-nho": "Gia Hân",
  "dip-am-ap": "Anh Minh & Gia đình",
  "ngay-dau-tien": "Bé An",
  "sinh-nhat-that-chill": "Thảo Vy",
};

export function createDemoConfigForSample(
  sample: SampleInvitation,
): InvitationConfig {
  const base = createBlankInvitationConfig(sample.categorySlug);

  return {
    ...base,
    content: {
      ...base.content,
      age: sample.ageLine,
      date: "2026-12-20",
      galleryImages: [
        { src: hero3.src },
        { src: hero6.src },
        { src: hero5.src },
        { src: hero3.src },
      ],
      headline: sample.headline,
      imageDataUrl: hero5.src,
      message:
        "Mỗi khoảnh khắc bên nhau đều là một món quà. Gia đình mong được cùng bạn lưu giữ kỷ niệm đáng nhớ trong ngày vui này.",
      name: SAMPLE_DEMO_NAMES[sample.id] ?? "Nhân vật chính",
      time: "10:30",
      venue: "Nhà của gia đình · Thành phố Hồ Chí Minh",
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
      ...base.theme,
      effectId: sample.effectId,
      fontId: sample.fontId,
      frameId: sample.frameId,
      layoutId: sample.layoutId,
      paletteId: sample.paletteId,
    },
  };
}
