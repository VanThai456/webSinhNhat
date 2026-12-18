"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { getUserInitials } from "../lib/auth-store";
import { getPlanLimits, normalizePlanTier } from "../lib/plans";
import {
  normalizeWhitespace,
  validateEmail,
  validateFullName,
} from "../lib/form-validation";
import { createSupabaseBrowserClient } from "../lib/supabase/client";
import { AccountTransactionsCard } from "./account-transactions-card";
import { useAuth } from "./auth-provider";

type AuthMode = "signin" | "signup";

type PasswordRule = {
  id: string;
  label: string;
  test: (value: string) => boolean;
};

const PASSWORD_RULES: PasswordRule[] = [
  {
    id: "length",
    label: "Ít nhất 8 ký tự",
    test: (value) => value.length >= 8,
  },
  {
    id: "upper",
    label: "Có ít nhất 1 chữ in hoa (A–Z)",
    test: (value) => /[A-Z]/.test(value),
  },
  {
    id: "lower",
    label: "Có ít nhất 1 chữ thường (a–z)",
    test: (value) => /[a-z]/.test(value),
  },
  {
    id: "digit",
    label: "Có ít nhất 1 chữ số (0–9)",
    test: (value) => /\d/.test(value),
  },
  {
    id: "special",
    label: "Có ít nhất 1 ký tự đặc biệt (!@#$%...)",
    test: (value) => /[^A-Za-z0-9]/.test(value),
  },
];

