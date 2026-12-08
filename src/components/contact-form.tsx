"use client";

import { useState, type FormEvent } from "react";

export function ContactForm() {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <form
      className="space-y-5 rounded-3xl border border-rose-100 bg-white p-6 shadow-[0_8px_30px_rgba(115,45,67,0.04)] sm:p-8"
      onSubmit={handleSubmit}
    >
      <div>
        <h2 className="text-xl font-semibold text-rose-950">
          Gửi lời nhắn cho chúng tôi
        </h2>
        <p className="mt-1 text-sm text-rose-950/65">
          Đây là biểu mẫu khung ban đầu; chức năng gửi tin nhắn trực tiếp sẽ
          được kết nối ở bước tiếp theo.
        </p>
      </div>

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-rose-950">
          Họ và tên
        </span>
        <input
          className="min-h-12 w-full rounded-2xl border border-rose-200 bg-white px-4 py-3 text-base text-rose-950 outline-none transition placeholder:text-rose-950/40 focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
          onChange={(event) => {
            setName(event.target.value);
            setSubmitted(false);
          }}
          placeholder="Ví dụ: Nguyễn Minh Anh"
          required
          type="text"
          value={name}
        />
      </label>

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-rose-950">
          Email hoặc số điện thoại
        </span>
        <input
          className="min-h-12 w-full rounded-2xl border border-rose-200 bg-white px-4 py-3 text-base text-rose-950 outline-none transition placeholder:text-rose-950/40 focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
          onChange={(event) => {
            setContact(event.target.value);
            setSubmitted(false);
          }}
          placeholder="Ví dụ: ban@example.com hoặc 0900 123 456"
          required
          type="text"
          value={contact}
        />
      </label>

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-rose-950">
          Nội dung cần hỗ trợ
        </span>
        <textarea
          className="min-h-32 w-full rounded-2xl border border-rose-200 bg-white px-4 py-3 text-base text-rose-950 outline-none transition placeholder:text-rose-950/40 focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
          onChange={(event) => {
            setMessage(event.target.value);
            setSubmitted(false);
          }}
          placeholder="Bạn muốn hỏi về mẫu thiệp, gói dịch vụ hay thiết kế riêng?"
          required
          value={message}
        />
      </label>

      <button
        className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-rose-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-800 sm:w-auto"
        type="submit"
      >
        Gửi lời nhắn
      </button>

      {submitted ? (
        <p
          aria-live="polite"
          className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
        >
          Đã ghi nhận thông tin trên giao diện cho {name || "bạn"}. Khi kết nối
          hệ thống gửi tin nhắn, yêu cầu sẽ được chuyển trực tiếp tới đội ngũ hỗ
          trợ.
        </p>
      ) : null}
    </form>
  );
}

