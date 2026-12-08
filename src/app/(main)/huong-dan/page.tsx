import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Hướng dẫn | Thiệp Mời",
  description: "Các bước chọn mẫu, nhập thông tin và chuẩn bị thiệp mời sinh nhật.",
};

const steps = [
  {
    description:
      "Khám phá 5 nhóm độ tuổi từ thôi nôi, trẻ em, thiếu niên đến trẻ trung và người lớn để tìm bảng màu, không khí phù hợp nhất.",
    number: "01",
    title: "Chọn danh mục và mẫu thiệp",
  },
  {
    description:
      "Điền tên nhân vật chính, tuổi mới, ngày giờ, địa điểm tổ chức và lời mời thân tình ngay trong trình tạo thiệp.",
    number: "02",
    title: "Nhập thông tin buổi tiệc",
  },
  {
    description:
      "Theo dõi mọi thay đổi hiển thị trực tiếp trên tấm thiệp để rà soát chính tả, ngày giờ và bố cục trước khi chia sẻ.",
    number: "03",
    title: "Xem trước trực tiếp",
  },
  {
    description:
      "Tính năng lưu thiệp, tạo link chia sẻ riêng và nhận xác nhận tham dự (RSVP) sẽ được bổ sung ở các bước tiếp theo.",
    number: "04",
    title: "Lưu và chia sẻ (sắp ra mắt)",
  },
];

const faqs = [
  {
    answer:
      "Hiện tại bạn có thể xem mẫu và thử nhập nội dung trực tiếp hoàn toàn miễn phí để kiểm tra giao diện.",
    question: "Tôi có cần tạo tài khoản để thử tạo thiệp không?",
  },
  {
    answer:
      "Trang tạo thiệp hiện giữ nội dung tạm thời trên trình duyệt trong lúc bạn chỉnh sửa, chưa lưu vào tài khoản hay tạo liên kết chia sẻ công khai.",
    question: "Thông tin tôi nhập có được lưu lại không?",
  },
  {
    answer:
      "Các mẫu hiện có là thiết kế minh họa ban đầu. Số lượng mẫu chính thức và tùy chọn chỉnh màu, font chữ hoặc ảnh sẽ được cập nhật thêm.",
    question: "Có thêm nhiều mẫu thiệp khác trong thời gian tới không?",
  },
];

export default function GuidePage() {
  return (
    <main>
      <section className="mx-auto max-w-6xl px-5 pb-16 pt-12 sm:px-8 sm:pb-24 sm:pt-16">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-rose-700">
          Hướng dẫn sử dụng
        </p>
        <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-rose-950 sm:text-5xl">
          Tạo tấm thiệp sinh nhật chỉ với vài bước đơn giản
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-rose-950/70">
          Đây là nội dung hướng dẫn khung ban đầu để bạn hình dung quy trình tạo
          thiệp từ lúc chọn phong cách đến khi hoàn thiện nội dung.
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {steps.map((step) => (
            <article
              className="rounded-3xl border border-rose-100 bg-white p-6 shadow-[0_8px_30px_rgba(115,45,67,0.04)] sm:p-7"
              key={step.number}
            >
              <span className="inline-flex size-11 items-center justify-center rounded-full bg-rose-50 text-sm font-semibold text-rose-700">
                {step.number}
              </span>
              <h2 className="mt-5 text-xl font-semibold text-rose-950">
                {step.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-rose-950/70">
                {step.description}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-12 rounded-3xl border border-rose-100 bg-white p-6 shadow-[0_8px_30px_rgba(115,45,67,0.04)] sm:p-8">
          <h2 className="text-2xl font-semibold tracking-tight text-rose-950">
            Câu hỏi thường gặp
          </h2>
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            {faqs.map((faq) => (
              <div key={faq.question}>
                <h3 className="font-semibold text-rose-950">{faq.question}</h3>
                <p className="mt-2 text-sm leading-6 text-rose-950/70">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-rose-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-800"
              href="/mau"
            >
              Chọn mẫu thiệp ngay
            </Link>
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-rose-200 px-6 py-2.5 text-sm font-semibold text-rose-900 transition-colors hover:bg-rose-50"
              href="/lien-he"
            >
              Cần hỗ trợ thêm
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

