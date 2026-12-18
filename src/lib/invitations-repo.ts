import { isCanvasBlock, type InvitationBlock } from "./invitation-config";
import type {
  InvitationConfig,
  InvitationGalleryImage,
} from "./invitation-config";
import {
  countUploadedImagesInConfig,
  getPlanLimits,
  hasParticleLayersInConfig,
} from "./plans";
import { createSupabaseBrowserClient } from "./supabase/client";

export type InvitationStatus = "draft" | "published" | "disabled";

export type SavedInvitation = {
  category_slug: string;
  config: InvitationConfig;
  created_at: string;
  expires_at: string;
  id: string;
  gallery_image_paths: string[];
  image_path: string | null;
  slug: string;
  status: InvitationStatus;
  template_id: string;
  title: string;
  updated_at: string;
  user_id: string;
};

export type RsvpRecord = {
  attending: boolean;
  companions: number;
  created_at: string;
  guest_name: string;
  id: string;
  invitation_id: string;
  note: string | null;
};

const STORAGE_BUCKET = "invitation-images";

function randomSuffix(length = 6): string {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
}

export function generateInvitationSlug(title: string): string {
  const normalized = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 36);

  const prefix = normalized || "thiep-moi";
  return `${prefix}-${randomSuffix(6)}`;
}

async function uploadImageDataUrl(
  dataUrl: string,
  userId: string,
): Promise<InvitationGalleryImage> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) throw new Error("Chưa cấu hình Supabase.");

  const response = await fetch(dataUrl);
  if (!response.ok) throw new Error("Không thể đọc ảnh để tải lên.");

  const blob = await response.blob();
  const extensions: Record<string, string> = {
    "image/webp": "webp",
    "image/png": "png",
    "image/jpeg": "jpg",
  };
  const extension = extensions[blob.type];
  if (!extension) throw new Error("Ảnh phải có định dạng JPG, PNG hoặc WebP.");

  const storagePath = userId + "/" + crypto.randomUUID() + "." + extension;
  const bucket = supabase.storage.from(STORAGE_BUCKET);
  const { error } = await bucket.upload(storagePath, blob, {
    contentType: blob.type,
    upsert: false,
  });
  if (error) throw new Error("Không thể tải ảnh lên Storage: " + error.message);

  return { src: bucket.getPublicUrl(storagePath).data.publicUrl, storagePath };
}

async function removeStoredImages(paths: string[]) {
  if (paths.length === 0) return;
  const supabase = createSupabaseBrowserClient();
  try {
    const result = await supabase?.storage.from(STORAGE_BUCKET).remove([...new Set(paths)]);
    if (result?.error) console.warn("Không thể dọn ảnh thiệp khỏi Storage.", result.error);
  } catch (error) {
    console.warn("Không thể dọn ảnh thiệp khỏi Storage.", error);
  }
}

