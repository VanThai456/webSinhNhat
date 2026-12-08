"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { getUserInitials, type AuthUser } from "../lib/auth-store";
import { navItems } from "../lib/site-navigation";
import logo from "@/assets/image/logo_5.jpg";
import { useAuth } from "./auth-provider";

function isActivePath(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

function AvatarCircle({
  sizeClass = "size-10",
  user,
}: {
  sizeClass?: string;
  user: AuthUser;
}) {
  if (user.avatarUrl) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        alt={user.name}
        className={`${sizeClass} rounded-full object-cover`}
        referrerPolicy="no-referrer"
        src={user.avatarUrl}
      />
    );
  }

  return (
    <span
      className={`flex ${sizeClass} items-center justify-center rounded-full bg-rose-700 text-sm font-semibold text-white`}
    >
      {getUserInitials(user.name)}
    </span>
  );
}

export function SiteHeader() {
  return (
    <Suspense fallback={<SiteHeaderFallback />}>
      <SiteHeaderInner />
    </Suspense>
  );
}

function SiteHeaderFallback() {
  return (
    <header className="sticky top-0 z-40 border-b border-rose-100/80 bg-[#fffaf6]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Link
          aria-label="Thiệp Mời - Trang chủ"
          className="flex shrink-0 items-center gap-3 text-xl font-semibold tracking-tight text-rose-950"
          href="/"
        >
          <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white ring-1 ring-rose-100">
            <Image
              alt=""
              className="size-full object-contain"
              height={44}
              priority
              src={logo}
              width={44}
            />
          </span>
          <span>Thiệp Mời</span>
        </Link>
        <div className="h-10 w-24" />
      </div>
    </header>
  );
}

