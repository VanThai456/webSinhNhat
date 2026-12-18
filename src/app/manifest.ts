import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    background_color: "#faf8f4",
    description:
      "Nền tảng tạo và chia sẻ thiệp mời sinh nhật trực tuyến đẹp, có nhạc nền, bản đồ Google Maps và phản hồi khách mời.",
    display: "standalone",
    icons: [
      {
        sizes: "192x192",
        src: "/icon.png",
        type: "image/png",
      },
      {
        sizes: "any",
        src: "/favicon.ico",
        type: "image/x-icon",
      },
    ],
    lang: "vi",
    name: "LiveBday — Thiệp Mời Sinh Nhật Online",
    short_name: "LiveBday",
    start_url: "/",
    theme_color: "#2f5543",
  };
}
