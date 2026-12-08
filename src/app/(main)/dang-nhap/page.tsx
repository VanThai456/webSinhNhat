import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = {
  title: "Đăng nhập | Thiệp Mời",
  description: "Đăng nhập để quản lý và cá nhân hóa thiệp mời sinh nhật của bạn.",
};

export default function LoginPage() {
  return (
    <main>
      <section className="mx-auto max-w-6xl px-5 pb-16 pt-12 sm:px-8 sm:pb-24 sm:pt-16">
        <div className="mx-auto max-w-xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-rose-700">
            Tài khoản
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-rose-950 sm:text-5xl">
            Đăng nhập Thiệp Mời
          </h1>
          <p className="mt-4 text-base leading-7 text-rose-950/70">
            Đăng nhập để hiển thị avatar cá nhân trên thanh điều hướng và chuẩn
            bị cho các tính năng lưu thiệp sau này.
          </p>
        </div>

        <div className="mt-10">
          <Suspense fallback={<LoginFallback />}>
            <LoginForm />
          </Suspense>
        </div>
      </section>
    </main>
  );
}

function LoginFallback() {
  return (
    <div className="mx-auto max-w-md rounded-3xl border border-rose-100 bg-white p-8 text-center text-sm text-rose-700 shadow-[0_8px_30px_rgba(115,45,67,0.05)]">
      Đang tải biểu mẫu đăng nhập...
    </div>
  );
}

