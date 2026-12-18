import kh01 from "@/assets/KhoKhung/01_classic_double_diamond.svg";
import kh02 from "@/assets/KhoKhung/02_vintage_ornate_corners.svg";
import kh03 from "@/assets/KhoKhung/03_art_deco_geometric.svg";
import kh04 from "@/assets/KhoKhung/04_botanical_leaves.svg";
import kh05 from "@/assets/KhoKhung/05_modern_tech_hud.svg";
import kh06 from "@/assets/KhoKhung/06_wedding_romantic_arch.svg";
import kh07 from "@/assets/KhoKhung/07_certificate_border.svg";
import kh08 from "@/assets/KhoKhung/08_cute_scalloped_border.svg";
import kh09 from "@/assets/KhoKhung/09_hand_drawn_sketch.svg";
import kh10 from "@/assets/KhoKhung/10_oriental_asian_fretwork.svg";
import br01 from "@/assets/KhoBangRon/01_classic_ribbon_banner.svg";
import br02 from "@/assets/KhoBangRon/02_geometric_chevron_banner.svg";
import br03 from "@/assets/KhoBangRon/03_scalloped_ticket_banner.svg";
import br04 from "@/assets/KhoBangRon/04_vintage_scroll_banner.svg";
import br05 from "@/assets/KhoBangRon/05_double_plaque_banner.svg";
import br06 from "@/assets/KhoBangRon/06_botanical_header_banner.svg";
import br07 from "@/assets/KhoBangRon/07_hand_drawn_sketch_banner.svg";
import br08 from "@/assets/KhoBangRon/08_slanted_highlight_banner.svg";
import br09 from "@/assets/KhoBangRon/09_oriental_fretwork_banner.svg";
import br10 from "@/assets/KhoBangRon/10_rounded_pill_banner.svg";

export type KhoKhungStickerId =
  | "khung-01-kim-cuong"
  | "khung-02-hoa-van-co"
  | "khung-03-art-deco"
  | "khung-04-la-thien-nhien"
  | "khung-05-hien-dai"
  | "khung-06-vom-lang-man"
  | "khung-07-trang-trong"
  | "khung-08-vien-so-de-thuong"
  | "khung-09-net-ve-tay"
  | "khung-10-hoa-van-a-dong";

export type KhoBangRonStickerId =
  | "bangron-01-ruy-bang-co"
  | "bangron-02-hinh-hoc"
  | "bangron-03-ve-vien-so"
  | "bangron-04-cuon-co-dien"
  | "bangron-05-bang-vien-doi"
  | "bangron-06-la-hoa"
  | "bangron-07-net-ve-tay"
  | "bangron-08-nhan-nghieng"
  | "bangron-09-a-dong"
  | "bangron-10-vien-tron";

function srcOf(asset: string | { src: string }): string {
  return typeof asset === "string" ? asset : asset.src;
}

const FRAME_LIST: {
  aspect: number;
  asset: string | { src: string };
  color: string;
  id: KhoKhungStickerId;
  name: string;
}[] = [
  { aspect: 0.75, asset: kh01, color: "#1a1a1a", id: "khung-01-kim-cuong", name: "Khung viền kim cương" },
  { aspect: 0.75, asset: kh02, color: "#8a6517", id: "khung-02-hoa-van-co", name: "Khung góc cổ điển" },
  { aspect: 0.75, asset: kh03, color: "#8a6517", id: "khung-03-art-deco", name: "Khung Art Deco" },
  { aspect: 0.75, asset: kh04, color: "#2f5543", id: "khung-04-la-thien-nhien", name: "Khung viền lá cây" },
  { aspect: 0.75, asset: kh05, color: "#245b8f", id: "khung-05-hien-dai", name: "Khung hiện đại" },
  { aspect: 1.33, asset: kh06, color: "#b84367", id: "khung-06-vom-lang-man", name: "Khung vòm lãng mạn" },
  { aspect: 0.75, asset: kh07, color: "#8a6517", id: "khung-07-trang-trong", name: "Khung viền trang trọng" },
  { aspect: 0.75, asset: kh08, color: "#e67c9b", id: "khung-08-vien-so-de-thuong", name: "Khung viền sò" },
  { aspect: 0.75, asset: kh09, color: "#4a362f", id: "khung-09-net-ve-tay", name: "Khung nét vẽ tay" },
  { aspect: 0.75, asset: kh10, color: "#cf6f4d", id: "khung-10-hoa-van-a-dong", name: "Khung Á Đông" },
];

const BANNER_LIST: {
  aspect: number;
  asset: string | { src: string };
  color: string;
  id: KhoBangRonStickerId;
  name: string;
}[] = [
  { aspect: 0.244, asset: br01, color: "#c0392b", id: "bangron-01-ruy-bang-co", name: "Băng rôn ruy băng" },
  { aspect: 0.222, asset: br02, color: "#2f5543", id: "bangron-02-hinh-hoc", name: "Băng rôn hình học" },
  { aspect: 0.222, asset: br03, color: "#e67c9b", id: "bangron-03-ve-vien-so", name: "Băng rôn vé tiệc" },
  { aspect: 0.244, asset: br04, color: "#8a6517", id: "bangron-04-cuon-co-dien", name: "Băng rôn cuộn cổ" },
  { aspect: 0.222, asset: br05, color: "#4a362f", id: "bangron-05-bang-vien-doi", name: "Băng rôn viền đôi" },
  { aspect: 0.233, asset: br06, color: "#2f5543", id: "bangron-06-la-hoa", name: "Băng rôn hoa lá" },
  { aspect: 0.222, asset: br07, color: "#4a362f", id: "bangron-07-net-ve-tay", name: "Băng rôn vẽ tay" },
  { aspect: 0.222, asset: br08, color: "#cf6f4d", id: "bangron-08-nhan-nghieng", name: "Băng rôn vát xéo" },
  { aspect: 0.233, asset: br09, color: "#b84367", id: "bangron-09-a-dong", name: "Băng rôn Á Đông" },
  { aspect: 0.222, asset: br10, color: "#2f5543", id: "bangron-10-vien-tron", name: "Băng rôn bo tròn" },
];

export const KHO_KHUNG_BANG_RON_SRCS: Record<
  KhoKhungStickerId | KhoBangRonStickerId,
  string
> = Object.fromEntries(
  [...FRAME_LIST, ...BANNER_LIST].map((item) => [item.id, srcOf(item.asset)]),
) as Record<KhoKhungStickerId | KhoBangRonStickerId, string>;

export const KHO_KHUNG_BANG_RON_ITEMS: {
  aspect: number;
  category: "frame" | "banner";
  defaultColor: string;
  id: KhoKhungStickerId | KhoBangRonStickerId;
  name: string;
}[] = [
  ...FRAME_LIST.map((item) => ({
    aspect: item.aspect,
    category: "frame" as const,
    defaultColor: item.color,
    id: item.id,
    name: item.name,
  })),
  ...BANNER_LIST.map((item) => ({
    aspect: item.aspect,
    category: "banner" as const,
    defaultColor: item.color,
    id: item.id,
    name: item.name,
  })),
];
