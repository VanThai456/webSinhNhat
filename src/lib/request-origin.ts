const SAFE_HOST_PATTERN = /^[a-zA-Z0-9.-]+(?::\d{1,5})?$/;

/**
 * Xác định đúng origin công khai từ reverse proxy (x-forwarded-host/proto) hoặc header Host,
 * tránh bị rơi về `http://localhost:3000` khi chạy sau proxy hoặc truy cập từ thiết bị khác.
 */
export function resolveRequestOrigin(request: Request): string {
  const url = new URL(request.url);
  const forwardedHost = request.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim();
  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim();

  if (forwardedHost && SAFE_HOST_PATTERN.test(forwardedHost)) {
    const isLocalHost =
      forwardedHost.startsWith("localhost") ||
      forwardedHost.startsWith("127.0.0.1") ||
      /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(forwardedHost);
    const proto =
      forwardedProto === "http" || forwardedProto === "https"
        ? forwardedProto
        : isLocalHost
          ? "http"
          : "https";
    return `${proto}://${forwardedHost}`;
  }

  const hostHeader = request.headers.get("host")?.split(",")[0]?.trim();
  if (
    hostHeader &&
    SAFE_HOST_PATTERN.test(hostHeader) &&
    !hostHeader.startsWith("0.0.0.0")
  ) {
    const proto = url.protocol === "https:" ? "https" : "http";
    return `${proto}://${hostHeader}`;
  }

  return url.origin;
}
