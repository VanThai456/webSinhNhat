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
import { AuthProvider } from "../components/auth-provider";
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

function resolveMetadataBase(): URL {
  const candidate =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL.trim()}` : "");

  if (candidate) {
    try {
      return new URL(
        candidate.startsWith("http") ? candidate : `https://${candidate}`,
      );
    } catch {
      // Dùng localhost khi biến môi trường chưa đúng định dạng URL
    }
  }

  return new URL("http://localhost:3000");
}

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  title: "LiveBday",
  description: "Tạo và chia sẻ thiệp mời sinh nhật.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      className={`${geistSans.variable} ${geistMono.variable} ${beVietnamPro.variable} ${lora.variable} ${quicksand.variable} ${dancingScript.variable} ${greatVibes.variable} ${patrickHand.variable} ${playfair.variable} ${cormorant.variable} ${pacifico.variable} ${oswald.variable} ${comfortaa.variable} ${charm.variable} ${pinyonScript.variable} ${allura.variable} ${alexBrush.variable} ${monteCarlo.variable} ${mali.variable} ${pangolin.variable} ${itim.variable} ${baloo2.variable} ${lobster.variable} ${amaticSc.variable} ${prata.variable} ${fraunces.variable} h-full scroll-pt-24 antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#faf8f4] text-[#1f2d27]">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
