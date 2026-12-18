import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";
import cover from "@/assets/image/NangHong.png";

export const metadata: Metadata = {
  description: "Đăng nhập để quản lý và cá nhân hóa thiệp mời sinh nhật của bạn.",
  robots: { follow: false, index: false },
  title: "Đăng nhập",
};

export default function LoginPage() {
  return (
    <main>
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-14">
        <div className="grid overflow-hidden rounded-[2rem] border border-sage-100 bg-white lg:grid-cols-[0.9fr_1.1fr]">
          <div className="relative hidden min-h-[32rem] bg-sage-100 lg:block">
            <Image alt="" className="object-cover" fill sizes="480px" src={cover} />
          </div>
          <div className="p-5 sm:p-9 lg:p-12">
            <header className="mx-auto mb-6 max-w-md">
              <h1 className="font-[family-name:var(--font-lora)] text-3xl font-bold tracking-tight text-sage-950 sm:text-4xl">Đăng nhập</h1>
              <p className="mt-2 text-sm leading-6 text-sage-950/75">Lưu thiệp, xuất bản link và quản lý khách mời trong tài khoản của bạn.</p>
            </header>
            <Suspense fallback={<LoginFallback />}>
              <LoginForm />
            </Suspense>
          </div>
        </div>
      </section>
    </main>
  );
}

function LoginFallback() {
  return (
    <div className="mx-auto max-w-md rounded-3xl border border-sage-100 bg-white p-8 text-center text-sm text-sage-700 shadow-[0_8px_30px_rgba(34,58,48,0.05)]">
      Đang tải biểu mẫu đăng nhập...
    </div>
  );
}

