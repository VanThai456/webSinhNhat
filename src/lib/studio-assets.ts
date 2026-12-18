import lon1 from "@/assets/image/Lon.jpeg";
import lon3 from "@/assets/image/Lon3.jpeg";
import sn1 from "@/assets/image/SN1.jpeg";
import thoiNoi1 from "@/assets/image/ThoiNoi.png";
import tre1 from "@/assets/image/Tre1.jpeg";
import treTrung1 from "@/assets/image/TreTrung.jpeg";
import {
  KHO_KHUNG_BANG_RON_ITEMS,
  KHO_KHUNG_BANG_RON_SRCS,
  type KhoBangRonStickerId,
  type KhoKhungStickerId,
} from "./kho-khung-bang-ron-assets";
import {
  KHO_DONG_NHAN_VAT_ITEMS,
  KHO_DONG_NHAN_VAT_SRCS,
  type KhoDongVatStickerId,
  type KhoNhanVatStickerId,
} from "./kho-nhan-vat-assets";
import {
  KHO_SO_STICKER_ITEMS,
  KHO_SO_STICKER_SRCS,
  type KhoSoStickerId,
} from "./kho-so-assets";
import khoHoa01 from "@/assets/KhoHoa/01_bo_hoa_huong_duong_kraft.svg";
import khoHoa02 from "@/assets/KhoHoa/02_bo_hoa_hong_pastel.svg";
import khoHoa03 from "@/assets/KhoHoa/03_bo_hoa_sticker_vien_den.svg";
import khoHoa04 from "@/assets/KhoHoa/04_bo_hoa_tulip_do_hong.svg";
import khoHoa05 from "@/assets/KhoHoa/05_bo_hoa_oai_huong_lavender.svg";
import khoHoa06 from "@/assets/KhoHoa/06_bo_hoa_cuc_hoa_mi_tu_nhien.svg";
import khoHoa07 from "@/assets/KhoHoa/07_canh_hoa_huong_duong_don.svg";
import khoHoa08 from "@/assets/KhoHoa/08_canh_hoa_hong_don.svg";
import khoHoa09 from "@/assets/KhoHoa/09_canh_hoa_anh_dao.svg";
import khoHoa10 from "@/assets/KhoHoa/10_canh_la_bach_dan_eucalyptus.svg";
import khoHoa11 from "@/assets/KhoHoa/11_canh_hoa_mau_don.svg";
import tt01 from "@/assets/TrangTri/01_banh_kem_3_tang_dau_tay.svg";
import tt02 from "@/assets/TrangTri/02_banh_cupcake_cherry.svg";
import tt03 from "@/assets/TrangTri/03_chum_bong_bay_pastel.svg";
import tt04 from "@/assets/TrangTri/04_bong_bay_so_18_vang_kim.svg";
import tt05 from "@/assets/TrangTri/05_bong_bay_ngoi_sao_trai_tim.svg";
import tt06 from "@/assets/TrangTri/06_day_co_tam_giac_trang_tri.svg";
import tt07 from "@/assets/TrangTri/07_bang_ron_happy_birthday.svg";
import tt08 from "@/assets/TrangTri/08_mu_sinh_nhat_chop_nhon.svg";
import tt09 from "@/assets/TrangTri/09_hop_qua_do_no_vang.svg";
import tt10 from "@/assets/TrangTri/10_chong_3_hop_qua_sinh_nhat.svg";
import tt11 from "@/assets/TrangTri/11_phao_giay_party_popper.svg";
import tt12 from "@/assets/TrangTri/12_hai_ly_champagne_chuc_mung.svg";
import tt13 from "@/assets/TrangTri/13_bo_hoa_huong_duong_kraft.svg";
import tt14 from "@/assets/TrangTri/14_bo_hoa_hong_pastel.svg";
import tt15 from "@/assets/TrangTri/15_bo_hoa_tulip_do_hong.svg";
import tt16 from "@/assets/TrangTri/16_vong_hoa_nguyet_que_sinh_nhat.svg";
import tt17 from "@/assets/TrangTri/17_bo_hoa_cuc_hoa_mi.svg";
import tt18 from "@/assets/TrangTri/18_gau_bong_om_trai_tim.svg";
import tt19 from "@/assets/TrangTri/19_vuong_mien_sinh_nhat.svg";
import tt20 from "@/assets/TrangTri/20_nen_so_1_tuoi.svg";
import tt21 from "@/assets/TrangTri/21_thiep_moi_sinh_nhat.svg";
import tt22 from "@/assets/TrangTri/22_kinh_ram_tiec_sinh_nhat.svg";
import tt23 from "@/assets/TrangTri/23_may_anh_polaroid_ky_niem.svg";
import tt24 from "@/assets/TrangTri/24_dia_nhac_vinyl_tiec_vui.svg";
import tt25 from "@/assets/TrangTri/25_ly_tra_sua_tran_chau_tiec_ngot.svg";
import tt26 from "@/assets/TrangTri/26_keo_mut_xoan_cau_vong.svg";
import tt27 from "@/assets/TrangTri/27_banh_macaron_3_mau.svg";
import tt28 from "@/assets/TrangTri/28_phao_hoa_ngoi_sao_lap_lanh.svg";
import tt29 from "@/assets/TrangTri/29_ken_thoi_tiec_sinh_nhat.svg";
import tt30 from "@/assets/TrangTri/30_huy_hieu_its_my_birthday.svg";

function resolveAssetSrc(asset: string | { src: string }): string {
  return typeof asset === "string" ? asset : asset.src;
}

