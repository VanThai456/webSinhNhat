"use client";

import Image from "next/image";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

gsap.registerPlugin(useGSAP);
import { getUserInitials, type AuthUser } from "../lib/auth-store";
import { getPlanLimits, normalizePlanTier } from "../lib/plans";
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
  showUpgradeBadge = false,
  sizeClass = "size-10",
  user,
}: {
  showUpgradeBadge?: boolean;
  sizeClass?: string;
  user: AuthUser;
}) {
  const inner = user.avatarUrl ? (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      alt={user.name}
      className="size-full rounded-full object-cover"
      referrerPolicy="no-referrer"
      src={user.avatarUrl}
    />
  ) : (
    <span
      className={`flex size-full items-center justify-center rounded-full text-sm font-semibold text-white ${
        user.isUpgraded
          ? "bg-gradient-to-br from-amber-500 via-peach-500 to-sage-700"
          : "bg-sage-700"
      }`}
    >
      {getUserInitials(user.name)}
    </span>
  );

  if (user.isUpgraded) {
    return (
      <span className={`relative inline-flex ${sizeClass}`}>
        <span className="size-full rounded-full bg-gradient-to-tr from-amber-400 via-yellow-300 to-peach-500 p-[2.5px] shadow-[0_0_14px_rgba(245,158,11,0.45)]">
          <span className="flex size-full items-center justify-center overflow-hidden rounded-full bg-white p-[1.5px]">
            {inner}
          </span>
        </span>
        {showUpgradeBadge ? (
          <span
            aria-hidden="true"
            className="absolute -bottom-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full border-2 border-white bg-amber-500 text-[9px] font-bold text-white shadow-xs"
            title={
              user.planTier === "pro"
                ? "Tài khoản Gói Pro"
                : "Tài khoản Gói Basic"
            }
          >
            ★
          </span>
        ) : null}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex ${sizeClass} overflow-hidden rounded-full`}
    >
      {inner}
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
    <header className="sticky top-0 z-40 border-b border-sage-100 bg-[#faf8f4]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Link
          aria-label="LiveBday - Trang chủ"
          className="flex shrink-0 items-center gap-3 text-xl font-semibold tracking-tight text-sage-950"
          href="/"
        >
          <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white ring-1 ring-sage-100">
            <Image
              alt=""
              className="size-full object-contain"
              height={44}
              priority
              src={logo}
              width={44}
            />
          </span>
          <span>LiveBday</span>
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
  const userDropdownRef = useRef<HTMLDivElement>(null);
  const mobileNavRef = useRef<HTMLDivElement>(null);
  const isHome = pathname === "/";
  const isCompact = isHome && isScrolled;
  const isTransparent = isHome && !isScrolled && !isMenuOpen;
  const currentPlanTier = user ? normalizePlanTier(user.planTier) : "free";
  const currentPlanLimits = getPlanLimits(currentPlanTier);

  useGSAP(
    () => {
      if (
        !isUserMenuOpen ||
        !userDropdownRef.current ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }

      gsap.from(userDropdownRef.current, {
        clearProps: "transform,opacity",
        duration: 0.28,
        ease: "back.out(1.6)",
        opacity: 0,
        scale: 0.94,
        transformOrigin: "top right",
        y: -8,
      });
    },
    { dependencies: [isUserMenuOpen] },
  );

  useGSAP(
    () => {
      if (
        !isMenuOpen ||
        !mobileNavRef.current ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }

      gsap.from(mobileNavRef.current, {
        clearProps: "transform,opacity",
        duration: 0.28,
        ease: "power3.out",
        opacity: 0,
        y: -10,
      });
    },
    { dependencies: [isMenuOpen] },
  );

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
          : `${isCompact ? "border" : "border-b"} border-sage-100 bg-[#faf8f4]/95 backdrop-blur-md`
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-8 sm:py-4">
        <Link
          aria-label="LiveBday - Trang chủ"
          className={`flex shrink-0 items-center gap-2.5 text-lg font-semibold tracking-tight transition-colors sm:gap-3 sm:text-xl ${
            isTransparent ? "text-white" : "text-sage-950"
          }`}
          href="/"
          onClick={() => {
            setIsMenuOpen(false);
            setIsUserMenuOpen(false);
          }}
        >
          <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white ring-1 ring-sage-100 sm:size-11 sm:rounded-2xl">
            <Image
              alt=""
              className="size-full object-contain"
              height={44}
              priority
              src={logo}
              width={44}
            />
          </span>
          <span>LiveBday</span>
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
                      ? "bg-white text-sage-900 shadow-sm"
                      : "text-white/90 hover:bg-white/15 hover:text-white"
                    : active
                      ? "bg-sage-100 text-sage-900"
                      : "text-sage-950/75 hover:bg-sage-50 hover:text-sage-950"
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
              className="hidden size-10 animate-pulse rounded-full bg-sage-100 sm:inline-block"
            />
          ) : user ? (
            <div className="relative" ref={userMenuRef}>
              <button
                aria-expanded={isUserMenuOpen}
                aria-haspopup="menu"
                aria-label={
                  user.isUpgraded
                    ? `Tài khoản ${user.name} (Đã nâng cấp)`
                    : `Tài khoản ${user.name}`
                }
                className={`flex size-10 cursor-pointer items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage-700 ${
                  user.isUpgraded
                    ? ""
                    : "ring-2 ring-sage-200 hover:ring-sage-400"
                }`}
                data-gsap-btn="icon-no-clip"
                onClick={() => setIsUserMenuOpen((current) => !current)}
                type="button"
              >
                <AvatarCircle showUpgradeBadge sizeClass="size-10" user={user} />
              </button>

              {isUserMenuOpen ? (
                <div
                  aria-label="Menu tài khoản"
                  className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-3xl border border-sage-100 bg-white p-3 shadow-[0_16px_40px_rgba(34,58,48,0.12)]"
                  ref={userDropdownRef}
                  role="menu"
                >
                  <div
                    className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 ${
                      user.isUpgraded
                        ? "border border-amber-200/80 bg-gradient-to-r from-amber-50/80 to-peach-50/80"
                        : "bg-sage-50"
                    }`}
                  >
                    <AvatarCircle sizeClass="size-10 shrink-0" user={user} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-sm font-semibold text-sage-950">
                          {user.name}
                        </p>
                      </div>
                      <p className="truncate text-xs text-sage-950/65">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <div className="mt-2 rounded-2xl border border-sage-100 bg-[#faf8f4] px-3 py-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-sage-950/65">
                        Gói hiện tại
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          currentPlanTier === "pro"
                            ? "bg-amber-500 text-white"
                            : currentPlanTier === "basic"
                              ? "bg-peach-500 text-white"
                              : "bg-sage-200/80 text-sage-900"
                        }`}
                      >
                        {currentPlanTier !== "free" ? "★ " : ""}Gói{" "}
                        {currentPlanLimits.name}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-sage-950/65">
                      Tối đa {currentPlanLimits.maxInvitations} thiệp · Lưu{" "}
                      {currentPlanLimits.retentionLabel}
                    </p>
                  </div>

                  <div className="mt-2 space-y-1 border-t border-sage-100 pt-2">
                    <Link
                      className="flex min-h-9 w-full items-center justify-between rounded-2xl px-3 py-1.5 text-sm font-medium text-sage-900 transition-colors hover:bg-sage-50"
                      href="/dang-nhap"
                      onClick={() => setIsUserMenuOpen(false)}
                      role="menuitem"
                    >
                      <span>Trang cá nhân</span>
                      <span className="text-xs font-semibold text-sage-700">
                        Gói {currentPlanLimits.name}
                      </span>
                    </Link>

                    <Link
                      className="flex min-h-9 w-full items-center rounded-2xl px-3 py-1.5 text-sm font-medium text-sage-900 transition-colors hover:bg-sage-50"
                      href="/thiep-cua-toi"
                      onClick={() => setIsUserMenuOpen(false)}
                      role="menuitem"
                    >
                      Thiệp của tôi
                    </Link>

                    <Link
                      className="flex min-h-9 w-full items-center justify-between rounded-2xl px-3 py-1.5 text-sm font-medium text-sage-900 transition-colors hover:bg-sage-50"
                      href="/bang-gia"
                      onClick={() => setIsUserMenuOpen(false)}
                      role="menuitem"
                    >
                      <span>
                        {currentPlanTier === "pro"
                          ? "Xem quyền lợi gói"
                          : "Nâng cấp gói"}
                      </span>
                      {currentPlanTier !== "pro" ? (
                        <span className="rounded-full bg-peach-100 px-2 py-0.5 text-[10px] font-semibold text-peach-700">
                          {currentPlanTier === "free" ? "49k / 99k" : "99k"}
                        </span>
                      ) : null}
                    </Link>

                    <button
                      className="flex min-h-9 w-full cursor-pointer items-center rounded-2xl px-3 py-1.5 text-left text-sm font-medium text-red-700 transition-colors hover:bg-red-50"
                      data-gsap-btn="subtle"
                      onClick={handleLogout}
                      role="menuitem"
                      type="button"
                    >
                      Đăng xuất
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <Link
              className={`hidden min-h-10 items-center justify-center rounded-full px-5 py-2 text-sm font-semibold transition-colors sm:inline-flex ${
                isTransparent
                  ? "bg-white text-sage-900 shadow-sm hover:bg-sage-50"
                  : "bg-sage-700 text-white hover:bg-sage-800"
              }`}
              data-gsap-btn={isTransparent ? "light" : "primary"}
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
            className={`inline-flex size-10 cursor-pointer items-center justify-center rounded-full border transition-colors lg:hidden ${
              isTransparent
                ? "border-white/40 bg-white/15 text-white hover:bg-white/25"
                : "border-sage-200 bg-white text-sage-900 hover:bg-sage-50"
            }`}
            data-gsap-btn="icon"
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
          className={`${isCompact ? "rounded-b-2xl" : ""} border-t border-sage-100 bg-[#faf8f4] px-5 py-4 lg:hidden`}
          id="mobile-navigation"
          ref={mobileNavRef}
        >
          <nav aria-label="Điều hướng di động" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = isActivePath(pathname, item.href);

              return (
                <Link
                  aria-current={active ? "page" : undefined}
                  className={`rounded-2xl px-4 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-sage-100 text-sage-900"
                      : "text-sage-950/80 hover:bg-sage-50 hover:text-sage-950"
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
              <div className="mt-2 space-y-2 border-t border-sage-100 pt-3">
                <Link
                  className="flex items-center justify-between rounded-2xl border border-sage-100 bg-white px-4 py-2.5 text-sm transition-colors hover:bg-sage-50"
                  href="/dang-nhap"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <span className="font-medium text-sage-950">
                    Trang cá nhân ({user.name})
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      currentPlanTier === "pro"
                        ? "bg-amber-500 text-white"
                        : currentPlanTier === "basic"
                          ? "bg-peach-500 text-white"
                          : "bg-sage-200/80 text-sage-900"
                    }`}
                  >
                    Gói {currentPlanLimits.name}
                  </span>
                </Link>
                <button
                  className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-full border border-sage-200 bg-white px-5 py-2.5 text-sm font-semibold text-sage-900 transition-colors hover:bg-sage-50"
                  data-gsap-btn="light"
                  onClick={handleLogout}
                  type="button"
                >
                  Đăng xuất ({user.name})
                </button>
              </div>
            ) : (
              <Link
                className="mt-2 inline-flex min-h-11 items-center justify-center rounded-full bg-sage-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sage-800 sm:hidden"
                data-gsap-btn="primary"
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
