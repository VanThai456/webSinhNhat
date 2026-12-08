"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { getUserInitials } from "../lib/auth-store";
import { createSupabaseBrowserClient } from "../lib/supabase/client";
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

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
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
        if (!trimmedName) {
          setError("Vui lòng nhập họ và tên để tạo tài khoản.");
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
      <div className="mx-auto max-w-md rounded-3xl border border-rose-100 bg-white p-8 text-center text-sm text-rose-700 shadow-[0_8px_30px_rgba(115,45,67,0.05)]">
        Đang kiểm tra phiên đăng nhập...
      </div>
    );
  }

  if (user) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-rose-100 bg-white p-7 text-center shadow-[0_8px_30px_rgba(115,45,67,0.05)] sm:p-9">
        {user.avatarUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            alt={user.name}
            className="mx-auto size-16 rounded-full object-cover ring-4 ring-rose-100"
            referrerPolicy="no-referrer"
            src={user.avatarUrl}
          />
        ) : (
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-rose-700 text-lg font-semibold text-white ring-4 ring-rose-100">
            {getUserInitials(user.name)}
          </div>
        )}

        <h2 className="mt-5 text-2xl font-semibold text-rose-950">
          {user.name}
        </h2>
        <p className="mt-1 text-sm text-rose-950/65">{user.email}</p>
        <p className="mt-4 text-sm leading-6 text-rose-950/70">
          Tài khoản Supabase của bạn đã sẵn sàng để lưu và quản lý thiệp.
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-rose-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-800"
            href="/thiep-cua-toi"
          >
            Thiệp của tôi
          </Link>
          <button
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-rose-200 bg-white px-6 py-2.5 text-sm font-semibold text-rose-900 transition-colors hover:bg-rose-50"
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
    <div className="mx-auto max-w-md rounded-3xl border border-rose-100 bg-white p-6 shadow-[0_8px_30px_rgba(115,45,67,0.05)] sm:p-8">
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

      <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-2xl bg-rose-50 p-1">
        <button
          className={`min-h-10 rounded-xl text-sm font-semibold transition ${
            mode === "signin"
              ? "bg-white text-rose-950 shadow-sm"
              : "text-rose-900/70"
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
              ? "bg-white text-rose-950 shadow-sm"
              : "text-rose-900/70"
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
            <span className="mb-2 block text-sm font-medium text-rose-950">
              Họ và tên
            </span>
            <input
              autoComplete="name"
              className="min-h-12 w-full rounded-2xl border border-rose-200 bg-white px-4 py-3 text-base text-rose-950 outline-none transition placeholder:text-rose-950/40 focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
              onChange={(event) => setName(event.target.value)}
              placeholder="Ví dụ: Minh Anh"
              required
              type="text"
              value={name}
            />
          </label>
        ) : null}

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-rose-950">
            Email / Gmail
          </span>
          <input
            autoComplete="email"
            className="min-h-12 w-full rounded-2xl border border-rose-200 bg-white px-4 py-3 text-base text-rose-950 outline-none transition placeholder:text-rose-950/40 focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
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
              <span className="text-sm font-medium text-rose-950">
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
                className="min-h-12 w-full rounded-2xl border border-rose-200 bg-white py-3 pl-4 pr-16 text-base text-rose-950 outline-none transition placeholder:text-rose-950/40 focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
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
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full px-2.5 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                onClick={() => setShowPassword((current) => !current)}
                type="button"
              >
                {showPassword ? "Ẩn" : "Hiện"}
              </button>
            </div>
          </label>
        </div>

        {error ? (
          <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </p>
        ) : null}

        {notice ? (
          <p className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            {notice}
          </p>
        ) : null}

        <button
          className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-rose-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-55"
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
        <div className="h-px flex-1 bg-rose-100" />
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-rose-950/45">
          Hoặc
        </span>
        <div className="h-px flex-1 bg-rose-100" />
      </div>

      <button
        className="flex min-h-12 w-full items-center justify-center gap-3 rounded-full border border-rose-200 bg-white px-5 py-3 text-sm font-semibold text-rose-950 transition-colors hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={!isConfigured || submitting}
        onClick={handleGoogleLogin}
        type="button"
      >
        <GoogleIcon />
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
          : "fill-transparent text-rose-200"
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