export type ExternalSvgStickerId =
  | "khohoa-bo-huong-duong"
  | "khohoa-bo-hong-pastel"
  | "khohoa-bo-sticker"
  | "khohoa-bo-tulip"
  | "khohoa-bo-oai-huong"
  | "khohoa-bo-cuc-hoa-mi"
  | "khohoa-canh-huong-duong"
  | "khohoa-canh-hong"
  | "khohoa-canh-anh-dao"
  | "khohoa-canh-bach-dan"
  | "khohoa-canh-mau-don"
  | "trangtri-banh-3-tang"
  | "trangtri-cupcake-cherry"
  | "trangtri-chum-bong-pastel"
  | "trangtri-bong-so-18"
  | "trangtri-bong-sao-tim"
  | "trangtri-day-co-tam-giac"
  | "trangtri-bang-ron-hb"
  | "trangtri-mu-sinh-nhat"
  | "trangtri-hop-qua-do"
  | "trangtri-chong-3-qua"
  | "trangtri-phao-giay-popper"
  | "trangtri-ly-champagne"
  | "trangtri-bo-huong-duong"
  | "trangtri-bo-hong-pastel"
  | "trangtri-bo-tulip"
  | "trangtri-vong-nguyet-que"
  | "trangtri-bo-cuc-mi"
  | "trangtri-gau-om-tim"
  | "trangtri-vuong-mien"
  | "trangtri-nen-so-1"
  | "trangtri-thiep-moi"
  | "trangtri-kinh-ram-tiec"
  | "trangtri-polaroid-ky-niem"
  | "trangtri-dia-vinyl"
  | "trangtri-tra-sua-ngot"
  | "trangtri-keo-cau-vong"
  | "trangtri-macaron-3-mau"
  | "trangtri-phao-hoa-sao"
  | "trangtri-ken-thoi-tiec"
  | "trangtri-huy-hieu-bday"
  | KhoSoStickerId
  | KhoDongVatStickerId
  | KhoNhanVatStickerId
  | KhoKhungStickerId
  | KhoBangRonStickerId;

export const EXTERNAL_SVG_STICKER_SRCS: Record<ExternalSvgStickerId, string> = {
  "khohoa-bo-huong-duong": resolveAssetSrc(khoHoa01),
  "khohoa-bo-hong-pastel": resolveAssetSrc(khoHoa02),
  "khohoa-bo-sticker": resolveAssetSrc(khoHoa03),
  "khohoa-bo-tulip": resolveAssetSrc(khoHoa04),
  "khohoa-bo-oai-huong": resolveAssetSrc(khoHoa05),
  "khohoa-bo-cuc-hoa-mi": resolveAssetSrc(khoHoa06),
  "khohoa-canh-huong-duong": resolveAssetSrc(khoHoa07),
  "khohoa-canh-hong": resolveAssetSrc(khoHoa08),
  "khohoa-canh-anh-dao": resolveAssetSrc(khoHoa09),
  "khohoa-canh-bach-dan": resolveAssetSrc(khoHoa10),
  "khohoa-canh-mau-don": resolveAssetSrc(khoHoa11),
  "trangtri-banh-3-tang": resolveAssetSrc(tt01),
  "trangtri-cupcake-cherry": resolveAssetSrc(tt02),
  "trangtri-chum-bong-pastel": resolveAssetSrc(tt03),
  "trangtri-bong-so-18": resolveAssetSrc(tt04),
  "trangtri-bong-sao-tim": resolveAssetSrc(tt05),
  "trangtri-day-co-tam-giac": resolveAssetSrc(tt06),
  "trangtri-bang-ron-hb": resolveAssetSrc(tt07),
  "trangtri-mu-sinh-nhat": resolveAssetSrc(tt08),
  "trangtri-hop-qua-do": resolveAssetSrc(tt09),
  "trangtri-chong-3-qua": resolveAssetSrc(tt10),
  "trangtri-phao-giay-popper": resolveAssetSrc(tt11),
  "trangtri-ly-champagne": resolveAssetSrc(tt12),
  "trangtri-bo-huong-duong": resolveAssetSrc(tt13),
  "trangtri-bo-hong-pastel": resolveAssetSrc(tt14),
  "trangtri-bo-tulip": resolveAssetSrc(tt15),
  "trangtri-vong-nguyet-que": resolveAssetSrc(tt16),
  "trangtri-bo-cuc-mi": resolveAssetSrc(tt17),
  "trangtri-gau-om-tim": resolveAssetSrc(tt18),
  "trangtri-vuong-mien": resolveAssetSrc(tt19),
  "trangtri-nen-so-1": resolveAssetSrc(tt20),
  "trangtri-thiep-moi": resolveAssetSrc(tt21),
  "trangtri-kinh-ram-tiec": resolveAssetSrc(tt22),
  "trangtri-polaroid-ky-niem": resolveAssetSrc(tt23),
  "trangtri-dia-vinyl": resolveAssetSrc(tt24),
  "trangtri-tra-sua-ngot": resolveAssetSrc(tt25),
  "trangtri-keo-cau-vong": resolveAssetSrc(tt26),
  "trangtri-macaron-3-mau": resolveAssetSrc(tt27),
  "trangtri-phao-hoa-sao": resolveAssetSrc(tt28),
  "trangtri-ken-thoi-tiec": resolveAssetSrc(tt29),
  "trangtri-huy-hieu-bday": resolveAssetSrc(tt30),
  ...KHO_SO_STICKER_SRCS,
  ...KHO_DONG_NHAN_VAT_SRCS,
  ...KHO_KHUNG_BANG_RON_SRCS,
};

export type StudioStickerId =
  | "birthday-cake"
  | "candle-one"
  | "balloons"
  | "bow-ribbon"
  | "crown"
  | "gift-box"
  | "confetti-burst"
  | "flower-branch"
  | "sparkle-star"
  | "heart-seal"
  | "party-hat"
  | "champagne"
  | "cupcake"
  | "lollipop"
  | "bunting-flags"
  | "teddy-bear"
  | "paper-lantern"
  | "camera-polaroid"
  | "gift-card"
  | "rainbow-pastel"
  | "moon-clouds"
  | "music-notes"
  | "diamond-gem"
  | "ribbon-swirl"
  | "floral-wreath"
  | "rose-corner"
  | "daisy-cluster"
  | "eucalyptus-leaf"
  | "badge-happy-bday"
  | "badge-save-date"
  | "seal-one-year"
  | "stamp-frame"
  | "cake-slice"
  | "star-balloon"
  | "ice-cream"
  | "donut-sprinkles"
  | "macaron-stack"
  | "milk-tea"
  | "magic-wand"
  | "bunny-party"
  | "kitty-cake"
  | "shiba-smile"
  | "duck-yellow"
  | "dino-cute"
  | "astro-star"
  | "panda-love"
  | "fireworks-gold"
  | "fairy-lights"
  | "butterfly-pastel"
  | "wax-seal"
  | "disco-ball"
  | "clapperboard"
  | "ticket-vip"
  | "tulip-bouquet"
  | "sunflower"
  | "cherry-blossom"
  | "lavender-sprig"
  | "baby-breath"
  | "palm-gold"
  | "badge-make-wish"
  | "badge-best-day"
  | "badge-cheers"
  | "badge-celebrate"
  | "ribbon-banner"
  | ExternalSvgStickerId;

