"use client";

import { useState, type FormEvent } from "react";
import {
  normalizeWhitespace,
  validateContactChannel,
  validateContactMessage,
  validateFullName,
} from "@/lib/form-validation";
import { contactInfo } from "@/lib/site-navigation";

type FieldErrors = {
  contact?: string;
  message?: string;
  name?: string;
};

export function ContactForm() {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedState, setSubmittedState] = useState<{
    recipientEmail: string;
    senderName: string;
  } | null>(null);

  function validateAllFields(): {
    errors: FieldErrors;
    valid: boolean;
  } {
    const errors: FieldErrors = {};
    const nameErr = validateFullName(name);
    const contactRes = validateContactChannel(contact);
    const messageErr = validateContactMessage(message);

    if (nameErr) errors.name = nameErr;
    if (contactRes.error) errors.contact = contactRes.error;
    if (messageErr) errors.message = messageErr;

    return {
      errors,
      valid: !nameErr && !contactRes.error && !messageErr,
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmittedState(null);

    const { errors, valid } = validateAllFields();
    setFieldErrors(errors);
    if (!valid) {
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        body: JSON.stringify({
          contact: contact.trim(),
          message: message.trim(),
          name: normalizeWhitespace(name),
        }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });

      const payload = (await response.json()) as {
        error?: string;
        fieldErrors?: FieldErrors;
        recipientEmail?: string;
      };

      if (!response.ok) {
        if (payload.fieldErrors) {
          setFieldErrors(payload.fieldErrors);
        }
        setError(payload.error || "Không thể gửi lời nhắn lúc này.");
        return;
      }

      setSubmittedState({
        recipientEmail: payload.recipientEmail || contactInfo.email,
        senderName: normalizeWhitespace(name),
      });
      setName("");
      setContact("");
      setMessage("");
      setFieldErrors({});
    } catch {
      setError("Lỗi kết nối khi gửi email. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  }

  const mailtoHref = `mailto:${contactInfo.email}?subject=${encodeURIComponent(
    `[LiveBday] Liên hệ hỗ trợ từ ${name.trim() || "Khách hàng"}`,
  )}&body=${encodeURIComponent(
    `Họ và tên: ${name.trim()}\nLiên hệ: ${contact.trim()}\n\nNội dung:\n${message.trim()}`,
  )}`;

  return (
    <form
      className="space-y-5 rounded-3xl border border-sage-100 bg-white p-6 shadow-[0_8px_30px_rgba(34,58,48,0.04)] sm:p-8"
      noValidate
      onSubmit={handleSubmit}
    >
      <div>
        <h2 className="text-xl font-semibold text-sage-950">
          Gửi lời nhắn cho chúng tôi
        </h2>
        <p className="mt-1 text-sm text-sage-950/65">
          Tin nhắn của bạn sẽ được gửi trực tiếp tới email hỗ trợ{" "}
          <span className="font-semibold text-sage-800">
            {contactInfo.email}
          </span>
          .
        </p>
      </div>

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-sage-950">
          Họ và tên
        </span>
        <input
          aria-describedby={fieldErrors.name ? "contact-name-error" : undefined}
          aria-invalid={Boolean(fieldErrors.name)}
          className={`min-h-12 w-full rounded-2xl border bg-white px-4 py-3 text-base text-sage-950 outline-none transition placeholder:text-sage-950/40 focus:ring-4 ${
            fieldErrors.name
              ? "border-red-400 focus:border-red-500 focus:ring-red-100"
              : "border-sage-200 focus:border-sage-500 focus:ring-sage-100"
          }`}
          disabled={submitting}
          maxLength={80}
          onBlur={() =>
            setFieldErrors((prev) => ({
              ...prev,
              name: name.trim() ? (validateFullName(name) ?? undefined) : undefined,
            }))
          }
          onChange={(event) => {
            const next = event.target.value;
            setName(next);
            setSubmittedState(null);
            setError("");
            if (fieldErrors.name) {
              setFieldErrors((prev) => ({
                ...prev,
                name: validateFullName(next) ?? undefined,
              }));
            }
          }}
          placeholder="Ví dụ: Nguyễn Minh Anh"
          required
          type="text"
          value={name}
        />
        {fieldErrors.name ? (
          <p
            className="mt-1.5 text-xs font-medium text-red-700"
            id="contact-name-error"
          >
            {fieldErrors.name}
          </p>
        ) : null}
      </label>

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-sage-950">
          Email hoặc số điện thoại
        </span>
        <input
          aria-describedby={
            fieldErrors.contact ? "contact-channel-error" : undefined
          }
          aria-invalid={Boolean(fieldErrors.contact)}
          className={`min-h-12 w-full rounded-2xl border bg-white px-4 py-3 text-base text-sage-950 outline-none transition placeholder:text-sage-950/40 focus:ring-4 ${
            fieldErrors.contact
              ? "border-red-400 focus:border-red-500 focus:ring-red-100"
              : "border-sage-200 focus:border-sage-500 focus:ring-sage-100"
          }`}
          disabled={submitting}
          maxLength={160}
          onBlur={() =>
            setFieldErrors((prev) => ({
              ...prev,
              contact: contact.trim()
                ? (validateContactChannel(contact).error ?? undefined)
                : undefined,
            }))
          }
          onChange={(event) => {
            const next = event.target.value;
            setContact(next);
            setSubmittedState(null);
            setError("");
            if (fieldErrors.contact) {
              setFieldErrors((prev) => ({
                ...prev,
                contact: validateContactChannel(next).error ?? undefined,
              }));
            }
          }}
          placeholder="Ví dụ: ban@gmail.com hoặc 0912345678"
          required
          type="text"
          value={contact}
        />
        {fieldErrors.contact ? (
          <p
            className="mt-1.5 text-xs font-medium text-red-700"
            id="contact-channel-error"
          >
            {fieldErrors.contact}
          </p>
        ) : null}
      </label>

      <label className="block">
        <span className="mb-2 block text-sm font-medium text-sage-950">
          Nội dung cần hỗ trợ
        </span>
        <textarea
          aria-describedby={
            fieldErrors.message ? "contact-message-error" : undefined
          }
          aria-invalid={Boolean(fieldErrors.message)}
          className={`min-h-32 w-full rounded-2xl border bg-white px-4 py-3 text-base text-sage-950 outline-none transition placeholder:text-sage-950/40 focus:ring-4 ${
            fieldErrors.message
              ? "border-red-400 focus:border-red-500 focus:ring-red-100"
              : "border-sage-200 focus:border-sage-500 focus:ring-sage-100"
          }`}
          disabled={submitting}
          maxLength={2000}
          onBlur={() =>
            setFieldErrors((prev) => ({
              ...prev,
              message: message.trim()
                ? (validateContactMessage(message) ?? undefined)
                : undefined,
            }))
          }
          onChange={(event) => {
            const next = event.target.value;
            setMessage(next);
            setSubmittedState(null);
            setError("");
            if (fieldErrors.message) {
              setFieldErrors((prev) => ({
                ...prev,
                message: validateContactMessage(next) ?? undefined,
              }));
            }
          }}
          placeholder="Bạn muốn hỏi về mẫu thiệp, gói dịch vụ hay thiết kế riêng? (tối thiểu 10 ký tự)"
          required
          value={message}
        />
        {fieldErrors.message ? (
          <p
            className="mt-1.5 text-xs font-medium text-red-700"
            id="contact-message-error"
          >
            {fieldErrors.message}
          </p>
        ) : null}
      </label>

      {error ? (
        <p
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <button
          className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-full bg-sage-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-sage-800 disabled:opacity-60 sm:w-auto"
          data-gsap-btn="primary"
          disabled={submitting}
          type="submit"
        >
          {submitting ? "Đang gửi email..." : "Gửi lời nhắn"}
        </button>

        <a
          className="inline-flex min-h-12 w-full items-center justify-center rounded-full border border-sage-200 bg-white px-5 py-3 text-sm font-semibold text-sage-900 transition-colors hover:bg-sage-50 sm:w-auto"
          data-gsap-btn="light"
          href={mailtoHref}
        >
          Mở ứng dụng Email
        </a>
      </div>

      {submittedState ? (
        <div
          aria-live="polite"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-950"
          role="status"
        >
          <p className="font-semibold">
            Cảm ơn {submittedState.senderName || "bạn"}! Tin nhắn đã được gửi
            tới {submittedState.recipientEmail}.
          </p>
        </div>
      ) : null}
    </form>
  );
}
