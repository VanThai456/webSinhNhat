import type { Metadata } from "next";
import {
  Alex_Brush,
  Allura,
  Amatic_SC,
  Baloo_2,
  Be_Vietnam_Pro,
  Charm,
  Comfortaa,
  Cormorant_Garamond,
  Dancing_Script,
  Fraunces,
  Geist,
  Geist_Mono,
  Great_Vibes,
  Itim,
  Lobster,
  Lora,
  Mali,
  MonteCarlo,
  Oswald,
  Pacifico,
  Pangolin,
  Patrick_Hand,
  Pinyon_Script,
  Playfair_Display,
  Prata,
  Quicksand,
} from "next/font/google";
import Script from "next/script";
import nangHongOgCover from "@/assets/image/NangHong.png";
import { AuthProvider } from "../components/auth-provider";
import { JsonLd } from "../components/json-ld";
import { buildAbsoluteUrl, getSiteUrl, SITE_NAME } from "../lib/seo";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
});

const quicksand = Quicksand({
  variable: "--font-quicksand",
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700"],
});

const dancingScript = Dancing_Script({
  variable: "--font-dancing-script",
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700"],
});

const greatVibes = Great_Vibes({
  variable: "--font-great-vibes",
  subsets: ["latin", "vietnamese"],
  weight: "400",
});

const patrickHand = Patrick_Hand({
  variable: "--font-patrick-hand",
  subsets: ["latin", "vietnamese"],
  weight: "400",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700"],
  style: ["normal", "italic"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin", "vietnamese"],
  weight: ["500", "700"],
  style: ["normal", "italic"],
});

const pacifico = Pacifico({
  variable: "--font-pacifico",
  subsets: ["latin", "vietnamese"],
  weight: "400",
});

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin", "vietnamese"],
  weight: ["500", "700"],
});

const comfortaa = Comfortaa({
  variable: "--font-comfortaa",
  subsets: ["latin", "vietnamese"],
  weight: ["500", "700"],
});

const charm = Charm({
  variable: "--font-charm",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "700"],
});

const pinyonScript = Pinyon_Script({
  variable: "--font-pinyon-script",
  subsets: ["latin", "vietnamese"],
  weight: "400",
});

const allura = Allura({
  variable: "--font-allura",
  subsets: ["latin", "vietnamese"],
  weight: "400",
});

const alexBrush = Alex_Brush({
  variable: "--font-alex-brush",
  subsets: ["latin", "vietnamese"],
  weight: "400",
});

const monteCarlo = MonteCarlo({
  variable: "--font-montecarlo",
  subsets: ["latin", "vietnamese"],
  weight: "400",
});

const mali = Mali({
  variable: "--font-mali",
  subsets: ["latin", "vietnamese"],
  weight: ["500", "700"],
});

const pangolin = Pangolin({
  variable: "--font-pangolin",
  subsets: ["latin", "vietnamese"],
  weight: "400",
});

const itim = Itim({
  variable: "--font-itim",
  subsets: ["latin", "vietnamese"],
  weight: "400",
});

const baloo2 = Baloo_2({
  variable: "--font-baloo",
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700"],
});

const lobster = Lobster({
  variable: "--font-lobster",
  subsets: ["latin", "vietnamese"],
  weight: "400",
});

const amaticSc = Amatic_SC({
  variable: "--font-amatic",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "700"],
});

const prata = Prata({
  variable: "--font-prata",
  subsets: ["latin", "vietnamese"],
  weight: "400",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin", "vietnamese"],
  weight: ["500", "700"],
});

const googleSiteVerification =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
const rawGaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() ?? "";
const gaMeasurementId = /^G-[A-Z0-9]+$/i.test(rawGaId) ? rawGaId : "";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "LiveBday — Tạo Thiệp Mời Sinh Nhật Online Đẹp & Hiện Đại",
    template: "%s | LiveBday",
  },
  description:
    "Tạo thiệp mời sinh nhật online miễn phí gửi Zalo trong vài phút. 25 mẫu đẹp theo độ tuổi, có nhạc nền, bản đồ Google Maps và thống kê khách xác nhận tham dự.",
  keywords: [
    "tạo thiệp mời sinh nhật online",
    "thiệp sinh nhật điện tử",
    "làm thiệp mời sinh nhật miễn phí",
    "thiệp mời thôi nôi online",
    "thiệp sinh nhật gửi zalo",
    "LiveBday",
  ],
  openGraph: {
    images: [
      {
        alt: "LiveBday — Thiệp mời sinh nhật trực tuyến",
        height: nangHongOgCover.height,
        url: nangHongOgCover.src,
        width: nangHongOgCover.width,
      },
    ],
    locale: "vi_VN",
    siteName: SITE_NAME,
    title: "LiveBday — Tạo Thiệp Mời Sinh Nhật Online Đẹp & Hiện Đại",
    type: "website",
    description:
      "Tạo thiệp mời sinh nhật online có nhạc nền, bản đồ Google Maps và nhận phản hồi khách mời theo thời gian thực.",
  },
  twitter: {
    card: "summary_large_image",
    description:
      "25 mẫu thiệp mời sinh nhật online đẹp theo độ tuổi, dễ chỉnh ảnh, lời chúc, nhạc nền và gửi link qua Zalo.",
    images: [nangHongOgCover.src],
    title: "LiveBday — Tạo Thiệp Mời Sinh Nhật Online",
  },
  ...(googleSiteVerification
    ? { verification: { google: googleSiteVerification } }
    : {}),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    description:
      "Nền tảng tạo và chia sẻ thiệp mời sinh nhật trực tuyến tại Việt Nam.",
    logo: buildAbsoluteUrl("/icon.png"),
    name: SITE_NAME,
    url: getSiteUrl(),
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    inLanguage: "vi-VN",
    name: SITE_NAME,
    url: getSiteUrl(),
  };

  return (
    <html
      lang="vi"
      className={`${geistSans.variable} ${geistMono.variable} ${beVietnamPro.variable} ${lora.variable} ${quicksand.variable} ${dancingScript.variable} ${greatVibes.variable} ${patrickHand.variable} ${playfair.variable} ${cormorant.variable} ${pacifico.variable} ${oswald.variable} ${comfortaa.variable} ${charm.variable} ${pinyonScript.variable} ${allura.variable} ${alexBrush.variable} ${monteCarlo.variable} ${mali.variable} ${pangolin.variable} ${itim.variable} ${baloo2.variable} ${lobster.variable} ${amaticSc.variable} ${prata.variable} ${fraunces.variable} h-full scroll-pt-24 antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#faf8f4] text-[#1f2d27]">
        <JsonLd data={organizationJsonLd} />
        <JsonLd data={websiteJsonLd} />
        {gaMeasurementId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
              strategy="afterInteractive"
            />
            <Script id="livebday-ga4" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaMeasurementId}');`}
            </Script>
          </>
        ) : null}
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
