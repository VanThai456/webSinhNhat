import type { StaticImageData } from "next/image";
import lon11 from "@/assets/image/Lon11.jpeg";
import lon13 from "@/assets/image/lon13.jpeg";
import lon17 from "@/assets/image/lon17.jpeg";
import lon19 from "@/assets/image/lon19.jpeg";
import lon20 from "@/assets/image/lon20.jpeg";
import nangHongCover from "@/assets/image/NangHong.png";
import sn10 from "@/assets/image/SN10.jpeg";
import sn11 from "@/assets/image/SN11.jpeg";
import sn14 from "@/assets/image/SN14.jpeg";
import sn16 from "@/assets/image/SN16.jpeg";
import sn18 from "@/assets/image/SN18.jpeg";
import thoiNoi1 from "@/assets/image/ThoiNoi.png";
import thoiNoi11 from "@/assets/image/ThoiNoi11.jpeg";
import thoiNoi12 from "@/assets/image/ThoiNoi12.jpeg";
import thoiNoi13 from "@/assets/image/ThoiNoi13.jpeg";
import thoiNoi15 from "@/assets/image/ThoiNoi15.jpeg";
import tre11 from "@/assets/image/tre11.jpeg";
import tre13 from "@/assets/image/tre13.jpeg";
import tre16 from "@/assets/image/tre16.jpeg";
import tre17 from "@/assets/image/tre17.jpeg";
import tre19 from "@/assets/image/tre19.jpeg";
import treTrung3 from "@/assets/image/TreTrung3.jpeg";
import treTrung12 from "@/assets/image/TreTrung12.jpeg";
import treTrung13 from "@/assets/image/TreTrung13.jpeg";
import treTrung17 from "@/assets/image/TreTrung17.jpeg";
import treTrung19 from "@/assets/image/TreTrung19.jpeg";

export const TEMPLATE_GALLERY_COVERS: Record<string, StaticImageData> = {
  "ngay-dau-tien": nangHongCover,
  "cung-thoi-nen": sn10,
  "dem-dang-nho": treTrung13,
  "sinh-nhat-that-chill": tre17,
  "dip-am-ap": lon20,
  "may-trang-be-tho": thoiNoi1,
  "vuon-keo-ngot": sn16,
  "anh-sao-neon": treTrung3,
  "nang-ha-nhiet-doi": tre13,
  "giai-dieu-hoang-hon": lon13,
  "a-dong-phuc-loc": thoiNoi15,
  "le-hoi-rung-xanh": sn11,
  "tap-chi-thanh-xuan": treTrung12,
  "hoang-hon-tren-bien": tre11,
  "bach-kim-sang-trong": lon19,
  "vuon-hoa-dau-doi": thoiNoi12,
  "nang-bien-tuoi-tho": sn14,
  "giai-dieu-tuoi-16": treTrung17,
  "anh-den-thanh-pho": tre16,
  "vuon-ngoc-luc-bao": lon11,
  "oai-huong-thien-than": thoiNoi13,
  "vu-tru-tuoi-tho": sn18,
  "mua-dong-xanh": treTrung19,
  "tiem-banh-paris": tre19,
  "hoang-hon-nui-rung": lon17,
};

export const SAMPLE_DEMO_COVERS: Record<string, string> = {
  ...Object.fromEntries(
    Object.entries(TEMPLATE_GALLERY_COVERS).map(([id, img]) => [id, img.src]),
  ),
  // Mẫu Nắng hồng dùng ảnh Thôi nôi 11 bên trong khung thiệp mẫu để hợp bố cục chân dung.
  "ngay-dau-tien": thoiNoi11.src,
};

export function getTemplateCover(sampleId: string): StaticImageData {
  return TEMPLATE_GALLERY_COVERS[sampleId] ?? nangHongCover;
}