export type StudioStickerCategory =
  | "birthday"
  | "character"
  | "animal"
  | "decor"
  | "floral"
  | "badge"
  | "frame"
  | "banner"
  | "number";

export type StudioShapeCategory = "shape" | "frame" | "divider";

export type StudioShapeId =
  | "rounded-rect"
  | "circle"
  | "arch"
  | "pill"
  | "divider"
  | "square"
  | "triangle"
  | "diamond"
  | "hexagon"
  | "star"
  | "heart"
  | "cloud"
  | "speech-bubble"
  | "double-frame"
  | "dashed-frame"
  | "ticket-frame"
  | "scallop-frame"
  | "polaroid-frame"
  | "arch-double"
  | "divider-diamond";

export type CalendarStyleId =
  | "default"
  | "framed"
  | "minimal"
  | "soft"
  | "arch"
  | "notebook"
  | "polaroid"
  | "glass"
  | "floral"
  | "dark";
export type CountdownStyleId =
  | "default"
  | "boxes"
  | "circles"
  | "pill"
  | "flip"
  | "ticket"
  | "glass"
  | "diamonds"
  | "banner"
  | "minimal";
export type DetailsStyleId =
  | "default"
  | "framed"
  | "ticket"
  | "arch"
  | "timeline"
  | "minimal"
  | "glass"
  | "polaroid"
  | "ribbon"
  | "dark";
export type MapStyleId =
  | "default"
  | "framed"
  | "floating"
  | "split"
  | "ticket"
  | "arch"
  | "polaroid"
  | "glass"
  | "dark";
export type RsvpStyleId =
  | "default"
  | "framed"
  | "envelope"
  | "soft"
  | "ticket"
  | "arch"
  | "glass"
  | "dark"
  | "minimal";
export type CalendarMarkerId = "heart" | "circle" | "ring" | "star" | "cake";
export type ImageRadiusId = "none" | "rounded" | "pill" | "circle" | "arch";
export type BlockAspectRatioId = "4/5" | "5/4" | "1/1" | "9/16" | "9/24" | "9/32";
export {
  STUDIO_MUSIC_CATEGORIES,
  STUDIO_MUSIC_OPTIONS,
  isSafeAudioSource,
  resolveInvitationMusicSrc,
  type MusicCategory,
  type MusicId,
  type StudioMusicOption,
} from "./music-assets";
export type LayerBorderStyleId = "solid" | "dashed" | "dotted";
export type LayerShadowId = "none" | "soft" | "medium" | "strong" | "glow";
export type LayerAnimationLoopId =
  | "none"
  | "sway"
  | "shake"
  | "spin"
  | "float"
  | "pulse"
  | "blink"
  | "bounce";
export type LayerAnimationSpeed = "slow" | "normal" | "fast";
export type LayerClickActionId =
  | "none"
  | "url"
  | "scroll-rsvp"
  | "scroll-map"
  | "confetti"
  | "toggle-music";

export type LayerEnterCategory =
  | "fade"
  | "slide"
  | "zoom"
  | "bounce"
  | "flip";

export type LayerEnterAnimationId =
  | "none"
  | "fade"
  | "fade-up"
  | "fade-down"
  | "fade-left"
  | "fade-right"
  | "slide-up"
  | "slide-down"
  | "slide-left"
  | "slide-right"
  | "zoom-in"
  | "zoom-out"
  | "zoom-up"
  | "bounce-in"
  | "bounce-up"
  | "bounce-down"
  | "elastic"
  | "spin-half"
  | "flip-x"
  | "flip-y"
  | "tilt-in";

export type LayerEasingId = "ease-out" | "ease-in-out" | "linear" | "spring";
export type ParticlePresetId =
  | "sparkles"
  | "snow"
  | "fireworks"
  | "confetti"
  | "hearts"
  | "petals"
  | "bubbles";
export type ParticleDensityId = "low" | "medium" | "high";
export type ParticleSizeId = "sm" | "md" | "lg";

