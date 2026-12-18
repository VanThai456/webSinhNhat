import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/image/logo_5.jpg";
import { contactInfo, navItems } from "../lib/site-navigation";

export function SiteFooter() {
  return (
    <footer className="border-t border-sage-100 bg-gradient-to-b from-white to-sage-50/70">
      <div className="mx-auto max-w-6xl px-5 py-7 sm:px-8 sm:py-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div>
            <Link
              className="inline-flex items-center gap-3 text-lg font-semibold tracking-tight text-sage-950"
              href="/"
            >
              <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white ring-1 ring-sage-100">
                <Image
                  alt=""
                  className="size-full object-contain"
                  height={36}
                  src={logo}
                  width={36}
                />
              </span>
              <span>LiveBday</span>
            </Link>
            <p className="mt-2.5 max-w-md text-sm leading-6 text-sage-950/70">
              Nền tảng tạo và chia sẻ thiệp mời sinh nhật trực tuyến tinh tế, dễ
              tùy chỉnh ảnh, lời chúc, nhạc nền và theo dõi xác nhận tham dự
              của khách mời.
            </p>
          </div>

          <div className="space-y-4 md:text-right">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-sage-700">
                Thông tin liên hệ
              </h2>
              <dl className="mt-2.5 space-y-1.5 text-sm text-sage-950/75">
                <div>
                  <dt className="inline text-sage-950/55">Hotline / Zalo: </dt>
                  <dd className="inline font-semibold text-sage-950">
                    <a
                      className="hover:text-sage-700"
                      href={`tel:${contactInfo.phone.replace(/\s+/g, "")}`}
                    >
                      {contactInfo.phone}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="inline text-sage-950/55">Email: </dt>
                  <dd className="inline font-semibold text-sage-950">
                    <a
                      className="hover:text-sage-700"
                      href={`mailto:${contactInfo.email}`}
                    >
                      {contactInfo.email}
                    </a>
                  </dd>
                </div>
              </dl>
            </div>

            <nav
              aria-label="Liên kết nhanh"
              className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-medium text-sage-800 md:justify-end"
            >
              {navItems.map((item) => (
                <Link
                  className="hover:text-sage-950 hover:underline"
                  href={item.href}
                  key={item.href}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-sage-100 pt-4 text-xs text-sage-950/60">
          <p>&copy; 2026 LiveBday. Dành cho những ngày vui đáng nhớ.</p>
          <p>Gửi thiệp nhanh gọn trên điện thoại &amp; máy tính.</p>
        </div>
      </div>
    </footer>
  );
}
