import { createSupabaseAdminClient } from "./supabase/admin";

const STORAGE_BUCKET = "invitation-images";

type ExpiredInvitationRow = {
  gallery_image_paths: string[] | null;
  id: string;
  image_path: string | null;
};

/**
 * Tìm và xóa hẳn các thiệp đã hết hạn khỏi cơ sở dữ liệu cùng toàn bộ ảnh trên Storage.
 * Bảng rsvps sẽ tự động xóa theo ràng buộc ON DELETE CASCADE.
 */
export async function purgeExpiredInvitations(userId?: string): Promise<number> {
  const admin = createSupabaseAdminClient();
  if (!admin) {
    return 0;
  }

  const nowIso = new Date().toISOString();
  let query = admin
    .from("invitations")
    .select("id, image_path, gallery_image_paths")
    .lte("expires_at", nowIso)
    .limit(100);

  if (userId) {
    query = query.eq("user_id", userId);
  }

  const { data: expiredRows, error: selectError } = await query;
  if (selectError || !expiredRows || expiredRows.length === 0) {
    return 0;
  }

  const rows = expiredRows as ExpiredInvitationRow[];
  const ids = rows.map((row) => row.id);
  const storagePaths = Array.from(
    new Set(
      rows
        .flatMap((row) => [
          row.image_path,
          ...(row.gallery_image_paths ?? []),
        ])
        .filter((path): path is string => Boolean(path)),
    ),
  );

  if (storagePaths.length > 0) {
    await admin.storage.from(STORAGE_BUCKET).remove(storagePaths);
  }

  const { error: deleteError } = await admin
    .from("invitations")
    .delete()
    .in("id", ids);

  if (deleteError) {
    console.warn("[Cleanup] Không thể xóa thiệp hết hạn:", deleteError.message);
    return 0;
  }

  return ids.length;
}
