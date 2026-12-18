import { isCanvasBlock, type InvitationConfig } from "./invitation-config";

export type PlanTier = "free" | "basic" | "pro";

export type PlanLimits = {
  badge: string;
  canEditWidgets: boolean;
  canUploadCustomMusic: boolean;
  canUseCustomTemplate: boolean;
  canUseEffects: boolean;
  id: PlanTier;
  maxImagesPerInvitation: number;
  maxInvitations: number;
  maxRsvpsPerInvitation: number | null;
  name: string;
  originalPriceAmount: number;
  originalPriceFormatted: string;
  priceAmount: number;
  priceFormatted: string;
  retentionDays: number;
  retentionLabel: string;
  showBrandingWatermark: boolean;
};

export const PLAN_CONFIGS: Record<PlanTier, PlanLimits> = {
  free: {
    badge: "Dùng thử",
    canEditWidgets: false,
    canUploadCustomMusic: false,
    canUseCustomTemplate: false,
    canUseEffects: false,
    id: "free",
    maxImagesPerInvitation: 3,
    maxInvitations: 1,
    maxRsvpsPerInvitation: 10,
    name: "Free",
    originalPriceAmount: 0,
    originalPriceFormatted: "0 ₫",
    priceAmount: 0,
    priceFormatted: "Miễn phí",
    retentionDays: 7,
    retentionLabel: "1 tuần",
    showBrandingWatermark: true,
  },
  basic: {
    badge: "Tiết kiệm",
    canEditWidgets: true,
    canUploadCustomMusic: false,
    canUseCustomTemplate: true,
    canUseEffects: true,
    id: "basic",
    maxImagesPerInvitation: 10,
    maxInvitations: 2,
    maxRsvpsPerInvitation: 100,
    name: "Basic",
    originalPriceAmount: 89000,
    originalPriceFormatted: "89.000 ₫",
    priceAmount: 49000,
    priceFormatted: "49.000 ₫",
    retentionDays: 60,
    retentionLabel: "2 tháng",
    showBrandingWatermark: true,
  },
  pro: {
    badge: "Đề xuất",
    canEditWidgets: true,
    canUploadCustomMusic: true,
    canUseCustomTemplate: true,
    canUseEffects: true,
    id: "pro",
    maxImagesPerInvitation: 30,
    maxInvitations: 6,
    maxRsvpsPerInvitation: null,
    name: "Pro",
    originalPriceAmount: 199000,
    originalPriceFormatted: "199.000 ₫",
    priceAmount: 99000,
    priceFormatted: "99.000 ₫",
    retentionDays: 365,
    retentionLabel: "1 năm",
    showBrandingWatermark: false,
  },
};

export function normalizePlanTier(raw?: string | null): PlanTier {
  if (raw === "pro") return "pro";
  if (raw === "basic" || raw === "advanced") return "basic";
  return "free";
}

export function getPlanLimits(rawTier?: string | null): PlanLimits {
  return PLAN_CONFIGS[normalizePlanTier(rawTier)];
}

export function isPaidPlanTier(rawTier?: string | null): rawTier is "basic" | "pro" {
  return rawTier === "basic" || rawTier === "pro";
}

export function isWidgetLayerKind(kind: string): boolean {
  return (
    kind === "calendar" ||
    kind === "countdown" ||
    kind === "details" ||
    kind === "rsvp" ||
    kind === "map"
  );
}

/**
 * Đếm số ảnh tùy chỉnh đã tải lên/nhúng trên thiệp (từ thiết bị hoặc Supabase Storage),
 * không tính ảnh mẫu tĩnh có sẵn trong gói template.
 */
export function countUploadedImagesInConfig(config: InvitationConfig): number {
  const uniqueSources = new Set<string>();

  const trackIfUploaded = (src?: string, storagePath?: string) => {
    if (storagePath) {
      uniqueSources.add(`storage:${storagePath}`);
      return;
    }
    if (!src) return;
    if (
      src.startsWith("data:image/") ||
      src.includes("/storage/v1/object/public/invitation-images/")
    ) {
      uniqueSources.add(src);
    }
  };

  trackIfUploaded(config.content.imageDataUrl);
  for (const img of config.content.galleryImages ?? []) {
    trackIfUploaded(img.src, img.storagePath);
  }

  if (config.layered?.version === 1) {
    for (const block of config.layered.blocks) {
      if (!isCanvasBlock(block)) continue;
      if (block.backgroundImage?.src || block.backgroundImage?.storagePath) {
        trackIfUploaded(
          block.backgroundImage.src,
          block.backgroundImage.storagePath,
        );
      }
      for (const layer of block.layers) {
        if (layer.kind === "image") {
          trackIfUploaded(layer.image.src, layer.image.storagePath);
        }
      }
    }
  }

  return uniqueSources.size;
}

/**
 * Kiểm tra thiệp hiện có đang chứa lớp hiệu ứng hạt (`kind === "particles"`) hay không.
 */
export function hasParticleLayersInConfig(config: InvitationConfig): boolean {
  if (config.layered?.version !== 1) {
    return false;
  }

  return config.layered.blocks.some(
    (block) =>
      isCanvasBlock(block) &&
      block.layers.some((layer) => layer.kind === "particles"),
  );
}

/**
 * Gỡ toàn bộ lớp hiệu ứng hạt (`kind === "particles"`) khỏi các khối canvas của thiệp.
 */
export function stripParticleLayersFromConfig(
  config: InvitationConfig,
): InvitationConfig {
  if (config.layered?.version !== 1) {
    return config;
  }

  return {
    ...config,
    layered: {
      ...config.layered,
      blocks: config.layered.blocks.map((block) =>
        isCanvasBlock(block)
          ? {
              ...block,
              layers: block.layers.filter((layer) => layer.kind !== "particles"),
            }
          : block,
      ),
    },
  };
}

export function isInvitationExpired(expiresAtIso?: string | null): boolean {
  if (!expiresAtIso) return false;
  const ms = new Date(expiresAtIso).getTime();
  return Number.isFinite(ms) && ms <= Date.now();
}

export type RemainingTimeInfo = {
  expired: boolean;
  expiresAtText: string;
  isExpiringSoon: boolean;
  label: string;
};

export function formatRemainingTime(
  expiresAtIso?: string | null,
  nowMs: number = Date.now(),
): RemainingTimeInfo {
  if (!expiresAtIso) {
    return {
      expired: false,
      expiresAtText: "",
      isExpiringSoon: false,
      label: "Đang cập nhật hạn",
    };
  }

  const expiresMs = new Date(expiresAtIso).getTime();
  if (!Number.isFinite(expiresMs)) {
    return {
      expired: false,
      expiresAtText: "",
      isExpiringSoon: false,
      label: "Đang cập nhật hạn",
    };
  }

  const expiresAtText = new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(expiresMs));

  const diffMs = expiresMs - nowMs;
  if (diffMs <= 0) {
    return {
      expired: true,
      expiresAtText,
      isExpiringSoon: true,
      label: "Đã hết hạn",
    };
  }

  const totalMinutes = Math.floor(diffMs / 60_000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  let label = "";
  if (days >= 1) {
    label = hours > 0 ? `Còn ${days} ngày ${hours} giờ` : `Còn ${days} ngày`;
  } else if (hours >= 1) {
    label = minutes > 0 ? `Còn ${hours} giờ ${minutes} phút` : `Còn ${hours} giờ`;
  } else {
    label = `Còn ${Math.max(1, minutes)} phút`;
  }

  return {
    expired: false,
    expiresAtText,
    isExpiringSoon: diffMs <= 48 * 60 * 60 * 1000,
    label,
  };
}
