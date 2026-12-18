const EMAIL_REGEX =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/;

// Hỗ trợ chữ cái Unicode (bao gồm đầy đủ tiếng Việt có dấu) và khoảng trắng giữa các từ
const FULL_NAME_REGEX = /^\p{L}+(?:[ '\-]\p{L}+)*$/u;

// Số điện thoại di động Việt Nam 10 chữ số (03x, 05x, 07x, 08x, 09x hoặc +84...)
const VN_PHONE_REGEX = /^0(3|5|7|8|9)\d{8}$/;

export function normalizeWhitespace(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export function normalizePhoneNumber(value: string): string {
  const cleaned = value.trim().replace(/[\s.-]/g, "");
  if (cleaned.startsWith("+84")) {
    return `0${cleaned.slice(3)}`;
  }
  if (cleaned.startsWith("84") && cleaned.length === 11) {
    return `0${cleaned.slice(2)}`;
  }
  return cleaned;
}

export function validateFullName(raw: string): string | null {
  const name = normalizeWhitespace(raw);
  if (!name) {
    return "Vui lòng nhập họ và tên.";
  }
  if (name.length < 2 || name.length > 80) {
    return "Họ và tên phải có từ 2 đến 80 ký tự.";
  }
  if (!FULL_NAME_REGEX.test(name)) {
    return "Họ và tên chỉ được chứa chữ cái và khoảng trắng, không gồm số hoặc ký tự đặc biệt.";
  }
  return null;
}

export function validateEmail(raw: string): string | null {
  const email = raw.trim();
  if (!email) {
    return "Vui lòng nhập địa chỉ email.";
  }
  if (email.length > 160 || !EMAIL_REGEX.test(email)) {
    return "Email chưa đúng định dạng (ví dụ: ten@gmail.com).";
  }
  const domainPart = email.split("@")[1] ?? "";
  const tld = domainPart.split(".").pop() ?? "";
  if (tld.length < 2) {
    return "Tên miền email chưa hợp lệ (ví dụ: @gmail.com).";
  }
  return null;
}

export function validateContactChannel(raw: string): {
  error: string | null;
  kind: "email" | "phone" | null;
  normalized: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      error: "Vui lòng nhập email hoặc số điện thoại liên hệ.",
      kind: null,
      normalized: "",
    };
  }

  if (trimmed.includes("@")) {
    const emailError = validateEmail(trimmed);
    return {
      error: emailError,
      kind: emailError ? null : "email",
      normalized: trimmed.toLowerCase(),
    };
  }

  // Kiểm tra nếu có dấu hiệu gõ email thiếu @ (nhiều chữ cái + dấu chấm kiểu gmail.com)
  if (/[A-Za-z]/.test(trimmed)) {
    return {
      error:
        "Vui lòng nhập đúng định dạng Email (ví dụ: ten@gmail.com) hoặc số điện thoại Việt Nam 10 số (ví dụ: 0912345678).",
      kind: null,
      normalized: trimmed,
    };
  }

  const normalizedPhone = normalizePhoneNumber(trimmed);
  if (!VN_PHONE_REGEX.test(normalizedPhone)) {
    return {
      error:
        "Số điện thoại chưa hợp lệ. Vui lòng nhập đủ 10 số di động Việt Nam (bắt đầu bằng 03, 05, 07, 08, 09 hoặc +84).",
      kind: null,
      normalized: normalizedPhone,
    };
  }

  return {
    error: null,
    kind: "phone",
    normalized: normalizedPhone,
  };
}

export function validateContactMessage(raw: string): string | null {
  const message = raw.trim();
  if (!message) {
    return "Vui lòng nhập nội dung cần hỗ trợ.";
  }
  if (message.length < 10) {
    return "Nội dung cần hỗ trợ tối thiểu 10 ký tự để chúng tôi hiểu rõ yêu cầu của bạn.";
  }
  if (message.length > 2000) {
    return "Nội dung không được vượt quá 2000 ký tự.";
  }
  return null;
}
