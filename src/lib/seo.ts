export const SITE_NAME = "LiveBday";
export const PRODUCTION_SITE_URL = "https://livebday.id.vn";

export function getSiteUrl(): string {
  const candidate =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL.trim()}` : "");

  if (candidate) {
    try {
      const normalized = candidate.startsWith("http")
        ? candidate
        : `https://${candidate}`;
      return new URL(normalized).origin;
    } catch {
      // Fallback bên dưới nếu biến môi trường chưa đúng định dạng URL
    }
  }

  return PRODUCTION_SITE_URL;
}

export function buildAbsoluteUrl(path: string): string {
  const base = getSiteUrl();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}
