import lon13 from "@/assets/image/lon13.jpeg";
import sn14 from "@/assets/image/SN14.jpeg";
import thoiNoi1 from "@/assets/image/ThoiNoi.png";
import thoiNoi12 from "@/assets/image/ThoiNoi12.jpeg";
import tre17 from "@/assets/image/tre17.jpeg";
import treTrung13 from "@/assets/image/TreTrung13.jpeg";
import {
  createConfigFromSample,
  type SampleInvitation,
} from "./invitation-catalog";
import type { InvitationConfig } from "./invitation-config";
import { SAMPLE_DEMO_COVERS } from "./template-covers";

const SAMPLE_DEMO_NAMES: Record<string, string> = {
  "a-dong-phuc-loc": "Bé Minh Nhật",
  "anh-den-thanh-pho": "Linh Đan",
  "anh-sao-neon": "Khánh Linh",
  "bach-kim-sang-trong": "Chú Hùng & Gia Đình",
  "cung-thoi-nen": "Bé Minh Khang",
  "dem-dang-nho": "Gia Hân",
  "dip-am-ap": "Anh Minh & Gia đình",
  "giai-dieu-hoang-hon": "Cô Lan & Gia Đình",
  "giai-dieu-tuoi-16": "Hoàng Lâm",
  "hoang-hon-nui-rung": "Chú Tuấn & Gia Đình",
  "hoang-hon-tren-bien": "Minh Quân",
  "le-hoi-rung-xanh": "Bé Thiên Ân",
  "may-trang-be-tho": "Bé Gia Huy",
  "mua-dong-xanh": "Tuấn Kiệt",
  "nang-bien-tuoi-tho": "Bé Tuệ Nhi",
  "nang-ha-nhiet-doi": "Hoàng Nam",
  "ngay-dau-tien": "Bé An",
  "oai-huong-thien-than": "Bé An Nhiên",
  "sinh-nhat-that-chill": "Thảo Vy",
  "tap-chi-thanh-xuan": "Khánh Vy",
  "tiem-banh-paris": "Bảo Trâm",
  "vu-tru-tuoi-tho": "Bé Hải Đăng",
  "vuon-hoa-dau-doi": "Bé Thảo Nhi",
  "vuon-keo-ngot": "Bé Bảo Châu",
  "vuon-ngoc-luc-bao": "Cô Hương & Gia Đình",
};

export { SAMPLE_DEMO_COVERS };

export function createDemoConfigForSample(
  sample: SampleInvitation,
): InvitationConfig {
  const base = createConfigFromSample(sample);

  return {
    ...base,
    content: {
      ...base.content,
      age: sample.ageLine,
      date: "2026-12-20",
      galleryImages: [
        { src: thoiNoi12.src },
        { src: sn14.src },
        { src: treTrung13.src },
        { src: tre17.src },
        { src: lon13.src },
      ],
      headline: sample.headline,
      imageDataUrl: SAMPLE_DEMO_COVERS[sample.id] ?? thoiNoi1.src,
      mapUrl: "https://maps.google.com/?q=Ho+Chi+Minh+City",
      message:
        "Mỗi khoảnh khắc bên nhau đều là một món quà. Gia đình mong được cùng bạn lưu giữ kỷ niệm đáng nhớ trong ngày vui này.",
      name: SAMPLE_DEMO_NAMES[sample.id] ?? "Nhân vật chính",
      time: "18:30",
      venue: "Nhà của gia đình · Thành phố Hồ Chí Minh",
    },
  };
}