export const STUDIO_STICKERS: {
  aspect?: number;
  category: StudioStickerCategory;
  defaultColor: string;
  id: StudioStickerId;
  name: string;
}[] = [
  { aspect: 1.05, category: "birthday", defaultColor: "#e16b8c", id: "trangtri-banh-3-tang", name: "Bánh kem 3 tầng" },
  { aspect: 1.13, category: "birthday", defaultColor: "#e88a68", id: "trangtri-cupcake-cherry", name: "Cupcake cherry" },
  { aspect: 1.21, category: "birthday", defaultColor: "#e67c9b", id: "trangtri-chum-bong-pastel", name: "Chùm bóng pastel" },
  { aspect: 0.84, category: "birthday", defaultColor: "#eab308", id: "trangtri-bong-so-18", name: "Bóng bay số 18" },
  { aspect: 1, category: "birthday", defaultColor: "#e16b8c", id: "trangtri-bong-sao-tim", name: "Bóng sao & tim" },
  { aspect: 1.2, category: "birthday", defaultColor: "#cf6f4d", id: "trangtri-mu-sinh-nhat", name: "Mũ chóp sinh nhật" },
  { aspect: 1.06, category: "birthday", defaultColor: "#e11d48", id: "trangtri-hop-qua-do", name: "Hộp quà nơ vàng" },
  { aspect: 1.11, category: "birthday", defaultColor: "#cf6f4d", id: "trangtri-chong-3-qua", name: "Chồng 3 hộp quà" },
  { aspect: 1, category: "birthday", defaultColor: "#eab308", id: "trangtri-ly-champagne", name: "Hai ly champagne" },
  { aspect: 0.72, category: "birthday", defaultColor: "#eab308", id: "trangtri-vuong-mien", name: "Vương miện tiệc" },
  { aspect: 1.5, category: "birthday", defaultColor: "#d97757", id: "trangtri-nen-so-1", name: "Nến số 1 tuổi" },
  { aspect: 1.36, category: "birthday", defaultColor: "#b47b56", id: "trangtri-tra-sua-ngot", name: "Ly trà sữa ngọt" },
  { aspect: 1.36, category: "birthday", defaultColor: "#ec4899", id: "trangtri-keo-cau-vong", name: "Kẹo mút cầu vồng" },
  { aspect: 1.06, category: "birthday", defaultColor: "#e16b8c", id: "trangtri-macaron-3-mau", name: "Bánh macaron 3 màu" },
  { category: "birthday", defaultColor: "#e16b8c", id: "birthday-cake", name: "Bánh sinh nhật" },
  { category: "birthday", defaultColor: "#e88a68", id: "cupcake", name: "Bánh cupcake" },
  { category: "birthday", defaultColor: "#d97757", id: "candle-one", name: "Nến tuổi mới" },
  { category: "birthday", defaultColor: "#e88a68", id: "balloons", name: "Chùm bóng bay" },
  { category: "birthday", defaultColor: "#eab308", id: "crown", name: "Vương miện" },
  { category: "birthday", defaultColor: "#d97757", id: "gift-box", name: "Hộp quà" },
  { category: "birthday", defaultColor: "#3d6853", id: "party-hat", name: "Mũ tiệc" },
  { category: "birthday", defaultColor: "#b45309", id: "champagne", name: "Ly chúc mừng" },
  { category: "birthday", defaultColor: "#ec4899", id: "lollipop", name: "Kẹo mút xoắn" },
  { category: "birthday", defaultColor: "#cf6f4d", id: "bunting-flags", name: "Dây cờ tiệc" },
  { category: "birthday", defaultColor: "#b47b56", id: "teddy-bear", name: "Gấu bông tiệc" },
  { category: "birthday", defaultColor: "#e88a68", id: "paper-lantern", name: "Đèn lồng giấy" },
  { category: "birthday", defaultColor: "#3d6853", id: "camera-polaroid", name: "Máy ảnh kỷ niệm" },
  { category: "birthday", defaultColor: "#e16b8c", id: "gift-card", name: "Thiệp tim nhỏ" },
  { category: "birthday", defaultColor: "#e16b8c", id: "cake-slice", name: "Miếng bánh kem" },
  { category: "birthday", defaultColor: "#f59e0b", id: "star-balloon", name: "Bóng ngôi sao" },
  { category: "birthday", defaultColor: "#e67c9b", id: "ice-cream", name: "Kem ốc quế" },
  { category: "birthday", defaultColor: "#d97757", id: "donut-sprinkles", name: "Bánh donut cốm" },
  { category: "birthday", defaultColor: "#e16b8c", id: "macaron-stack", name: "Tháp macaron" },
  { category: "birthday", defaultColor: "#b47b56", id: "milk-tea", name: "Trà sữa tiệc vui" },
  { category: "birthday", defaultColor: "#eab308", id: "magic-wand", name: "Đũa phép sao" },
  { aspect: 1.12, category: "character", defaultColor: "#e67c9b", id: "trangtri-gau-om-tim", name: "Gấu ôm trái tim" },
  { category: "character", defaultColor: "#e67c9b", id: "bunny-party", name: "Thỏ con tiệc vui" },
  { category: "character", defaultColor: "#d97757", id: "kitty-cake", name: "Mèo con đáng yêu" },
  { category: "character", defaultColor: "#c27849", id: "shiba-smile", name: "Cún con mỉm cười" },
  { category: "character", defaultColor: "#eab308", id: "duck-yellow", name: "Vịt vàng mini" },
  { category: "character", defaultColor: "#4f7d65", id: "dino-cute", name: "Khủng long xanh" },
  { category: "character", defaultColor: "#3b82f6", id: "astro-star", name: "Phi hành gia nhí" },
  { category: "character", defaultColor: "#1f2937", id: "panda-love", name: "Gấu trúc ôm tim" },
  { aspect: 0.33, category: "decor", defaultColor: "#cf6f4d", id: "trangtri-day-co-tam-giac", name: "Dây cờ tam giác" },
  { aspect: 1, category: "decor", defaultColor: "#f59e0b", id: "trangtri-phao-giay-popper", name: "Pháo giấy tiệc" },
  { aspect: 0.89, category: "decor", defaultColor: "#e16b8c", id: "trangtri-thiep-moi", name: "Thiệp mời mini" },
  { aspect: 0.52, category: "decor", defaultColor: "#e16b8c", id: "trangtri-kinh-ram-tiec", name: "Kính râm tiệc" },
  { aspect: 1.12, category: "decor", defaultColor: "#3d6853", id: "trangtri-polaroid-ky-niem", name: "Ảnh Polaroid kỷ niệm" },
  { aspect: 1, category: "decor", defaultColor: "#1e293b", id: "trangtri-dia-vinyl", name: "Đĩa nhạc vinyl" },
  { aspect: 1, category: "decor", defaultColor: "#f59e0b", id: "trangtri-phao-hoa-sao", name: "Pháo hoa ngôi sao" },
  { aspect: 0.63, category: "decor", defaultColor: "#cf6f4d", id: "trangtri-ken-thoi-tiec", name: "Kèn thổi tiệc" },
  { category: "decor", defaultColor: "#e67c9b", id: "bow-ribbon", name: "Nơ ruy băng" },
  { category: "decor", defaultColor: "#5c6846", id: "rainbow-pastel", name: "Cầu vồng dịu" },
  { category: "decor", defaultColor: "#eab308", id: "moon-clouds", name: "Trăng & mây" },
  { category: "decor", defaultColor: "#eab308", id: "sparkle-star", name: "Sao lấp lánh" },
  { category: "decor", defaultColor: "#e11d48", id: "heart-seal", name: "Trái tim" },
  { category: "decor", defaultColor: "#f59e0b", id: "confetti-burst", name: "Pháo hoa giấy" },
  { category: "decor", defaultColor: "#3d6853", id: "music-notes", name: "Nốt nhạc vui" },
  { category: "decor", defaultColor: "#38bdf8", id: "diamond-gem", name: "Kim cương" },
  { category: "decor", defaultColor: "#cf6f4d", id: "ribbon-swirl", name: "Ruy băng bay" },
  { category: "decor", defaultColor: "#f59e0b", id: "fireworks-gold", name: "Pháo hoa rực rỡ" },
  { category: "decor", defaultColor: "#eab308", id: "fairy-lights", name: "Dây đèn lung linh" },
  { category: "decor", defaultColor: "#a855f7", id: "butterfly-pastel", name: "Bươm bướm bay" },
  { category: "decor", defaultColor: "#b84367", id: "wax-seal", name: "Dấu sáp cổ điển" },
  { category: "decor", defaultColor: "#64748b", id: "disco-ball", name: "Quả cầu disco" },
  { category: "decor", defaultColor: "#1e293b", id: "clapperboard", name: "Bảng phim kỷ niệm" },
  { category: "decor", defaultColor: "#cf6f4d", id: "ticket-vip", name: "Vé mời đặc biệt" },
  { aspect: 1.1, category: "floral", defaultColor: "#eab308", id: "trangtri-bo-huong-duong", name: "Bó hướng dương" },
  { aspect: 1.1, category: "floral", defaultColor: "#e67c9b", id: "trangtri-bo-hong-pastel", name: "Bó hoa hồng dịu" },
  { aspect: 1.1, category: "floral", defaultColor: "#e11d48", id: "trangtri-bo-tulip", name: "Bó tulip đỏ hồng 2" },
  { aspect: 1, category: "floral", defaultColor: "#4f7d65", id: "trangtri-vong-nguyet-que", name: "Vòng hoa sinh nhật" },
  { aspect: 1.11, category: "floral", defaultColor: "#eab308", id: "trangtri-bo-cuc-mi", name: "Bó cúc họa mi 2" },
  { aspect: 1.125, category: "floral", defaultColor: "#eab308", id: "khohoa-bo-huong-duong", name: "Bó hướng dương kraft" },
  { aspect: 1.125, category: "floral", defaultColor: "#e67c9b", id: "khohoa-bo-hong-pastel", name: "Bó hồng pastel" },
  { aspect: 1.125, category: "floral", defaultColor: "#e16b8c", id: "khohoa-bo-sticker", name: "Bó hoa sticker" },
  { aspect: 1.125, category: "floral", defaultColor: "#e11d48", id: "khohoa-bo-tulip", name: "Bó tulip đỏ hồng" },
  { aspect: 1.125, category: "floral", defaultColor: "#8b5cf6", id: "khohoa-bo-oai-huong", name: "Bó oải hương" },
  { aspect: 1.125, category: "floral", defaultColor: "#5c6846", id: "khohoa-bo-cuc-hoa-mi", name: "Bó cúc họa mi" },
  { aspect: 1.68, category: "floral", defaultColor: "#eab308", id: "khohoa-canh-huong-duong", name: "Cành hướng dương" },
  { aspect: 1.68, category: "floral", defaultColor: "#e11d48", id: "khohoa-canh-hong", name: "Cành hoa hồng" },
  { aspect: 1, category: "floral", defaultColor: "#f472b6", id: "khohoa-canh-anh-dao", name: "Cành anh đào nhật" },
  { aspect: 1.68, category: "floral", defaultColor: "#52796f", id: "khohoa-canh-bach-dan", name: "Cành lá bạch đàn" },
  { aspect: 1.5, category: "floral", defaultColor: "#e16b8c", id: "khohoa-canh-mau-don", name: "Cành hoa mẫu đơn" },
  { category: "floral", defaultColor: "#5c6846", id: "flower-branch", name: "Cành hoa lá" },
  { category: "floral", defaultColor: "#4f7d65", id: "floral-wreath", name: "Vòng nguyệt quế" },
  { category: "floral", defaultColor: "#e16b8c", id: "rose-corner", name: "Hoa hồng góc" },
  { category: "floral", defaultColor: "#eab308", id: "daisy-cluster", name: "Cúc họa mi" },
  { category: "floral", defaultColor: "#3d6853", id: "eucalyptus-leaf", name: "Lá bạch đàn" },
  { category: "floral", defaultColor: "#e16b8c", id: "tulip-bouquet", name: "Bó hoa tulip" },
  { category: "floral", defaultColor: "#eab308", id: "sunflower", name: "Hoa hướng dương" },
  { category: "floral", defaultColor: "#f472b6", id: "cherry-blossom", name: "Cành hoa anh đào" },
  { category: "floral", defaultColor: "#8b5cf6", id: "lavender-sprig", name: "Nhành oải hương" },
  { category: "floral", defaultColor: "#5c6846", id: "baby-breath", name: "Hoa baby trắng" },
  { category: "floral", defaultColor: "#b47b39", id: "palm-gold", name: "Lá cọ ánh vàng" },
  { aspect: 0.38, category: "badge", defaultColor: "#cf6f4d", id: "trangtri-bang-ron-hb", name: "Băng rôn Birthday" },
  { aspect: 1.06, category: "badge", defaultColor: "#e16b8c", id: "trangtri-huy-hieu-bday", name: "Huy hiệu Birthday" },
  { category: "badge", defaultColor: "#cf6f4d", id: "badge-happy-bday", name: "Nhãn Birthday" },
  { category: "badge", defaultColor: "#2f5543", id: "badge-save-date", name: "Nhãn Save Date" },
  { category: "badge", defaultColor: "#b45309", id: "seal-one-year", name: "Con dấu tiệc" },
  { category: "badge", defaultColor: "#729e86", id: "stamp-frame", name: "Tem thư cổ" },
  { category: "badge", defaultColor: "#2f5543", id: "badge-make-wish", name: "Nhãn Make A Wish" },
  { category: "badge", defaultColor: "#e16b8c", id: "badge-best-day", name: "Nhãn Best Day" },
  { category: "badge", defaultColor: "#b45309", id: "badge-cheers", name: "Nhãn Cheers Love" },
  { category: "badge", defaultColor: "#cf6f4d", id: "badge-celebrate", name: "Huy hiệu Celebrate" },
  { category: "badge", defaultColor: "#3d6853", id: "ribbon-banner", name: "Dải băng tiêu đề" },
  ...KHO_SO_STICKER_ITEMS,
  ...KHO_DONG_NHAN_VAT_ITEMS,
  ...KHO_KHUNG_BANG_RON_ITEMS,
];

