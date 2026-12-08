import Link from "next/link";
import { contactInfo } from "../lib/site-navigation";

export function SiteFooter() {
  return (
    <footer className="border-t border-rose-100 bg-white/80">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-5 text-sm text-rose-950/75 sm:px-8">
        <p>&copy; 2026 Thiệp Mời</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a className="hover:text-rose-700" href={`tel:${contactInfo.phone}`}>
            Hotline {contactInfo.phone}
          </a>
          <Link className="hover:text-rose-700" href="/lien-he">
            Liên hệ
          </Link>
        </div>
      </div>
    </footer>
  );
}