function SiteHeaderInner() {
  const pathname = usePathname();
  const router = useRouter();
  const { isLoading, signOut, user } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const isHome = pathname === "/";
  const isCompact = isHome && isScrolled;
  const isTransparent = isHome && !isScrolled && !isMenuOpen;

  useEffect(() => {
    if (!isHome) {
      return;
    }

    const updateScrolled = () => {
      setIsScrolled(window.scrollY > 36);
    };

    updateScrolled();
    window.addEventListener("scroll", updateScrolled, { passive: true });
    return () => window.removeEventListener("scroll", updateScrolled);
  }, [isHome]);

  useEffect(() => {
    if (!isUserMenuOpen) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setIsUserMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsUserMenuOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isUserMenuOpen]);

  const loginHref =
    pathname && pathname !== "/" && pathname !== "/dang-nhap"
      ? `/dang-nhap?redirect=${encodeURIComponent(pathname)}`
      : "/dang-nhap";

  async function handleLogout() {
    setIsUserMenuOpen(false);
    setIsMenuOpen(false);
    await signOut();
    router.refresh();
  }

  return (
    <header
      className={`${
        isHome ? "fixed inset-x-0 mx-auto w-full" : "sticky"
      } ${
        isCompact
          ? "top-2 max-w-[min(calc(100%_-_1.5rem),72rem)] rounded-2xl shadow-sm sm:max-w-[min(calc(100%_-_3rem),72rem)]"
          : "top-0 max-w-full"
      } z-40 transition-[max-width,top,border-radius,background-color,border-color,box-shadow] duration-300 motion-reduce:transition-none ${
        isTransparent
          ? "border-b border-transparent bg-transparent"
          : `${isCompact ? "border" : "border-b"} border-rose-100/80 bg-[#fffaf6]/95 backdrop-blur-md`
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Link
          aria-label="Thiệp Mời - Trang chủ"
          className={`flex shrink-0 items-center gap-3 text-xl font-semibold tracking-tight transition-colors ${
            isTransparent ? "text-white" : "text-rose-950"
          }`}
          href="/"
          onClick={() => {
            setIsMenuOpen(false);
            setIsUserMenuOpen(false);
          }}
        >
          <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white ring-1 ring-rose-100">
            <Image
              alt=""
              className="size-full object-contain"
              height={44}
              priority
              src={logo}
              width={44}
            />
          </span>
          <span>Thiệp Mời</span>
        </Link>

        <nav
          aria-label="Điều hướng chính"
          className="hidden items-center gap-1 lg:flex"
        >
          {navItems.map((item) => {
            const active = isActivePath(pathname, item.href);

            return (
              <Link
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  isTransparent
                    ? active
                      ? "bg-white text-rose-900 shadow-sm"
                      : "text-white/90 hover:bg-white/15 hover:text-white"
                    : active
                      ? "bg-rose-100/80 text-rose-900"
                      : "text-rose-950/75 hover:bg-rose-50 hover:text-rose-950"
                }`}
                href={item.href}
                key={item.href}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {isLoading ? (
            <span
              aria-hidden="true"
              className="hidden size-10 animate-pulse rounded-full bg-rose-100 sm:inline-block"
            />
          ) : user ? (
            <div className="relative" ref={userMenuRef}>
              <button
                aria-expanded={isUserMenuOpen}
                aria-haspopup="menu"
                aria-label={`Tài khoản ${user.name}`}
                className="flex size-10 items-center justify-center rounded-full ring-2 ring-rose-200 transition hover:ring-rose-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
                onClick={() => setIsUserMenuOpen((current) => !current)}
                type="button"
              >
                <AvatarCircle sizeClass="size-10" user={user} />
              </button>

              {isUserMenuOpen ? (
                <div
                  aria-label="Menu tài khoản"
                  className="absolute right-0 mt-2 w-64 rounded-3xl border border-rose-100 bg-white p-3 shadow-[0_16px_40px_rgba(80,35,60,0.12)]"
                  role="menu"
                >
                  <div className="flex items-center gap-3 rounded-2xl bg-rose-50/70 px-3 py-2.5">
                    <AvatarCircle sizeClass="size-10 shrink-0" user={user} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-rose-950">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-rose-950/65">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <button
                    className="mt-2 flex min-h-10 w-full items-center rounded-2xl px-3 py-2 text-left text-sm font-medium text-rose-800 transition-colors hover:bg-rose-50"
                    onClick={handleLogout}
                    role="menuitem"
                    type="button"
                  >
                    Đăng xuất
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <Link
              className={`hidden min-h-10 items-center justify-center rounded-full px-5 py-2 text-sm font-semibold transition-colors sm:inline-flex ${
                isTransparent
                  ? "bg-white text-rose-900 shadow-sm hover:bg-rose-50"
                  : "bg-rose-700 text-white hover:bg-rose-800"
              }`}
              href={loginHref}
              onClick={() => setIsMenuOpen(false)}
            >
              Đăng nhập
            </Link>
          )}

          <button
            aria-controls="mobile-navigation"
            aria-expanded={isMenuOpen}
            aria-label={isMenuOpen ? "Đóng menu điều hướng" : "Mở menu điều hướng"}
            className={`inline-flex size-10 items-center justify-center rounded-full border transition-colors lg:hidden ${
              isTransparent
                ? "border-white/40 bg-white/15 text-white hover:bg-white/25"
                : "border-rose-200 bg-white text-rose-900 hover:bg-rose-50"
            }`}
            onClick={() => setIsMenuOpen((current) => !current)}
            type="button"
          >
            <svg
              aria-hidden="true"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.8}
              viewBox="0 0 24 24"
            >
              {isMenuOpen ? (
                <path d="M18 6 6 18M6 6l12 12" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {isMenuOpen ? (
        <div
          className={`${isCompact ? "rounded-b-2xl" : ""} border-t border-rose-100 bg-[#fffaf6] px-5 py-4 lg:hidden`}
          id="mobile-navigation"
        >
          <nav aria-label="Điều hướng di động" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = isActivePath(pathname, item.href);

              return (
                <Link
                  aria-current={active ? "page" : undefined}
                  className={`rounded-2xl px-4 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-rose-100/80 text-rose-900"
                      : "text-rose-950/80 hover:bg-rose-50 hover:text-rose-950"
                  }`}
                  href={item.href}
                  key={item.href}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.label}
                </Link>
              );
            })}

            {user ? (
              <button
                className="mt-2 inline-flex min-h-11 items-center justify-center rounded-full border border-rose-200 bg-white px-5 py-2.5 text-sm font-semibold text-rose-900 transition-colors hover:bg-rose-50"
                onClick={handleLogout}
                type="button"
              >
                Đăng xuất ({user.name})
              </button>
            ) : (
              <Link
                className="mt-2 inline-flex min-h-11 items-center justify-center rounded-full bg-rose-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-800 sm:hidden"
                href={loginHref}
                onClick={() => setIsMenuOpen(false)}
              >
                Đăng nhập
              </Link>
            )}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