export const STUDIO_SHAPES: {
  aspect?: number;
  category: StudioShapeCategory;
  defaultFill: string;
  defaultStroke?: string;
  id: StudioShapeId;
  name: string;
}[] = [
  { aspect: 1.25, category: "frame", defaultFill: "#ffffff", defaultStroke: "#e67c9b", id: "arch", name: "Khung vòm" },
  { aspect: 1.25, category: "frame", defaultFill: "#ffffff", defaultStroke: "#c6dacd", id: "arch-double", name: "Vòm viền đôi" },
  { aspect: 1.25, category: "frame", defaultFill: "#ffffff", defaultStroke: "#d9b08c", id: "double-frame", name: "Khung viền đôi" },
  { aspect: 1.2, category: "frame", defaultFill: "#fffaf6", defaultStroke: "#729e86", id: "dashed-frame", name: "Khung nét đứt" },
  { aspect: 1.2, category: "frame", defaultFill: "#ffffff", defaultStroke: "#e67c9b", id: "scallop-frame", name: "Khung viền sò" },
  { aspect: 1.25, category: "frame", defaultFill: "#ffffff", defaultStroke: "#c6dacd", id: "polaroid-frame", name: "Khung Polaroid" },
  { aspect: 0.6, category: "frame", defaultFill: "#fdf5f0", defaultStroke: "#cf6f4d", id: "ticket-frame", name: "Khung vé tiệc" },
  { aspect: 1, category: "frame", defaultFill: "#fdf5f0", defaultStroke: "#c6dacd", id: "rounded-rect", name: "Khung bo góc" },
  { aspect: 1, category: "shape", defaultFill: "#faf8f4", defaultStroke: "#c6dacd", id: "square", name: "Hình vuông" },
  { aspect: 1, category: "shape", defaultFill: "#fae5d8", defaultStroke: "#e88a68", id: "circle", name: "Hình tròn" },
  { aspect: 0.45, category: "shape", defaultFill: "#2f5543", defaultStroke: "#2f5543", id: "pill", name: "Nhãn viên thuốc" },
  { aspect: 1, category: "shape", defaultFill: "#fff0f3", defaultStroke: "#e67c9b", id: "triangle", name: "Hình tam giác" },
  { aspect: 1, category: "shape", defaultFill: "#fff8df", defaultStroke: "#eab308", id: "diamond", name: "Hình thoi" },
  { aspect: 1, category: "shape", defaultFill: "#eff5f0", defaultStroke: "#4f7d65", id: "hexagon", name: "Lục giác" },
  { aspect: 1, category: "shape", defaultFill: "#fff8df", defaultStroke: "#eab308", id: "star", name: "Ngôi sao" },
  { aspect: 1, category: "shape", defaultFill: "#fff0f3", defaultStroke: "#e16b8c", id: "heart", name: "Trái tim" },
  { aspect: 0.72, category: "shape", defaultFill: "#ffffff", defaultStroke: "#9fc0ac", id: "cloud", name: "Đám mây" },
  { aspect: 0.8, category: "shape", defaultFill: "#ffffff", defaultStroke: "#729e86", id: "speech-bubble", name: "Khung lời nhắn" },
  { aspect: 0.1, category: "divider", defaultFill: "#c6dacd", defaultStroke: "#c6dacd", id: "divider", name: "Đường kẻ ngang" },
  { aspect: 0.16, category: "divider", defaultFill: "#cf6f4d", defaultStroke: "#cf6f4d", id: "divider-diamond", name: "Kẻ hoa văn thoi" },
];

