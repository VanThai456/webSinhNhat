import type {
  InvitationConfig,
  InvitationGalleryImage,
} from "./invitation-config";
import { createSupabaseBrowserClient } from "./supabase/client";

export type InvitationStatus = "draft" | "published" | "disabled";

export type SavedInvitation = {
  category_slug: string;
  config: InvitationConfig;
  created_at: string;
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

async function syncInvitationImage({
  imageDataUrl,
  previousImagePath,
  userId,
}: {
  imageDataUrl: string;
  previousImagePath: string | null;
  userId: string;
}): Promise<{ imagePath: string | null; imageUrl: string }> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    throw new Error("Chưa cấu hình Supabase.");
  }

  if (!imageDataUrl) {
    if (previousImagePath) {
      await supabase.storage.from(STORAGE_BUCKET).remove([previousImagePath]);
    }
    return { imagePath: null, imageUrl: "" };
  }

  if (!imageDataUrl.startsWith("data:image/")) {
    return { imagePath: previousImagePath, imageUrl: imageDataUrl };
  }

  const response = await fetch(imageDataUrl);
  const blob = await response.blob();
  const ext = blob.type.includes("webp")
    ? "webp"
    : blob.type.includes("png")
      ? "png"
      : "jpg";
  const newPath = `${userId}/${crypto.randomUUID()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(newPath, blob, {
      contentType: blob.type || "image/webp",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Không thể tải ảnh lên Storage: ${uploadError.message}`);
  }

  if (previousImagePath && previousImagePath !== newPath) {
    await supabase.storage.from(STORAGE_BUCKET).remove([previousImagePath]);
  }

  const { data: publicUrlData } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(newPath);

  return {
    imagePath: newPath,
    imageUrl: publicUrlData.publicUrl,
  };
}

async function uploadImageDataUrl(
  dataUrl: string,
  userId: string,
): Promise<InvitationGalleryImage> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    throw new Error("Chưa cấu hình Supabase.");
  }

  const response = await fetch(dataUrl);
  if (!response.ok) {
    throw new Error("Không thể đọc ảnh đã tối ưu để tải lên.");
  }

  const blob = await response.blob();
  const ext = blob.type.includes("webp")
    ? "webp"
    : blob.type.includes("png")
      ? "png"
      : "jpg";
  const storagePath = `${userId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(storagePath, blob, {
      contentType: blob.type || "image/webp",
      upsert: false,
    });

  if (error) {
    throw new Error(`Không thể tải ảnh album lên Storage: ${error.message}`);
  }

  const { data } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(storagePath);

  return { src: data.publicUrl, storagePath };
}

async function removeStoredImages(paths: string[]) {
  if (paths.length === 0) {
    return;
  }

  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    throw new Error("Chưa cấu hình Supabase.");
  }

  const { error } = await supabase.storage.from(STORAGE_BUCKET).remove(paths);
  if (error) {
    throw new Error(`Không thể xóa ảnh cũ khỏi Storage: ${error.message}`);
  }
}

async function syncInvitationGallery({
  galleryImages,
  previousPaths,
  userId,
}: {
  galleryImages: InvitationGalleryImage[];
  previousPaths: string[];
  userId: string;
}): Promise<{ images: InvitationGalleryImage[]; paths: string[] }> {
  const images: InvitationGalleryImage[] = [];
  const uploadedPaths: string[] = [];

  try {
    for (const image of galleryImages) {
      if (image.src.startsWith("data:image/")) {
        const uploaded = await uploadImageDataUrl(image.src, userId);
        images.push(uploaded);
        if (uploaded.storagePath) {
          uploadedPaths.push(uploaded.storagePath);
        }
      } else {
        images.push(image);
      }
    }

    const paths = images.flatMap((image) =>
      image.storagePath ? [image.storagePath] : [],
    );
    const retainedPaths = new Set(paths);
    await removeStoredImages(
      previousPaths.filter((path) => !retainedPaths.has(path)),
    );

    return { images, paths };
  } catch (error) {
    await removeStoredImages(uploadedPaths);
    throw error;
  }
}

export async function saveInvitation({
  config,
  existingId,
  existingGalleryPaths = [],
  existingImagePath = null,
  status = "published",
}: {
  config: InvitationConfig;
  existingId?: string;
  existingGalleryPaths?: string[];
  existingImagePath?: string | null;
  status?: InvitationStatus;
}): Promise<SavedInvitation> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    throw new Error("Chưa cấu hình kết nối Supabase (.env.local).");
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Bạn cần đăng nhập để lưu thiệp.");
  }

  const { imagePath, imageUrl } = await syncInvitationImage({
    imageDataUrl: config.content.imageDataUrl,
    previousImagePath: existingImagePath,
    userId: user.id,
  });
  const gallery = await syncInvitationGallery({
    galleryImages: config.content.galleryImages ?? [],
    previousPaths: existingGalleryPaths,
    userId: user.id,
  });

  const cleanConfig: InvitationConfig = {
    ...config,
    content: {
      ...config.content,
      galleryImages: gallery.images,
      imageDataUrl: imageUrl,
    },
  };

  const displayTitle =
    cleanConfig.content.name.trim() ||
    cleanConfig.content.headline.trim() ||
    "Thiệp mời sinh nhật";

  if (existingId) {
    const { data, error } = await supabase
      .from("invitations")
      .update({
        category_slug: cleanConfig.categorySlug,
        config: cleanConfig,
        gallery_image_paths: gallery.paths,
        image_path: imagePath,
        status,
        template_id: cleanConfig.templateId,
        title: displayTitle,
      })
      .eq("id", existingId)
      .eq("user_id", user.id)
      .select("*")
      .single();

    if (error || !data) {
      throw new Error(error?.message || "Không thể cập nhật thiệp.");
    }

    return data as SavedInvitation;
  }

  const slug = generateInvitationSlug(displayTitle);
  const { data, error } = await supabase
    .from("invitations")
    .insert({
      category_slug: cleanConfig.categorySlug,
      config: cleanConfig,
      gallery_image_paths: gallery.paths,
      image_path: imagePath,
      slug,
      status,
      template_id: cleanConfig.templateId,
      title: displayTitle,
      user_id: user.id,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Không thể lưu thiệp mới.");
  }

  return data as SavedInvitation;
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

  const { data, error } = await supabase
    .from("invitations")
    .select("*")
    .eq("user_id", user.id)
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
  imagePath: string | null,
  galleryImagePaths: string[] = [],
): Promise<void> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    throw new Error("Chưa cấu hình Supabase.");
  }

  if (imagePath) {
    const { error: imageError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .remove([imagePath]);
    if (imageError) {
      throw new Error(`Không thể xóa ảnh thiệp: ${imageError.message}`);
    }
  }

  if (galleryImagePaths.length > 0) {
    const { error: galleryError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .remove(galleryImagePaths);
    if (galleryError) {
      throw new Error(`Không thể xóa ảnh album: ${galleryError.message}`);
    }
  }

  const { error } = await supabase.from("invitations").delete().eq("id", id);
  if (error) {
    throw new Error(error.message);
  }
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
    throw new Error(
      "Không thể gửi xác nhận lúc này. Có thể thiệp mời đã tạm đóng hoặc tắt RSVP.",
    );
  }
}

