import crypto from "node:crypto";
import QRCode from "qrcode";

function formatTlv(tag: string, value: string): string {
  const byteLength = Buffer.byteLength(value, "utf8");
  return `${tag}${String(byteLength).padStart(2, "0")}${value}`;
}

/**
 * CRC-16/CCITT-FALSE theo chuẩn EMVCo QR / NAPAS 247.
 */
function computeCrc16(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i += 1) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc & 0x8000) !== 0 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

/**
 * Sinh chuỗi VietQR động (Point of Initiation = 12) kèm số tiền và nội dung chuyển khoản.
 */
export function buildVietQrPayload({
  accountNumber,
  amount,
  bankBin,
  description,
}: {
  accountNumber: string;
  amount: number;
  bankBin: string;
  description: string;
}): string {
  const sanitizedDescription = description
    .replace(/[^A-Za-z0-9 ]/g, "")
    .trim()
    .slice(0, 25);

  const beneficiaryOrg =
    formatTlv("00", bankBin) + formatTlv("01", accountNumber);
  const merchantAccountInfo =
    formatTlv("00", "A000000727") +
    formatTlv("01", beneficiaryOrg) +
    formatTlv("02", "QRIBFTTA");

  const additionalData = sanitizedDescription
    ? formatTlv("62", formatTlv("08", sanitizedDescription))
    : "";

  const unsignedPayload =
    formatTlv("00", "01") +
    formatTlv("01", "12") +
    formatTlv("38", merchantAccountInfo) +
    formatTlv("53", "704") +
    formatTlv("54", String(Math.round(amount))) +
    formatTlv("58", "VN") +
    additionalData +
    "6304";

  return `${unsignedPayload}${computeCrc16(unsignedPayload)}`;
}

export async function generateVietQrDataUrl(params: {
  accountNumber: string;
  amount: number;
  bankBin: string;
  description: string;
}): Promise<string> {
  const payload = buildVietQrPayload(params);
  return QRCode.toDataURL(payload, {
    color: { dark: "#2b1720", light: "#ffffff" },
    errorCorrectionLevel: "M",
    margin: 2,
    width: 320,
  });
}

export function generateOrderCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.randomBytes(8);
  const suffix = Array.from(
    bytes,
    (byte) => alphabet[byte % alphabet.length],
  ).join("");
  return `TM${suffix}`;
}