export const STUDIO_SOLID_BACKGROUNDS: { label: string; value: string }[] = [
  { label: "Trắng tinh", value: "#ffffff" },
  { label: "Trắng sữa", value: "#faf8f4" },
  { label: "Hồng phấn", value: "#fff0f3" },
  { label: "Kem đào", value: "#fdf2ea" },
  { label: "Vàng mật", value: "#fff8df" },
  { label: "Xanh bơ nhạt", value: "#eff5f0" },
  { label: "Oải hương", value: "#f3edff" },
  { label: "Xanh trời", value: "#eef6ff" },
  { label: "Xanh rừng", value: "#192a23" },
  { label: "Đỏ rượu vang", value: "#34121d" },
  { label: "Than đêm", value: "#1b1d28" },
  { label: "Nâu ấm", value: "#3a2922" },
];

export const STUDIO_GRADIENT_BACKGROUNDS: { label: string; value: string }[] = [
  { label: "Nắng hồng dịu", value: "linear-gradient(155deg, #fff5f7 0%, #fde2e8 55%, #fff9f2 100%)" },
  { label: "Nắng mật ong", value: "linear-gradient(155deg, #fffbe8 0%, #ffe6b8 60%, #fff4e0 100%)" },
  { label: "Vườn xanh bơ", value: "linear-gradient(155deg, #f7faf6 0%, #e1ece3 55%, #faf6ef 100%)" },
  { label: "Hoàng hôn đào", value: "linear-gradient(155deg, #fff4ee 0%, #fad8c8 55%, #fff9f5 100%)" },
  { label: "Ánh tím mơ", value: "linear-gradient(155deg, #f7f3ff 0%, #e4d7ff 55%, #fdf6ff 100%)" },
  { label: "Đêm tiệc sao", value: "linear-gradient(155deg, #16251f 0%, #243b31 55%, #1c242b 100%)" },
];

export const STUDIO_COLOR_SWATCHES = [
  "#162620",
  "#2f5543",
  "#cf6f4d",
  "#b84367",
  "#8a6517",
  "#6d4c8c",
  "#245b8f",
  "#4a362f",
  "#ffffff",
];

export const STUDIO_QUICK_PHOTOS: { label: string; src: string }[] = [
  { label: "Thôi nôi đáng yêu", src: thoiNoi1.src },
  { label: "Sinh nhật trẻ em", src: sn1.src },
  { label: "Tiệc thiếu niên", src: treTrung1.src },
  { label: "Tiệc trẻ trung", src: tre1.src },
  { label: "Tiệc gia đình", src: lon1.src },
  { label: "Kỷ niệm ấm áp", src: lon3.src },
];

