import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import {
  normalizeWhitespace,
  validateContactChannel,
  validateContactMessage,
  validateFullName,
} from "@/lib/form-validation";
import { contactInfo } from "@/lib/site-navigation";

type ContactBody = {
  contact?: string;
  message?: string;
  name?: string;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(request: Request) {
  let body: ContactBody;
  try {
    body = (await request.json()) as ContactBody;
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu gửi lên không hợp lệ." },
      { status: 400 },
    );
  }

  const rawName = body.name ?? "";
  const rawContact = body.contact ?? "";
  const rawMessage = body.message ?? "";

  const nameError = validateFullName(rawName);
  const contactCheck = validateContactChannel(rawContact);
  const messageError = validateContactMessage(rawMessage);

  const fieldErrors: {
    contact?: string;
    message?: string;
    name?: string;
  } = {};

  if (nameError) fieldErrors.name = nameError;
  if (contactCheck.error) fieldErrors.contact = contactCheck.error;
  if (messageError) fieldErrors.message = messageError;

  const firstError = nameError || contactCheck.error || messageError;
  if (firstError) {
    return NextResponse.json(
      { error: firstError, fieldErrors },
      { status: 400 },
    );
  }

  const name = normalizeWhitespace(rawName);
  const contact = contactCheck.normalized;
  const message = rawMessage.trim();

  const recipientEmail =
    process.env.CONTACT_RECEIVER_EMAIL?.trim() || contactInfo.email;
  const gmailUser = process.env.GMAIL_USER?.trim() || recipientEmail;
  const appPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "").trim();

  if (!appPassword) {
    return NextResponse.json(
      {
        error:
          "Chưa cấu hình GMAIL_APP_PASSWORD trong .env.local để gửi email trực tiếp.",
      },
      { status: 503 },
    );
  }

  try {
    const transporter = nodemailer.createTransport({
      auth: {
        pass: appPassword,
        user: gmailUser,
      },
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
    });

    await transporter.sendMail({
      from: `"LiveBday - Liên hệ" <${gmailUser}>`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1f2d27;">
          <h2 style="color: #2f5543;">Tin nhắn liên hệ mới từ LiveBday</h2>
          <p><strong>Họ và tên:</strong> ${escapeHtml(name)}</p>
          <p><strong>${contactCheck.kind === "email" ? "Email" : "Số điện thoại"}:</strong> ${escapeHtml(contact)}</p>
          <p><strong>Nội dung:</strong></p>
          <div style="padding: 12px 16px; background: #f3f7f4; border-radius: 10px; white-space: pre-wrap;">${escapeHtml(message)}</div>
        </div>
      `,
      replyTo: contactCheck.kind === "email" ? contact : undefined,
      subject: `[LiveBday] Liên hệ từ ${name}`,
      text: `Họ và tên: ${name}\nLiên hệ: ${contact}\n\nNội dung:\n${message}`,
      to: recipientEmail,
    });

    return NextResponse.json({ ok: true, recipientEmail }, { status: 200 });
  } catch (err) {
    console.error("[Contact] Failed to send email via Gmail SMTP:", err);
    return NextResponse.json(
      { error: "Không thể gửi email lúc này. Vui lòng thử lại sau." },
      { status: 500 },
    );
  }
}
