import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { contactInfo } from "@/lib/site-navigation";

export const metadata: Metadata = {
  title: "Liên hệ | Thiệp Mời",
  description: "Thông tin liên hệ và biểu mẫu hỗ trợ của Thiệp Mời.",
};

export default function ContactPage() {
  return (
    <main>
      <section className="mx-auto max-w-6xl px-5 pb-16 pt-12 sm:px-8 sm:pb-24 sm:pt-16">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-rose-700">
          Liên hệ
        </p>
        <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-rose-950 sm:text-5xl">
          Chúng tôi luôn sẵn sàng lắng nghe góp ý của bạn
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-rose-950/70">
          Thông tin liên hệ bên dưới hiện là dữ liệu mẫu giữ chỗ. Bạn có thể
          thay đổi trực tiếp trong cấu hình điều hướng khi có kênh chính thức.
        </p>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
          <div className="space-y-4 rounded-3xl border border-rose-100 bg-white p-6 shadow-[0_8px_30px_rgba(115,45,67,0.04)] sm:p-8">
            <h2 className="text-xl font-semibold text-rose-950">
              Kênh hỗ trợ
            </h2>
            <dl className="mt-4 space-y-4 text-sm">
              <div>
                <dt className="font-medium text-rose-950/60">Email</dt>
                <dd className="mt-1 font-semibold text-rose-950">
                  <a
                    className="hover:text-rose-700"
                    href={`mailto:${contactInfo.email}`}
                  >
                    {contactInfo.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-medium text-rose-950/60">Hotline / Zalo</dt>
                <dd className="mt-1 font-semibold text-rose-950">
                  <a
                    className="hover:text-rose-700"
                    href={`tel:${contactInfo.phone.replace(/\s+/g, "")}`}
                  >
                    {contactInfo.phone}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-medium text-rose-950/60">Thời gian hỗ trợ</dt>
                <dd className="mt-1 font-semibold text-rose-950">
                  {contactInfo.hours}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-rose-950/60">Địa chỉ</dt>
                <dd className="mt-1 font-semibold text-rose-950">
                  {contactInfo.address}
                </dd>
              </div>
            </dl>
          </div>

          <ContactForm />
        </div>
      </section>
    </main>
  );
}