export const CALENDAR_STYLES: { id: CalendarStyleId; label: string }[] = [
  { id: "default", label: "Thẻ tiêu đề" },
  { id: "framed", label: "Khung viền đôi" },
  { id: "minimal", label: "Trong suốt" },
  { id: "soft", label: "Lịch gáy xoắn" },
  { id: "arch", label: "Khung vòm" },
  { id: "notebook", label: "Thẻ vé tiệc" },
  { id: "polaroid", label: "Khung Polaroid" },
  { id: "glass", label: "Kính mờ" },
  { id: "floral", label: "Viền hoa góc" },
  { id: "dark", label: "Tiệc tối" },
];

export const COUNTDOWN_STYLES: { id: CountdownStyleId; label: string }[] = [
  { id: "default", label: "Khung bo tròn" },
  { id: "boxes", label: "Ô thẻ nổi" },
  { id: "circles", label: "Vòng tròn" },
  { id: "pill", label: "Viên thuốc" },
  { id: "flip", label: "Bảng lật Flip" },
  { id: "ticket", label: "Vé kỷ niệm" },
  { id: "glass", label: "Kính mờ" },
  { id: "diamonds", label: "Hình thoi" },
  { id: "banner", label: "Dải ruy băng" },
  { id: "minimal", label: "Số tối giản" },
];

export const DETAILS_STYLES: { id: DetailsStyleId; label: string }[] = [
  { id: "default", label: "Thẻ cổ điển" },
  { id: "framed", label: "Khung viền đôi" },
  { id: "ticket", label: "Vé tiệc" },
  { id: "arch", label: "Khung vòm" },
  { id: "timeline", label: "Dòng thời gian" },
  { id: "minimal", label: "Trong suốt" },
  { id: "glass", label: "Kính mờ" },
  { id: "polaroid", label: "Thẻ Polaroid" },
  { id: "ribbon", label: "Băng rôn tiệc" },
  { id: "dark", label: "Tiệc tối" },
];

export const MAP_STYLES: { id: MapStyleId; label: string }[] = [
  { id: "default", label: "Thẻ bản đồ" },
  { id: "framed", label: "Khung viền đôi" },
  { id: "floating", label: "Thẻ nổi bo góc" },
  { id: "split", label: "Chia 2 cột" },
  { id: "ticket", label: "Vé chỉ đường" },
  { id: "arch", label: "Khung vòm" },
  { id: "polaroid", label: "Khung Polaroid" },
  { id: "glass", label: "Kính mờ" },
  { id: "dark", label: "Bản đồ đêm" },
];

export const RSVP_STYLES: { id: RsvpStyleId; label: string }[] = [
  { id: "default", label: "Khung hiện đại" },
  { id: "framed", label: "Khung viền đôi" },
  { id: "envelope", label: "Phong bì thư" },
  { id: "soft", label: "Pastel bo mềm" },
  { id: "ticket", label: "Thẻ vé Phản hồi" },
  { id: "arch", label: "Khung vòm" },
  { id: "glass", label: "Kính mờ" },
  { id: "dark", label: "Tiệc tối" },
  { id: "minimal", label: "Trong suốt" },
];

export const CALENDAR_MARKERS: { id: CalendarMarkerId; label: string }[] = [
  { id: "heart", label: "Trái tim" },
  { id: "circle", label: "Chấm tròn" },
  { id: "ring", label: "Vòng tròn" },
  { id: "star", label: "Ngôi sao" },
  { id: "cake", label: "Bánh kem" },
];

export const IMAGE_RADIUS_OPTIONS: { id: ImageRadiusId; label: string }[] = [
  { id: "none", label: "Vuông" },
  { id: "rounded", label: "Bo góc" },
  { id: "pill", label: "Viên thuốc" },
  { id: "circle", label: "Tròn" },
  { id: "arch", label: "Vòm thiệp" },
];

export const BLOCK_ASPECT_OPTIONS: { id: BlockAspectRatioId; label: string; ratio: number }[] = [
  { id: "4/5", label: "Ngắn (4:5)", ratio: 1.25 },
  { id: "9/16", label: "Vừa (9:16)", ratio: 1.78 },
  { id: "9/24", label: "Dài (9:24)", ratio: 2.67 },
  { id: "9/32", label: "Toàn thiệp (9:32)", ratio: 3.56 },
];

export const LAYER_BORDER_STYLES: { id: LayerBorderStyleId; label: string }[] = [
  { id: "solid", label: "Nét liền" },
  { id: "dashed", label: "Nét đứt" },
  { id: "dotted", label: "Chấm bi" },
];

export const LAYER_SHADOW_OPTIONS: {
  css: string;
  id: LayerShadowId;
  label: string;
}[] = [
  { css: "none", id: "none", label: "Không bóng" },
  { css: "0 4px 14px rgba(22, 38, 32, 0.12)", id: "soft", label: "Bóng nhẹ" },
  { css: "0 10px 26px rgba(22, 38, 32, 0.2)", id: "medium", label: "Bóng vừa" },
  { css: "0 18px 38px rgba(22, 38, 32, 0.3)", id: "strong", label: "Bóng sâu" },
  { css: "0 0 22px rgba(207, 111, 77, 0.45)", id: "glow", label: "Phát sáng" },
];

export const LAYER_ANIMATION_OPTIONS: {
  icon: string;
  id: LayerAnimationLoopId;
  label: string;
}[] = [
  { icon: "○", id: "none", label: "Tĩnh" },
  { icon: "〰", id: "sway", label: "Lắc lư" },
  { icon: "⚡", id: "shake", label: "Rung lắc" },
  { icon: "↻", id: "spin", label: "Xoay tròn" },
  { icon: "☁", id: "float", label: "Bay nổi" },
  { icon: "♥", id: "pulse", label: "Nhịp tim" },
  { icon: "✦", id: "blink", label: "Lấp lánh" },
  { icon: "↥", id: "bounce", label: "Nhún nhảy" },
];

export const LAYER_ANIMATION_SPEEDS: {
  id: LayerAnimationSpeed;
  label: string;
}[] = [
  { id: "slow", label: "Chậm" },
  { id: "normal", label: "Vừa" },
  { id: "fast", label: "Nhanh" },
];