function getSafeRedirect(target: string | null): string {
  if (!target || !target.startsWith("/") || target.startsWith("//")) {
    return "/thiep-cua-toi";
  }

  return target;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isConfigured, isLoading, signOut, user } = useAuth();

  const [mode, setMode] = useState<AuthMode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(
    searchParams.get("error") === "oauth"
      ? "Đăng nhập Google chưa hoàn tất. Vui lòng thử lại."
      : "",
  );
  const [notice, setNotice] = useState("");

  const redirectTo = getSafeRedirect(searchParams.get("redirect"));

  const ruleResults = PASSWORD_RULES.map((rule) => ({
    ...rule,
    met: rule.test(password),
  }));
  const earnedStars = ruleResults.filter((item) => item.met).length;
  const allPasswordRulesMet = earnedStars === PASSWORD_RULES.length;

  async function handleGoogleLogin() {
    setError("");
    setNotice("");
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Chưa cấu hình biến môi trường Supabase trong .env.local.");
      return;
    }

    setSubmitting(true);
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
          redirectTo,
        )}`,
      },
      provider: "google",
    });

    if (oauthError) {
      setError(oauthError.message);
      setSubmitting(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    const trimmedName = normalizeWhitespace(name);
    const trimmedEmail = email.trim();

    const emailError = validateEmail(trimmedEmail);
    if (emailError) {
      setError(emailError);
      return;
    }

    if (!password) {
      setError("Vui lòng nhập đầy đủ email và mật khẩu.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError(
        "Chưa cấu hình Supabase (.env.local). Hãy kiểm tra biến môi trường trước khi đăng nhập.",
      );
      return;
    }

    setSubmitting(true);

    try {
      if (mode === "signin") {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (signInError) {
          setError(translateAuthError(signInError.message));
          return;
        }
        router.push(redirectTo);
        router.refresh();
      } else {
        const nameError = validateFullName(trimmedName);
        if (nameError) {
          setError(nameError);
          return;
        }

        if (!allPasswordRulesMet) {
          setError(
            "Mật khẩu cần đạt đủ 5/5 ngôi sao yêu cầu trước khi tạo tài khoản.",
          );
          return;
        }

        const { data, error: signUpError } = await supabase.auth.signUp({
          email: trimmedEmail,
          options: {
            data: { full_name: trimmedName },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
              redirectTo,
            )}`,
          },
          password,
        });

        if (signUpError) {
          setError(translateAuthError(signUpError.message));
          return;
        }

        const isExistingUnconfirmed =
          data.user &&
          Array.isArray(data.user.identities) &&
          data.user.identities.length === 0;

        if (isExistingUnconfirmed) {
          setMode("signin");
          setEmail(trimmedEmail);
          setError(
            "Email này đã được đăng ký trước đó. Thông tin đã được điền sẵn, hãy bấm Đăng nhập.",
          );
          return;
        }

        // Nếu Supabase tự cấp session sau khi signUp, đăng xuất ngay để người dùng chuyển qua bước Đăng nhập với thông tin đã điền sẵn.
        const needsEmailConfirmation = !data.session;
        if (data.session) {
          await supabase.auth.signOut();
        }

        setMode("signin");
        setEmail(trimmedEmail);
        setPassword(password);
        setNotice(
          needsEmailConfirmation
            ? "Đã tạo tài khoản thành công! Vui lòng xác nhận email trong hộp thư (nếu hệ thống yêu cầu), rồi bấm Đăng nhập — Gmail và mật khẩu đã được điền sẵn."
            : "Tạo tài khoản thành công và đã lưu vào hệ thống! Gmail và mật khẩu đã được điền sẵn, hãy bấm Đăng nhập để vào tài khoản.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-sage-100 bg-white p-8 text-center text-sm text-sage-700 shadow-[0_8px_30px_rgba(34,58,48,0.05)]">
        Đang kiểm tra phiên đăng nhập...
      </div>
    );
  }

  if (user) {
    const currentTier = normalizePlanTier(user.planTier);
    const currentPlan = getPlanLimits(currentTier);

    return (
      <div className="mx-auto max-w-md rounded-3xl border border-sage-100 bg-white p-7 text-center shadow-[0_8px_30px_rgba(34,58,48,0.05)] sm:p-9">
        <div
          className={`relative mx-auto inline-flex size-16 items-center justify-center rounded-full ${
            user.isUpgraded
              ? "bg-gradient-to-tr from-amber-400 via-yellow-300 to-peach-500 p-[3px] shadow-[0_0_20px_rgba(245,158,11,0.45)]"
              : "ring-4 ring-sage-100"
          }`}
        >
          {user.avatarUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              alt={user.name}
              className="size-full rounded-full bg-white object-cover p-[2px]"
              referrerPolicy="no-referrer"
              src={user.avatarUrl}
            />
          ) : (
            <div
              className={`flex size-full items-center justify-center rounded-full text-lg font-semibold text-white ${
                user.isUpgraded
                  ? "bg-gradient-to-br from-amber-500 via-peach-500 to-sage-700"
                  : "bg-sage-700"
              }`}
            >
              {getUserInitials(user.name)}
            </div>
          )}
          {user.isUpgraded ? (
            <span
              aria-hidden="true"
              className="absolute -bottom-1 -right-1 flex size-6 items-center justify-center rounded-full border-2 border-white bg-amber-500 text-xs font-bold text-white shadow"
            >
              ★
            </span>
          ) : null}
        </div>

        <h2 className="mt-5 text-2xl font-semibold text-sage-950">
          {user.name}
        </h2>
        <p className="mt-1 text-sm text-sage-950/65">{user.email}</p>

        <div className="mt-5 rounded-2xl border border-sage-100 bg-[#faf8f4] p-4 text-left">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-sage-950/70">
              Gói đang sử dụng
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-bold ${
                currentTier === "pro"
                  ? "bg-amber-500 text-white"
                  : currentTier === "basic"
                    ? "bg-peach-500 text-white"
                    : "bg-sage-200 text-sage-900"
              }`}
            >
              {currentTier !== "free" ? <span>★</span> : null}
              <span>
                Gói {currentPlan.name} ({currentPlan.priceFormatted})
              </span>
            </span>
          </div>

          <ul className="mt-3 space-y-1.5 border-t border-sage-100 pt-3 text-xs text-sage-950/75">
            <li>
              • Số thiệp tối đa:{" "}
              <strong>{currentPlan.maxInvitations} thiệp</strong>
            </li>
            <li>
              • Thời hạn lưu thiệp:{" "}
              <strong>{currentPlan.retentionLabel}</strong>
            </li>
            <li>
              • Phản hồi khách mời:{" "}
              <strong>
                {currentPlan.maxRsvpsPerInvitation === null
                  ? "Không giới hạn"
                  : `Tối đa ${currentPlan.maxRsvpsPerInvitation} lượt / thiệp`}
              </strong>
            </li>
            <li>
              • Ảnh kỷ niệm tải lên:{" "}
              <strong>{currentPlan.maxImagesPerInvitation} ảnh / thiệp</strong>
            </li>
          </ul>
        </div>

        <AccountTransactionsCard compact userId={user.id} />

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:justify-center">
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-sage-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sage-800"
            data-gsap-btn="primary"
            href="/thiep-cua-toi"
          >
            Thiệp của tôi
          </Link>
          {currentTier !== "pro" ? (
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-peach-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-peach-600"
              data-gsap-btn="primary"
              href="/bang-gia"
            >
              Nâng cấp gói
            </Link>
          ) : null}
          <button
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-sage-200 bg-white px-5 py-2.5 text-sm font-semibold text-sage-900 transition-colors hover:bg-sage-50"
            data-gsap-btn="light"
            onClick={async () => {
              await signOut();
              router.refresh();
            }}
            type="button"
          >
            Đăng xuất
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-sage-100 bg-white p-6 shadow-[0_8px_30px_rgba(34,58,48,0.05)] sm:p-8">
      {!isConfigured ? (
        <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-950">
          <p className="font-semibold">Chưa cấu hình Supabase (.env.local)</p>
          <p className="mt-1">
            Hãy tạo file <code>.env.local</code> từ <code>.env.example</code>{" "}
            với URL &amp; Anon Key từ Supabase để đăng ký, đăng nhập và lưu dữ
            liệu thật vào cơ sở dữ liệu.
          </p>
        </div>
      ) : null}

      <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-2xl bg-sage-50 p-1">
        <button
          className={`min-h-10 rounded-xl text-sm font-semibold transition ${
            mode === "signin"
              ? "bg-white text-sage-950 shadow-sm"
              : "text-sage-900/70"
          }`}
          onClick={() => {
            setMode("signin");
            setError("");
            setNotice("");
          }}
          type="button"
        >
          Đăng nhập
        </button>
        <button
          className={`min-h-10 rounded-xl text-sm font-semibold transition ${
            mode === "signup"
              ? "bg-white text-sage-950 shadow-sm"
              : "text-sage-900/70"
          }`}
          onClick={() => {
            setMode("signup");
            setError("");
            setNotice("");
          }}
          type="button"
        >
          Đăng ký
        </button>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        {mode === "signup" ? (
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-sage-950">
              Họ và tên
            </span>
            <input
              autoComplete="name"
              className="min-h-12 w-full rounded-2xl border border-sage-200 bg-white px-4 py-3 text-base text-sage-950 outline-none transition placeholder:text-sage-950/40 focus:border-sage-500 focus:ring-4 focus:ring-sage-100"
              onChange={(event) => setName(event.target.value)}
              placeholder="Ví dụ: Minh Anh"
              required
              type="text"
              value={name}
            />
          </label>
        ) : null}

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-sage-950">
            Email / Gmail
          </span>
          <input
            autoComplete="email"
            className="min-h-12 w-full rounded-2xl border border-sage-200 bg-white px-4 py-3 text-base text-sage-950 outline-none transition placeholder:text-sage-950/40 focus:border-sage-500 focus:ring-4 focus:ring-sage-100"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="ban@gmail.com"
            required
            type="email"
            value={email}
          />
        </label>

        <div>
          <label className="block">
            <span className="mb-2 flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-sage-950">
                Mật khẩu
              </span>
              {mode === "signup" ? (
                <span
                  aria-label={`Đạt ${earnedStars} trên ${PASSWORD_RULES.length} yêu cầu mật khẩu`}
                  className="flex items-center gap-1"
                  role="img"
                >
                  {ruleResults.map((rule, index) => (
                    <StarIcon
                      active={index < earnedStars}
                      key={rule.id}
                    />
                  ))}
                </span>
              ) : null}
            </span>
            <div className="relative">
              <input
                autoComplete={
                  mode === "signin" ? "current-password" : "new-password"
                }
                className="min-h-12 w-full rounded-2xl border border-sage-200 bg-white py-3 pl-4 pr-16 text-base text-sage-950 outline-none transition placeholder:text-sage-950/40 focus:border-sage-500 focus:ring-4 focus:ring-sage-100"
                onChange={(event) => setPassword(event.target.value)}
                placeholder={
                  mode === "signup"
                    ? "Tạo mật khẩu mạnh đủ 5 sao"
                    : "Nhập mật khẩu của bạn"
                }
                required
                type={showPassword ? "text" : "password"}
                value={password}
              />
              <button
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full px-2.5 py-1 text-xs font-semibold text-sage-700 transition hover:bg-sage-50"
                onClick={() => setShowPassword((current) => !current)}
                type="button"
              >
                {showPassword ? "Ẩn" : "Hiện"}
              </button>
            </div>
          </label>
        </div>

        {error ? (
          <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </p>
        ) : null}

        {notice ? (
          <p className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            {notice}
          </p>
        ) : null}

        <button
          className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-full bg-sage-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-sage-800 disabled:cursor-not-allowed disabled:opacity-55"
          data-gsap-btn="primary"
          disabled={
            !isConfigured ||
            submitting ||
            (mode === "signup" && !allPasswordRulesMet)
          }
          type="submit"
        >
          {submitting
            ? "Đang xử lý..."
            : mode === "signin"
              ? "Đăng nhập"
              : "Tạo tài khoản"}
        </button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-sage-100" />
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-sage-950/45">
          Hoặc
        </span>
        <div className="h-px flex-1 bg-sage-100" />
      </div>

      <button
        className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-full border border-sage-200 bg-white px-5 py-3 text-sm font-semibold text-sage-950 transition-colors hover:bg-sage-50 disabled:cursor-not-allowed disabled:opacity-60"
        data-gsap-btn="light"
        disabled={!isConfigured || submitting}
        onClick={handleGoogleLogin}
        type="button"
      >
        <span data-gsap-icon="true">
          <GoogleIcon />
        </span>
        <span>Tiếp tục với Google</span>
      </button>
    </div>
  );
}

function StarIcon({ active }: { active: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={`size-5 shrink-0 transition-all duration-300 ${
        active
          ? "scale-110 fill-amber-400 text-amber-500 drop-shadow-[0_1px_2px_rgba(245,158,11,0.35)]"
          : "fill-transparent text-sage-200"
      }`}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.8}
      viewBox="0 0 24 24"
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

function translateAuthError(message: string) {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "Email hoặc mật khẩu chưa chính xác.";
  }
  if (lower.includes("email not confirmed")) {
    return "Email chưa được xác nhận. Vui lòng kiểm tra hộp thư của bạn.";
  }
  if (lower.includes("user already registered")) {
    return "Email này đã được đăng ký. Hãy chuyển sang tab Đăng nhập.";
  }
  const waitMatch = lower.match(/after\s+(\d+)\s+second/);
  if (
    waitMatch ||
    lower.includes("security purposes") ||
    lower.includes("rate limit")
  ) {
    const secs = waitMatch?.[1];
    return secs
      ? `Bạn vừa gửi yêu cầu tạo tài khoản trước đó. Vì lý do bảo mật chống spam, vui lòng đợi ${secs} giây rồi thử lại (hoặc kiểm tra hộp thư xác nhận và chuyển sang tab Đăng nhập).`
      : "Bạn thao tác quá nhanh. Vui lòng đợi khoảng 1 phút rồi thử lại hoặc kiểm tra hộp thư email của bạn.";
  }
  if (lower.includes("unable to validate email") || lower.includes("invalid email")) {
    return "Địa chỉ email không hợp lệ. Vui lòng kiểm tra lại.";
  }
  if (lower.includes("password should be")) {
    return "Mật khẩu chưa đáp ứng đủ độ mạnh theo yêu cầu.";
  }
  return message;
}

function GoogleIcon() {
  return (
    <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24">
      <path
        d="M21.8 12.23c0-.7-.06-1.37-.18-2.02H12v3.83h5.5a4.7 4.7 0 0 1-2.04 3.08v2.56h3.3c1.93-1.78 3.04-4.4 3.04-7.45Z"
        fill="#4285F4"
      />
      <path
        d="M12 22c2.75 0 5.06-.91 6.75-2.46l-3.3-2.56c-.91.61-2.08.97-3.45.97-2.65 0-4.9-1.79-5.7-4.2H2.89v2.64A10 10 0 0 0 12 22Z"
        fill="#34A853"
      />
      <path
        d="M6.3 13.75a6.01 6.01 0 0 1 0-3.5V7.61H2.89a10 10 0 0 0 0 8.78l3.41-2.64Z"
        fill="#FBBC05"
      />
      <path
        d="M12 6.05c1.5 0 2.84.51 3.9 1.52l2.92-2.92C17.05 2.99 14.74 2 12 2a10 10 0 0 0-9.11 5.61l3.41 2.64c.8-2.41 3.05-4.2 5.7-4.2Z"
        fill="#EA4335"
      />
    </svg>
  );
}