export async function saveInvitation({
  config,
  existingId,
  expectedUpdatedAt,
  status = "published",
}: {
  config: InvitationConfig;
  existingId?: string;
  expectedUpdatedAt?: string;
  status?: InvitationStatus;
}): Promise<SavedInvitation> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) throw new Error("Chưa cấu hình kết nối Supabase (.env.local).");

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) throw new Error("Bạn cần đăng nhập để lưu thiệp.");
  const userId = user.id;

  // Dọn các thiệp hết hạn trước khi kiểm tra hạn mức gói
  if (typeof window !== "undefined") {
    try {
      await fetch("/api/invitations/cleanup", { method: "POST" });
    } catch {
      // Bỏ qua lỗi mạng khi dọn thiệp hết hạn
    }
  }

  const { data: profileData } = await supabase
    .from("profiles")
    .select("plan_tier")
    .eq("id", userId)
    .maybeSingle();
  const planLimits = getPlanLimits(
    (profileData as { plan_tier?: string } | null)?.plan_tier,
  );

  if (!existingId && !planLimits.canUseCustomTemplate && config.templateId === "tu-tao") {
    throw new Error("Chỉ gói Basic và Pro mới được tự tạo thiệp từ đầu.");
  }

  if (!planLimits.canUseEffects && hasParticleLayersInConfig(config)) {
    throw new Error(
      "Gói Free không hỗ trợ lưu hoặc xuất bản thiệp có hiệu ứng hạt. Vui lòng nâng cấp gói Basic / Pro hoặc gỡ hiệu ứng hạt.",
    );
  }

  const uploadedImageCount = countUploadedImagesInConfig(config);
  if (uploadedImageCount > planLimits.maxImagesPerInvitation) {
    throw new Error(
      `Gói ${planLimits.name} cho phép tối đa ${planLimits.maxImagesPerInvitation} ảnh tải lên trên mỗi thiệp (hiện có ${uploadedImageCount} ảnh).`,
    );
  }

  if (!existingId) {
    const { count } = await supabase
      .from("invitations")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .gt("expires_at", new Date().toISOString());

    if ((count ?? 0) >= planLimits.maxInvitations) {
      throw new Error(
        `Gói ${planLimits.name} chỉ được tạo tối đa ${planLimits.maxInvitations} thiệp. Hãy xóa bớt thiệp cũ hoặc nâng cấp gói.`,
      );
    }
  }

  let previous: Pick<SavedInvitation, "image_path" | "gallery_image_paths" | "updated_at"> | null = null;
  if (existingId) {
    const { data, error } = await supabase.from("invitations")
      .select("image_path,gallery_image_paths,updated_at")
      .eq("id", existingId)
      .eq("user_id", userId)
      .maybeSingle();
    if (error || !data) throw new Error(error?.message || "Không tìm thấy thiệp để cập nhật.");
    if (expectedUpdatedAt && data.updated_at !== expectedUpdatedAt) {
      throw new Error("Thiệp đã thay đổi ở nơi khác. Hãy tải lại trước khi lưu.");
    }
    previous = data;
  }

  const uploadedPaths: string[] = [];
  const persistedPaths = new Set<string>();
  const uploadedBySource = new Map<string, InvitationGalleryImage>();

  async function prepareImage(image: InvitationGalleryImage) {
    let prepared = image;
    if (image.src.startsWith("data:image/")) {
      const existing = uploadedBySource.get(image.src);
      prepared = existing ?? await uploadImageDataUrl(image.src, userId);
      if (!existing && prepared.storagePath) uploadedPaths.push(prepared.storagePath);
      uploadedBySource.set(image.src, prepared);
    }
    if (prepared.storagePath) persistedPaths.add(prepared.storagePath);
    return prepared;
  }

  let cleanConfig: InvitationConfig;
  let imagePath: string | null;
  try {
    const cover = await prepareImage({
      src: config.content.imageDataUrl,
      storagePath: config.content.imageDataUrl ? previous?.image_path ?? undefined : undefined,
    });
    imagePath = cover.storagePath ?? null;
    const gallery: InvitationGalleryImage[] = [];
    for (const image of config.content.galleryImages ?? []) gallery.push(await prepareImage(image));

    let layered = config.layered;
    if (layered?.version === 1) {
      const blocks: InvitationBlock[] = [];
      for (const block of layered.blocks) {
        if (!isCanvasBlock(block)) {
          blocks.push(block);
          continue;
        }
        const layers: typeof block.layers = [];
        for (const layer of block.layers) {
          layers.push(layer.kind === "image" ? { ...layer, image: await prepareImage(layer.image) } : layer);
        }
        const backgroundImage = block.backgroundImage?.src
          ? await prepareImage(block.backgroundImage)
          : undefined;
        blocks.push({ ...block, backgroundImage, layers });
      }
      layered = { ...layered, blocks };
    }
    cleanConfig = {
      ...config,
      layered,
      content: { ...config.content, galleryImages: gallery, imageDataUrl: cover.src },
    };
  } catch (error) {
    await removeStoredImages(uploadedPaths);
    throw error;
  }

  const title = cleanConfig.content.name.trim() || cleanConfig.content.headline.trim() || "Thiệp mời sinh nhật";
  const values = {
    category_slug: cleanConfig.categorySlug,
    config: cleanConfig,
    gallery_image_paths: [...persistedPaths].filter((path) => path !== imagePath),
    image_path: imagePath,
    status,
    template_id: cleanConfig.templateId,
    title,
  };
  const result = existingId && previous
    ? await supabase.from("invitations").update(values)
        .eq("id", existingId)
        .eq("user_id", userId)
        .eq("updated_at", previous.updated_at)
        .select("*").maybeSingle()
    : await supabase.from("invitations").insert({
        ...values, slug: generateInvitationSlug(title), user_id: userId,
      }).select("*").single();

  if (result.error || !result.data) {
    // A transport failure can arrive after the database commits. Keep uploaded
    // images in that case so a saved invitation never points to deleted files.
    if (!result.error || result.status === 400 || result.status === 409 || result.status === 403) {
      await removeStoredImages(uploadedPaths);
    }
    const rawMsg = result.error?.message || "";
    if (rawMsg.includes("CUSTOM_TEMPLATE_FORBIDDEN")) {
      throw new Error("Chỉ gói Basic và Pro mới được tự tạo thiệp từ đầu.");
    }
    if (rawMsg.includes("INVITATION_LIMIT_REACHED")) {
      throw new Error(
        `Gói ${planLimits.name} đã đạt giới hạn tối đa ${planLimits.maxInvitations} thiệp. Hãy xóa bớt thiệp cũ hoặc nâng cấp gói.`,
      );
    }
    throw new Error(rawMsg || "Thiệp đã thay đổi ở nơi khác. Hãy tải lại trước khi lưu.");
  }

  const oldPaths = [...(previous?.gallery_image_paths ?? []), previous?.image_path]
    .filter((path): path is string => Boolean(path) && !persistedPaths.has(path ?? ""));
  await removeStoredImages(oldPaths);
  return result.data as SavedInvitation;
}