export const LAYER_CLICK_ACTIONS: {
  id: LayerClickActionId;
  label: string;
}[] = [
  { id: "none", label: "Không có hành động" },
  { id: "url", label: "Mở đường link web" },
  { id: "scroll-rsvp", label: "Cuộn tới Phản hồi tham dự" },
  { id: "scroll-map", label: "Cuộn tới Bản đồ Google Maps" },
  { id: "confetti", label: "Bắn pháo giấy chúc mừng" },
  { id: "toggle-music", label: "Bật / Tạm dừng nhạc nền" },
];

export const LAYER_ENTER_CATEGORIES: {
  id: "all" | LayerEnterCategory;
  label: string;
}[] = [
  { id: "all", label: "Tất cả" },
  { id: "fade", label: "Hiện dần" },
  { id: "slide", label: "Trượt và bay" },
  { id: "zoom", label: "Phóng to" },
  { id: "bounce", label: "Nảy" },
  { id: "flip", label: "Lật và xoay" },
];

export const LAYER_ENTER_ANIMATIONS: {
  category: LayerEnterCategory;
  className: string;
  id: Exclude<LayerEnterAnimationId, "none">;
  keywords: string;
  label: string;
}[] = [
  { category: "fade", className: "studio-enter-fade", id: "fade", keywords: "mờ dần fade in hiện", label: "Mờ dần" },
  { category: "fade", className: "studio-enter-fade-up", id: "fade-up", keywords: "fadeInUp hiện lên mờ", label: "Hiện lên nhẹ" },
  { category: "fade", className: "studio-enter-fade-down", id: "fade-down", keywords: "fadeInDown hiện xuống mờ", label: "Hiện xuống nhẹ" },
  { category: "fade", className: "studio-enter-fade-left", id: "fade-left", keywords: "fadeInLeft trái mờ", label: "Hiện từ trái" },
  { category: "fade", className: "studio-enter-fade-right", id: "fade-right", keywords: "fadeInRight phải mờ", label: "Hiện từ phải" },
  { category: "slide", className: "studio-enter-slide-up", id: "slide-up", keywords: "trượt lên slideUp", label: "Trượt lên" },
  { category: "slide", className: "studio-enter-slide-down", id: "slide-down", keywords: "trượt xuống slideDown", label: "Trượt xuống" },
  { category: "slide", className: "studio-enter-slide-left", id: "slide-left", keywords: "trượt sang trái slideLeft", label: "Trượt sang trái" },
  { category: "slide", className: "studio-enter-slide-right", id: "slide-right", keywords: "trượt sang phải slideRight", label: "Trượt sang phải" },
  { category: "zoom", className: "studio-enter-zoom-in", id: "zoom-in", keywords: "phóng lên zoomIn phóng to", label: "Phóng lên" },
  { category: "zoom", className: "studio-enter-zoom-out", id: "zoom-out", keywords: "thu về zoomOut thu nhỏ", label: "Thu về" },
  { category: "zoom", className: "studio-enter-zoom-up", id: "zoom-up", keywords: "phóng trượt lên zoomUp", label: "Phóng từ dưới" },
  { category: "bounce", className: "studio-enter-bounce-in", id: "bounce-in", keywords: "nảy bounceIn bật", label: "Nảy bật vào" },
  { category: "bounce", className: "studio-enter-bounce-up", id: "bounce-up", keywords: "nảy lên bounceUp", label: "Nảy từ dưới" },
  { category: "bounce", className: "studio-enter-bounce-down", id: "bounce-down", keywords: "nảy xuống bounceDown", label: "Nảy từ trên" },
  { category: "bounce", className: "studio-enter-elastic", id: "elastic", keywords: "đàn hồi elastic nảy", label: "Đàn hồi" },
  { category: "flip", className: "studio-enter-spin-half", id: "spin-half", keywords: "xoay nửa vòng rotate", label: "Xoay nửa vòng" },
  { category: "flip", className: "studio-enter-flip-x", id: "flip-x", keywords: "lật ngang flipX", label: "Lật ngang 3D" },
  { category: "flip", className: "studio-enter-flip-y", id: "flip-y", keywords: "lật dọc flipY", label: "Lật dọc 3D" },
  { category: "flip", className: "studio-enter-tilt-in", id: "tilt-in", keywords: "nghiêng xoay vào tilt", label: "Nghiêng xoay vào" },
];

export const LAYER_EASING_OPTIONS: {
  css: string;
  id: LayerEasingId;
  label: string;
}[] = [
  { css: "cubic-bezier(0.22, 1, 0.36, 1)", id: "ease-out", label: "Ease Out (Mượt)" },
  { css: "ease-in-out", id: "ease-in-out", label: "Ease In Out" },
  { css: "linear", id: "linear", label: "Linear (Đều)" },
  { css: "cubic-bezier(0.34, 1.56, 0.64, 1)", id: "spring", label: "Bật nảy (Spring)" },
];

export const PARTICLE_PRESETS: {
  defaultColor: string;
  icon: string;
  id: ParticlePresetId;
  label: string;
}[] = [
  { defaultColor: "#eab308", icon: "✦", id: "sparkles", label: "Ngôi sao" },
  { defaultColor: "#ffffff", icon: "❄", id: "snow", label: "Tuyết rơi" },
  { defaultColor: "#f59e0b", icon: "✸", id: "fireworks", label: "Pháo hoa" },
  { defaultColor: "#e16b8c", icon: "🎊", id: "confetti", label: "Pháo giấy" },
  { defaultColor: "#e11d48", icon: "♥", id: "hearts", label: "Trái tim" },
  { defaultColor: "#f472b6", icon: "✿", id: "petals", label: "Cánh hoa" },
  { defaultColor: "#9fc0ac", icon: "○", id: "bubbles", label: "Bong bóng" },
];

export const PARTICLE_DENSITY_OPTIONS: {
  count: number;
  id: ParticleDensityId;
  label: string;
}[] = [
  { count: 10, id: "low", label: "Ít" },
  { count: 18, id: "medium", label: "Vừa" },
  { count: 28, id: "high", label: "Nhiều" },
];

export const PARTICLE_SIZE_OPTIONS: {
  id: ParticleSizeId;
  label: string;
  scale: number;
}[] = [
  { id: "sm", label: "Nhỏ", scale: 0.78 },
  { id: "md", label: "Vừa", scale: 1 },
  { id: "lg", label: "Lớn", scale: 1.35 },
];