export async function fetchMyInvitations(): Promise<SavedInvitation[]> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    return [];
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return [];
  }

  if (typeof window !== "undefined") {
    try {
      await fetch("/api/invitations/cleanup", { method: "POST" });
    } catch {
      // Bỏ qua lỗi mạng khi dọn thiệp hết hạn
    }
  }

  const { data, error } = await supabase
    .from("invitations")
    .select("*")
    .eq("user_id", user.id)
    .gt("expires_at", new Date().toISOString())
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as SavedInvitation[];
}

export async function fetchInvitationForEdit(
  id: string,
): Promise<SavedInvitation | null> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    return null;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return null;
  }

  const { data, error } = await supabase
    .from("invitations")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return (data as SavedInvitation | null) ?? null;
}

export async function updateInvitationStatus(
  id: string,
  status: InvitationStatus,
): Promise<SavedInvitation> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    throw new Error("Chưa cấu hình Supabase.");
  }

  const { data, error } = await supabase
    .from("invitations")
    .update({ status })
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Không thể cập nhật trạng thái link.");
  }

  return data as SavedInvitation;
}

export async function deleteInvitation(
  id: string,
): Promise<void> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    throw new Error("Chưa cấu hình Supabase.");
  }

  const { data, error } = await supabase.from("invitations").delete()
    .eq("id", id).select("image_path,gallery_image_paths").maybeSingle();
  if (error || !data) throw new Error(error?.message || "Không tìm thấy thiệp để xóa.");
  const paths: string[] = data.gallery_image_paths ?? [];
  await removeStoredImages(data.image_path ? [...paths, data.image_path] : paths);
}

export async function fetchInvitationRsvps(
  invitationId: string,
): Promise<RsvpRecord[]> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    return [];
  }

  const { data, error } = await supabase
    .from("rsvps")
    .select("*")
    .eq("invitation_id", invitationId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as RsvpRecord[];
}

export async function deleteRsvpRecord(rsvpId: string): Promise<void> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    throw new Error("Chưa cấu hình Supabase.");
  }

  const { error } = await supabase.from("rsvps").delete().eq("id", rsvpId);
  if (error) {
    throw new Error(error.message);
  }
}

export async function submitPublicRsvp({
  attending,
  companions,
  guestName,
  invitationId,
  note,
}: {
  attending: boolean;
  companions: number;
  guestName: string;
  invitationId: string;
  note?: string;
}): Promise<void> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    throw new Error("Chưa cấu hình kết nối Supabase.");
  }

  const trimmedName = guestName.trim();
  if (!trimmedName) {
    throw new Error("Vui lòng nhập tên của bạn.");
  }

  const safeCompanions = attending
    ? Math.max(0, Math.min(20, Math.floor(companions)))
    : 0;
  const trimmedNote = note?.trim() ? note.trim().slice(0, 300) : null;

  // Không dùng .select() sau .insert() vì khách (anon) chỉ được cấp quyền INSERT trên bảng rsvps.
  const { error } = await supabase.from("rsvps").insert({
    attending,
    companions: safeCompanions,
    guest_name: trimmedName.slice(0, 120),
    invitation_id: invitationId,
    note: trimmedNote,
  });

  if (error) {
    const rawMsg = error.message || "";
    if (rawMsg.includes("RSVP_LIMIT_REACHED")) {
      throw new Error(
        "Thiệp mời này đã đạt giới hạn lượt phản hồi tối đa theo gói hiện tại.",
      );
    }
    if (rawMsg.includes("INVITATION_CLOSED_OR_EXPIRED")) {
      throw new Error(
        "Thiệp mời đã hết hạn lưu trữ hoặc đang tạm đóng, không thể gửi phản hồi.",
      );
    }
    throw new Error(
      "Không thể gửi phản hồi lúc này. Có thể thiệp mời đã tạm đóng, hết hạn hoặc tắt mục phản hồi.",
    );
  }
}

