"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore, type ChangeEvent } from "react";
import { compressImageFile } from "@/lib/image-compression";
import { categories, type CategorySlug } from "@/lib/invitation-catalog";
import {
  effectOptions,
  fontOptions,
  frameOptions,
  layoutOptions,
  paletteOptions,
  type InvitationConfig,
  type InvitationDetails,
  type InvitationGalleryImage,
  type InvitationSections,
  type InvitationTheme,
} from "@/lib/invitation-config";
import {
  fetchInvitationForEdit,
  saveInvitation,
  type InvitationStatus,
} from "@/lib/invitations-repo";
import { useAuth } from "@/components/auth-provider";
import { EditorTabButton, SectionToggle, TextField } from "./editor-controls";
import { InvitationPreview } from "./invitation-preview";

type EditorTab = "content" | "theme" | "sections";
type MobileView = "edit" | "preview";

const DRAFT_PREFIX = "thiepmoi.draft.";
const DRAFT_EVENT = "thiepmoi:draft-change";
const MAX_GALLERY_IMAGES = 6;

function subscribeDraft(callback: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener(DRAFT_EVENT, callback);
  return () => window.removeEventListener(DRAFT_EVENT, callback);
}

function readDraftRaw(storageKey: string): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

export function InvitationBuilder({
  backHref,
  backLabel,
  defaultConfig,
  editId,
  templateLabel,
}: {
  backHref: string;
  backLabel: string;
  defaultConfig: InvitationConfig;
  editId?: string;
  templateLabel: string;
}) {
  const { isConfigured, isLoading: isAuthLoading, user } = useAuth();
  const storageKey = `${DRAFT_PREFIX}${editId ?? defaultConfig.templateId}`;

  const [config, setConfig] = useState<InvitationConfig>(defaultConfig);
  const [activeTab, setActiveTab] = useState<EditorTab>("content");
  const [mobileView, setMobileView] = useState<MobileView>("edit");
  const [draftDismissed, setDraftDismissed] = useState(Boolean(editId));
  const [imageStatus, setImageStatus] = useState("");
  const [imageError, setImageError] = useState("");
  const [isCompressing, setIsCompressing] = useState(false);

  const [savedRecord, setSavedRecord] = useState<{
    galleryImagePaths: string[];
    id: string;
    imagePath: string | null;
    slug: string;
    status: InvitationStatus;
  } | null>(null);
  const [isLoadingEdit, setIsLoadingEdit] = useState(Boolean(editId));
  const [editLoadError, setEditLoadError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveState, setSaveState] = useState<
    "" | "need-auth" | "need-supabase" | "saved"
  >("");
  const [copiedSlug, setCopiedSlug] = useState(false);

  useEffect(() => {
    if (!editId || isAuthLoading) {
      return;
    }

    if (!isConfigured || !user) {
      return;
    }

    let active = true;

    fetchInvitationForEdit(editId)
      .then((record) => {
        if (!active) {
          return;
        }
        if (!record) {
          setEditLoadError(
            "Không tìm thấy thiệp này hoặc bạn không có quyền chỉnh sửa.",
          );
        } else {
          setConfig({
            ...record.config,
            content: {
              ...defaultConfig.content,
              ...record.config.content,
              galleryImages: record.config.content.galleryImages ?? [],
            },
          });
          setSavedRecord({
            galleryImagePaths: record.gallery_image_paths ?? [],
            id: record.id,
            imagePath: record.image_path,
            slug: record.slug,
            status: record.status,
          });
          setDraftDismissed(true);
        }
        setIsLoadingEdit(false);
      })
      .catch((error) => {
        if (!active) {
          return;
        }
        setEditLoadError(
          error instanceof Error ? error.message : "Không thể tải thiệp.",
        );
        setIsLoadingEdit(false);
      });

    return () => {
      active = false;
    };
  }, [defaultConfig.content, editId, isAuthLoading, isConfigured, user]);

  const savedDraftRaw = useSyncExternalStore(
    subscribeDraft,
    () => (editId ? null : readDraftRaw(storageKey)),
    () => null,
  );

  const hasRestorableDraft =
    !editId &&
    !draftDismissed &&
    savedDraftRaw !== null &&
    savedDraftRaw !== JSON.stringify(config);

  function persistDraft(nextConfig: InvitationConfig) {
    if (typeof window === "undefined") {
      return;
    }

    try {
      window.localStorage.setItem(storageKey, JSON.stringify(nextConfig));
      window.dispatchEvent(new Event(DRAFT_EVENT));
    } catch {
      // Ignore storage quota errors (for example, large embedded image).
    }
  }

  function applyConfig(updater: (prev: InvitationConfig) => InvitationConfig) {
    setSaveState("");
    setSaveError("");
    setCopiedSlug(false);
    setConfig((prev) => {
      const next = updater(prev);
      persistDraft(next);
      return next;
    });
  }

  function updateContent(field: keyof InvitationDetails, value: string) {
    applyConfig((prev) => ({
      ...prev,
      content: { ...prev.content, [field]: value },
    }));
  }

  function updateTheme<K extends keyof InvitationTheme>(
    field: K,
    value: InvitationTheme[K],
  ) {
    applyConfig((prev) => ({
      ...prev,
      theme: { ...prev.theme, [field]: value },
    }));
  }

  function toggleSection(field: keyof InvitationSections) {
    applyConfig((prev) => ({
      ...prev,
      sections: { ...prev.sections, [field]: !prev.sections[field] },
    }));
  }

  function handleRestoreDraft() {
    if (!savedDraftRaw) {
      return;
    }
    try {
      const parsed = JSON.parse(savedDraftRaw) as Partial<InvitationConfig>;
      if (parsed && parsed.content && parsed.theme && parsed.sections) {
        setConfig({
          ...defaultConfig,
          ...parsed,
          content: {
            ...defaultConfig.content,
            ...parsed.content,
            galleryImages: parsed.content.galleryImages ?? [],
          },
          sections: { ...defaultConfig.sections, ...parsed.sections },
          theme: { ...defaultConfig.theme, ...parsed.theme },
        });
        setDraftDismissed(true);
        setSaveState("");
      }
    } catch {
      setDraftDismissed(true);
    }
  }

  function handleResetDefault() {
    setConfig(defaultConfig);
    setDraftDismissed(true);
    setImageStatus("");
    setImageError("");
    setSaveState("");
    setSaveError("");
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(storageKey);
        window.dispatchEvent(new Event(DRAFT_EVENT));
      } catch {
        // Ignore storage error.
      }
    }
  }

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }
    setImageError("");
    setImageStatus("");
    setIsCompressing(true);

    try {
      const result = await compressImageFile(file);
      applyConfig((prev) => ({
        ...prev,
        content: { ...prev.content, imageDataUrl: result.dataUrl },
        sections: { ...prev.sections, showImage: true },
      }));
      setImageStatus(
        `Đã tối ưu ảnh (${result.sizeKb} KB) để hiển thị mượt trên di động.`,
      );
    } catch (error) {
      setImageError(
        error instanceof Error ? error.message : "Không thể xử lý ảnh này.",
      );
    } finally {
      setIsCompressing(false);
    }
  }

  async function handleGalleryUpload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) {
      return;
    }

    const availableSlots =
      MAX_GALLERY_IMAGES - (config.content.galleryImages?.length ?? 0);
    if (files.length > availableSlots) {
      setImageError(
        `Album Nắng hồng có thể chứa tối đa ${MAX_GALLERY_IMAGES} ảnh. Bạn còn ${availableSlots} vị trí.`,
      );
      return;
    }

    setImageError("");
    setImageStatus("");
    setIsCompressing(true);

    try {
      const newImages: InvitationGalleryImage[] = [];
      for (const file of files) {
        const result = await compressImageFile(file);
        newImages.push({ src: result.dataUrl });
      }

      applyConfig((prev) => ({
        ...prev,
        content: {
          ...prev.content,
          galleryImages: [...(prev.content.galleryImages ?? []), ...newImages],
        },
        sections: { ...prev.sections, showImage: true },
      }));
      setImageStatus(
        `Đã thêm ${newImages.length} ảnh vào album và tối ưu để xem trên điện thoại.`,
      );
    } catch (error) {
      setImageError(
        error instanceof Error ? error.message : "Không thể xử lý ảnh album.",
      );
    } finally {
      setIsCompressing(false);
    }
  }

  function handleRemoveGalleryImage(index: number) {
    applyConfig((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        galleryImages: (prev.content.galleryImages ?? []).filter(
          (_, imageIndex) => imageIndex !== index,
        ),
      },
    }));
    setImageStatus("");
    setImageError("");
  }

  function handleRemoveImage() {
    setImageStatus("");
    setImageError("");
    updateContent("imageDataUrl", "");
  }

  async function handleSaveToAccount(targetStatus: InvitationStatus) {
    persistDraft(config);
    setSaveError("");
    setCopiedSlug(false);

    if (!isConfigured) {
      setSaveState("need-supabase");
      return;
    }

    if (!user) {
      setSaveState("need-auth");
      return;
    }

    setIsSaving(true);
    try {
      const saved = await saveInvitation({
        config,
        existingGalleryPaths: savedRecord?.galleryImagePaths ?? [],
        existingId: savedRecord?.id ?? editId,
        existingImagePath: savedRecord?.imagePath ?? null,
        status: targetStatus,
      });

      setConfig(saved.config);
      setSavedRecord({
        galleryImagePaths: saved.gallery_image_paths ?? [],
        id: saved.id,
        imagePath: saved.image_path,
        slug: saved.slug,
        status: saved.status,
      });
      setSaveState("saved");

      if (typeof window !== "undefined") {
        try {
          window.localStorage.removeItem(storageKey);
          window.dispatchEvent(new Event(DRAFT_EVENT));
        } catch {
          // Ignore storage error.
        }
      }
    } catch (error) {
      setSaveError(
        error instanceof Error ? error.message : "Không thể lưu thiệp lúc này.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleCopyShareLink() {
    if (!savedRecord) {
      return;
    }
    const shareUrl = `${window.location.origin}/thiep/${savedRecord.slug}`;
    await navigator.clipboard.writeText(shareUrl);
    setCopiedSlug(true);
  }

  const currentPalette =
    paletteOptions.find((item) => item.id === config.theme.paletteId) ??
    paletteOptions[0];

  const redirectTarget = editId
    ? `/tao-thiep/${defaultConfig.templateId}?id=${encodeURIComponent(editId)}`
    : `/tao-thiep/${defaultConfig.templateId}`;

  if (editId && !isAuthLoading && (!isConfigured || !user)) {
    return (
      <section className="mx-auto max-w-2xl px-5 py-16 sm:px-8">
        <div className="rounded-3xl border border-rose-100 bg-white p-7 text-center shadow-[0_8px_30px_rgba(115,45,67,0.05)]">
          <h1 className="text-2xl font-semibold text-rose-950">
            Đăng nhập để chỉnh sửa thiệp của bạn
          </h1>
          <p className="mt-3 text-sm leading-6 text-rose-950/70">
            {!isConfigured
              ? "Dự án chưa cấu hình biến môi trường Supabase (.env.local) để tải thiệp đã lưu."
              : "Chỉ chủ sở hữu thiệp mới có quyền mở và chỉnh sửa thiết kế này."}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-rose-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-800"
              href={`/dang-nhap?redirect=${encodeURIComponent(redirectTarget)}`}
            >
              Đăng nhập ngay
            </Link>
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-rose-200 px-6 py-2.5 text-sm font-semibold text-rose-900 transition-colors hover:bg-rose-50"
              href="/thiep-cua-toi"
            >
              Về Thiệp của tôi
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (editId && (isLoadingEdit || isAuthLoading)) {
    return (
      <section className="mx-auto min-h-96 max-w-6xl px-5 py-16 sm:px-8">
        <p className="text-sm font-medium text-rose-700">
          Đang tải dữ liệu thiệp từ Supabase...
        </p>
      </section>
    );
  }

  if (editLoadError) {
    return (
      <section className="mx-auto max-w-2xl px-5 py-16 sm:px-8">
        <div className="rounded-3xl border border-rose-100 bg-white p-7 text-center shadow-[0_8px_30px_rgba(115,45,67,0.05)]">
          <p className="text-base font-semibold text-rose-950">
            {editLoadError}
          </p>
          <Link
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-rose-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-800"
            href="/thiep-cua-toi"
          >
            Quay lại Thiệp của tôi
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-5 pb-16 pt-8 sm:px-8 sm:pb-20 sm:pt-10">
      <Link
        className="text-sm font-medium text-rose-700 hover:text-rose-900"
        href={backHref}
      >
        &larr; {backLabel}
      </Link>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-rose-700">
            {savedRecord ? "Đang chỉnh sửa thiệp đã lưu" : templateLabel}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-rose-950 sm:text-4xl">
            Thiết kế thiệp mời của bạn
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-rose-950/70">
            Chỉnh nội dung, bố cục, màu sắc, khung viền và xem thử ngay trên
            tấm thiệp. Khi bấm lưu, thiệp và ảnh sẽ được lưu vào tài khoản
            Supabase của bạn.
          </p>
        </div>

        <button
          className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-full border border-rose-200 bg-white px-4 py-2 text-xs font-semibold text-rose-900 transition-colors hover:bg-rose-50"
          onClick={handleResetDefault}
          type="button"
        >
          Đặt lại mặc định
        </button>
      </div>

      {hasRestorableDraft ? (
        <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50/70 px-4 py-3 text-sm text-rose-950 sm:flex-row sm:items-center sm:justify-between">
          <p>Bạn có bản nháp đã chỉnh sửa trước đó trên trình duyệt này.</p>
          <div className="flex items-center gap-2">
            <button
              className="rounded-full bg-rose-700 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-800"
              onClick={handleRestoreDraft}
              type="button"
            >
              Khôi phục nháp
            </button>
            <button
              className="rounded-full border border-rose-200 bg-white px-4 py-1.5 text-xs font-medium text-rose-900 transition-colors hover:bg-rose-50"
              onClick={() => setDraftDismissed(true)}
              type="button"
            >
              Bỏ qua
            </button>
          </div>
        </div>
      ) : null}

      <div className="sticky top-[77px] z-30 -mx-5 mt-6 border-y border-rose-100 bg-[#fffaf6]/95 px-5 py-2.5 backdrop-blur-md sm:-mx-8 sm:px-8 lg:hidden">
        <div className="grid grid-cols-2 gap-2 rounded-full bg-rose-100/70 p-1">
          <button
            className={`min-h-10 rounded-full text-sm font-semibold transition ${
              mobileView === "edit"
                ? "bg-white text-rose-950 shadow-sm"
                : "text-rose-900/70"
            }`}
            onClick={() => setMobileView("edit")}
            type="button"
          >
            Chỉnh sửa
          </button>
          <button
            className={`min-h-10 rounded-full text-sm font-semibold transition ${
              mobileView === "preview"
                ? "bg-white text-rose-950 shadow-sm"
                : "text-rose-900/70"
            }`}
            onClick={() => setMobileView("preview")}
            type="button"
          >
            Xem trước thiệp
          </button>
        </div>
      </div>

      <div className="mt-7 grid items-start gap-8 lg:grid-cols-[minmax(0,1.02fr)_minmax(23rem,0.98fr)] lg:gap-10">
        <div className={mobileView === "edit" ? "block" : "hidden lg:block"}>
          <div className="rounded-3xl border border-rose-100 bg-white p-4 shadow-[0_8px_30px_rgba(115,45,67,0.04)] sm:p-6">
            <div
              aria-label="Nhóm tùy chỉnh thiệp"
              className="grid grid-cols-3 gap-1.5 rounded-2xl bg-rose-50 p-1.5"
              role="tablist"
            >
              <EditorTabButton
                active={activeTab === "content"}
                label="Nội dung"
                onClick={() => setActiveTab("content")}
              />
              <EditorTabButton
                active={activeTab === "theme"}
                label="Giao diện"
                onClick={() => setActiveTab("theme")}
              />
              <EditorTabButton
                active={activeTab === "sections"}
                label="Ảnh & Phần"
                onClick={() => setActiveTab("sections")}
              />
            </div>

            {activeTab === "content" ? (
              <div className="mt-6 space-y-5">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-rose-950">
                    Nhóm độ tuổi
                  </span>
                  <select
                    className="min-h-12 w-full rounded-2xl border border-rose-200 bg-white px-4 py-3 text-base text-rose-950 outline-none transition focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
                    onChange={(event) =>
                      applyConfig((prev) => ({
                        ...prev,
                        categorySlug: event.target.value as CategorySlug,
                      }))
                    }
                    value={config.categorySlug}
                  >
                    {categories.map((category) => (
                      <option key={category.slug} value={category.slug}>
                        {category.name} ({category.age})
                      </option>
                    ))}
                  </select>
                </label>

                <TextField
                  label="Tiêu đề trên thiệp"
                  onChange={(value) => updateContent("headline", value)}
                  placeholder="Ví dụ: Cùng thổi nến nhé!"
                  value={config.content.headline}
                />

                <TextField
                  label="Tên người tổ chức sinh nhật"
                  onChange={(value) => updateContent("name", value)}
                  placeholder="Ví dụ: Minh Anh"
                  value={config.content.name}
                />

                {config.sections.showAge ? (
                  <TextField
                    label="Dòng tuổi mới / kỷ niệm"
                    onChange={(value) => updateContent("age", value)}
                    placeholder="Ví dụ: Mừng bé tròn 1 tuổi"
                    value={config.content.age}
                  />
                ) : (
                  <p className="rounded-2xl bg-rose-50/70 px-4 py-3 text-xs text-rose-900/80">
                    Phần tuổi mới đang được tắt. Bạn có thể bật lại ở mục{" "}
                    <strong>Ảnh &amp; Phần</strong>.
                  </p>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField
                    label="Ngày tổ chức"
                    onChange={(value) => updateContent("date", value)}
                    type="date"
                    value={config.content.date}
                  />
                  <TextField
                    label="Giờ đón khách"
                    onChange={(value) => updateContent("time", value)}
                    type="time"
                    value={config.content.time}
                  />
                </div>

                <TextField
                  label="Địa điểm"
                  onChange={(value) => updateContent("venue", value)}
                  placeholder="Tên nhà hàng, địa chỉ cụ thể..."
                  value={config.content.venue}
                />

                {config.sections.showVenueMap ? (
                  <TextField
                    label="Link Google Maps chỉ đường (không bắt buộc)"
                    onChange={(value) => updateContent("mapUrl", value)}
                    placeholder="https://maps.app.goo.gl/..."
                    type="url"
                    value={config.content.mapUrl}
                  />
                ) : null}

                {config.sections.showMessage ? (
                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-rose-950">
                      Lời nhắn gửi khách mời
                    </span>
                    <textarea
                      className="min-h-28 w-full rounded-2xl border border-rose-200 bg-white px-4 py-3 text-base text-rose-950 outline-none transition placeholder:text-rose-950/40 focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
                      onChange={(event) =>
                        updateContent("message", event.target.value)
                      }
                      placeholder="Viết lời mời thân tình của bạn"
                      value={config.content.message}
                    />
                  </label>
                ) : null}
              </div>
            ) : null}

            {activeTab === "theme" ? (
              <div className="mt-6 space-y-6">
                <div>
                  <h2 className="text-sm font-semibold text-rose-950">
                    Bố cục thiệp
                  </h2>
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {layoutOptions.map((layout) => {
                      const selected = config.theme.layoutId === layout.id;
                      return (
                        <button
                          className={`rounded-2xl border p-3.5 text-left transition ${
                            selected
                              ? "border-rose-600 bg-rose-50/70 ring-2 ring-rose-200"
                              : "border-rose-100 bg-white hover:border-rose-200 hover:bg-rose-50/40"
                          }`}
                          key={layout.id}
                          onClick={() => updateTheme("layoutId", layout.id)}
                          type="button"
                        >
                          <p className="text-sm font-semibold text-rose-950">
                            {layout.name}
                          </p>
                          <p className="mt-1 text-xs leading-5 text-rose-950/65">
                            {layout.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-rose-950">
                      Bảng màu
                    </h2>
                    {config.theme.customBackground || config.theme.customAccent ? (
                      <button
                        className="text-xs font-medium text-rose-700 hover:text-rose-900"
                        onClick={() =>
                          applyConfig((prev) => ({
                            ...prev,
                            theme: {
                              ...prev.theme,
                              customAccent: undefined,
                              customBackground: undefined,
                            },
                          }))
                        }
                        type="button"
                      >
                        Dùng lại màu gợi ý
                      </button>
                    ) : null}
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {paletteOptions.map((palette) => {
                      const selected =
                        config.theme.paletteId === palette.id &&
                        !config.theme.customBackground &&
                        !config.theme.customAccent;

                      return (
                        <button
                          className={`flex items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-left transition ${
                            selected
                              ? "border-rose-600 bg-rose-50/70 ring-2 ring-rose-200"
                              : "border-rose-100 bg-white hover:border-rose-200"
                          }`}
                          key={palette.id}
                          onClick={() =>
                            applyConfig((prev) => ({
                              ...prev,
                              theme: {
                                ...prev.theme,
                                customAccent: undefined,
                                customBackground: undefined,
                                paletteId: palette.id,
                              },
                            }))
                          }
                          type="button"
                        >
                          <span
                            className="flex size-7 shrink-0 items-center justify-center rounded-full border border-black/10"
                            style={{ backgroundColor: palette.background }}
                          >
                            <span
                              className="size-3 rounded-full"
                              style={{ backgroundColor: palette.accent }}
                            />
                          </span>
                          <span className="text-xs font-semibold text-rose-950">
                            {palette.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-3 rounded-2xl border border-rose-100 bg-rose-50/40 p-3">
                    <label className="flex items-center justify-between gap-2 text-xs font-medium text-rose-950">
                      <span>Tùy chỉnh nền</span>
                      <input
                        aria-label="Màu nền tùy chỉnh"
                        className="h-8 w-11 cursor-pointer rounded-lg border border-rose-200 bg-white p-0.5"
                        onChange={(event) =>
                          updateTheme("customBackground", event.target.value)
                        }
                        type="color"
                        value={
                          config.theme.customBackground ||
                          currentPalette.background
                        }
                      />
                    </label>
                    <label className="flex items-center justify-between gap-2 text-xs font-medium text-rose-950">
                      <span>Màu nhấn chữ</span>
                      <input
                        aria-label="Màu nhấn tùy chỉnh"
                        className="h-8 w-11 cursor-pointer rounded-lg border border-rose-200 bg-white p-0.5"
                        onChange={(event) =>
                          updateTheme("customAccent", event.target.value)
                        }
                        type="color"
                        value={config.theme.customAccent || currentPalette.accent}
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <h2 className="text-sm font-semibold text-rose-950">
                    Phong cách chữ
                  </h2>
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                    {fontOptions.map((font) => {
                      const selected = config.theme.fontId === font.id;
                      return (
                        <button
                          className={`rounded-2xl border p-3 text-left transition ${
                            selected
                              ? "border-rose-600 bg-rose-50/70 ring-2 ring-rose-200"
                              : "border-rose-100 bg-white hover:border-rose-200"
                          }`}
                          key={font.id}
                          onClick={() => updateTheme("fontId", font.id)}
                          style={{ fontFamily: font.fontFamily }}
                          type="button"
                        >
                          <p className="text-sm font-semibold text-rose-950">
                            {font.name}
                          </p>
                          <p className="mt-0.5 text-xs text-rose-950/65">
                            {font.sample}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h2 className="text-sm font-semibold text-rose-950">
                    Khung viền
                  </h2>
                  <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {frameOptions.map((frame) => {
                      const selected = config.theme.frameId === frame.id;
                      return (
                        <button
                          className={`min-h-11 rounded-2xl border px-3 py-2 text-xs font-semibold transition ${
                            selected
                              ? "border-rose-600 bg-rose-50/70 text-rose-950 ring-2 ring-rose-200"
                              : "border-rose-100 bg-white text-rose-950/80 hover:border-rose-200"
                          }`}
                          key={frame.id}
                          onClick={() => updateTheme("frameId", frame.id)}
                          type="button"
                        >
                          {frame.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h2 className="text-sm font-semibold text-rose-950">
                    Hiệu ứng động nhẹ
                  </h2>
                  <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {effectOptions.map((effect) => {
                      const selected = config.theme.effectId === effect.id;
                      return (
                        <button
                          className={`min-h-11 rounded-2xl border px-3 py-2 text-xs font-semibold transition ${
                            selected
                              ? "border-rose-600 bg-rose-50/70 text-rose-950 ring-2 ring-rose-200"
                              : "border-rose-100 bg-white text-rose-950/80 hover:border-rose-200"
                          }`}
                          key={effect.id}
                          onClick={() => updateTheme("effectId", effect.id)}
                          type="button"
                        >
                          {effect.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : null}

            {activeTab === "sections" ? (
              <div className="mt-6 space-y-6">
                <div className="rounded-2xl border border-rose-100 bg-rose-50/40 p-4">
                  <h2 className="text-sm font-semibold text-rose-950">
                    Hình ảnh trên thiệp
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-rose-950/65">
                    Chọn ảnh từ máy hoặc điện thoại. Ảnh được tự động thu gọn
                    trên trình duyệt trước khi lưu lên Supabase Storage.
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <label className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full bg-rose-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-800">
                      <span>
                        {isCompressing
                          ? "Đang tối ưu ảnh..."
                          : config.content.imageDataUrl
                            ? "Đổi ảnh khác"
                            : "Tải ảnh từ máy"}
                      </span>
                      <input
                        accept="image/*"
                        className="sr-only"
                        disabled={isCompressing}
                        onChange={handleImageUpload}
                        type="file"
                      />
                    </label>

                    {config.content.imageDataUrl ? (
                      <button
                        className="inline-flex min-h-10 items-center justify-center rounded-full border border-rose-200 bg-white px-4 py-2 text-xs font-semibold text-rose-900 transition-colors hover:bg-rose-50"
                        onClick={handleRemoveImage}
                        type="button"
                      >
                        Xóa ảnh
                      </button>
                    ) : null}

                    {config.templateId === "ngay-dau-tien" ? (
                      <div className="mt-5 border-t border-rose-100 pt-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="text-sm font-semibold text-rose-950">
                              Album ảnh kỷ niệm
                            </h3>
                            <p className="mt-1 text-xs leading-5 text-rose-950/65">
                              Thêm tối đa {MAX_GALLERY_IMAGES} ảnh cho khách xem
                              khi lướt thiệp.
                            </p>
                          </div>
                          <span className="shrink-0 rounded-full bg-rose-100 px-2.5 py-1 text-xs font-semibold text-rose-800">
                            {config.content.galleryImages?.length ?? 0}/
                            {MAX_GALLERY_IMAGES}
                          </span>
                        </div>
                        <label className="mt-3 inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full border border-rose-200 bg-white px-4 py-2 text-xs font-semibold text-rose-900 transition-colors hover:bg-rose-50">
                          <span>
                            {isCompressing ? "Đang tối ưu ảnh..." : "Thêm ảnh vào album"}
                          </span>
                          <input
                            accept="image/*"
                            className="sr-only"
                            disabled={
                              isCompressing ||
                              (config.content.galleryImages?.length ?? 0) >=
                                MAX_GALLERY_IMAGES
                            }
                            multiple
                            onChange={handleGalleryUpload}
                            type="file"
                          />
                        </label>
                        {(config.content.galleryImages?.length ?? 0) > 0 ? (
                          <div className="mt-3 grid grid-cols-3 gap-2">
                            {config.content.galleryImages.map((image, index) => (
                              <div
                                className="relative aspect-square overflow-hidden rounded-xl border border-rose-100 bg-white"
                                key={`${image.storagePath ?? image.src}-${index}`}
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  alt={`Ảnh album ${index + 1}`}
                                  className="size-full object-cover"
                                  src={image.src}
                                />
                                <button
                                  aria-label={`Xóa ảnh album ${index + 1}`}
                                  className="absolute right-1 top-1 flex size-7 items-center justify-center rounded-full bg-white/95 text-sm font-bold text-rose-800 shadow"
                                  onClick={() => handleRemoveGalleryImage(index)}
                                  type="button"
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                  </div>

                  {imageStatus ? (
                    <p className="mt-2.5 text-xs font-medium text-rose-800">
                      {imageStatus}
                    </p>
                  ) : null}
                  {imageError ? (
                    <p className="mt-2.5 text-xs font-medium text-red-700">
                      {imageError}
                    </p>
                  ) : null}

                  {config.content.imageDataUrl ? (
                    <div className="mt-3 overflow-hidden rounded-2xl border border-rose-200 bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        alt="Ảnh đã chọn"
                        className="h-36 w-full object-cover"
                        src={config.content.imageDataUrl}
                      />
                    </div>
                  ) : null}
                </div>

                <div>
                  <h2 className="text-sm font-semibold text-rose-950">
                    Bật / tắt các phần trên thiệp
                  </h2>
                  <p className="mt-1 text-xs text-rose-950/65">
                    Ẩn những thành phần bạn không muốn hiển thị trên thiệp.
                  </p>
                  <div className="mt-3 space-y-2.5">
                    <SectionToggle
                      checked={config.sections.showAge}
                      description="Hiển thị dòng tuổi mới hoặc dịp kỷ niệm."
                      label="Tuổi mới / Dịp kỷ niệm"
                      onToggle={() => toggleSection("showAge")}
                    />
                    <SectionToggle
                      checked={config.sections.showImage}
                      description="Hiển thị khung ảnh nhân vật chính hoặc gia đình."
                      label="Khung hình ảnh"
                      onToggle={() => toggleSection("showImage")}
                    />
                    <SectionToggle
                      checked={config.sections.showVenueMap}
                      description="Nút mở nhanh Google Maps khi bạn nhập đường dẫn."
                      label="Chỉ đường Google Maps"
                      onToggle={() => toggleSection("showVenueMap")}
                    />
                    <SectionToggle
                      checked={config.sections.showMessage}
                      description="Đoạn lời nhắn mời tiệc gửi đến khách."
                      label="Lời nhắn mời tiệc"
                      onToggle={() => toggleSection("showMessage")}
                    />
                    <SectionToggle
                      checked={config.sections.showRsvp}
                      description="Cho phép khách điền tên, có/không tham dự và số người đi cùng."
                      label="Khung xác nhận tham dự (RSVP)"
                      onToggle={() => toggleSection("showRsvp")}
                    />
                  </div>
                </div>
              </div>
            ) : null}

            <div className="mt-7 space-y-3 border-t border-rose-100 pt-5">
              <div className="grid gap-2.5 sm:grid-cols-2">
                <button
                  className="inline-flex min-h-12 items-center justify-center rounded-full bg-rose-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-800 disabled:opacity-60"
                  disabled={isSaving}
                  onClick={() => handleSaveToAccount("published")}
                  type="button"
                >
                  {isSaving
                    ? "Đang lưu..."
                    : savedRecord
                      ? "Cập nhật & Bật link"
                      : "Lưu & Tạo link chia sẻ"}
                </button>
                <button
                  className="inline-flex min-h-12 items-center justify-center rounded-full border border-rose-200 bg-white px-5 py-3 text-sm font-semibold text-rose-900 transition-colors hover:bg-rose-50 disabled:opacity-60"
                  disabled={isSaving}
                  onClick={() => handleSaveToAccount("draft")}
                  type="button"
                >
                  Lưu bản nháp
                </button>
              </div>

              {saveError ? (
                <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-5 text-rose-900">
                  {saveError}
                </p>
              ) : null}

              {saveState === "need-supabase" ? (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-950">
                  <p className="font-semibold">
                    Chưa có cấu hình Supabase (.env.local)
                  </p>
                  <p className="mt-1">
                    Bản thiết kế vẫn đang được giữ tạm trong trình duyệt. Sau
                    khi tạo file <code>.env.local</code> và chạy{" "}
                    <code>supabase/schema.sql</code>, bạn bấm nút này là lưu
                    trực tiếp lên cơ sở dữ liệu.
                  </p>
                </div>
              ) : null}

              {saveState === "need-auth" ? (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-5 text-rose-950">
                  <p>
                    Bản thiết kế đang được giữ tạm trên trình duyệt. Hãy đăng
                    nhập bằng Google hoặc Email để lưu thiệp vào tài khoản và
                    tạo đường link chia sẻ.
                  </p>
                  <Link
                    className="mt-2 inline-flex font-semibold text-rose-700 underline underline-offset-2 hover:text-rose-900"
                    href={`/dang-nhap?redirect=${encodeURIComponent(
                      redirectTarget,
                    )}`}
                  >
                    Đi tới trang đăng nhập &rarr;
                  </Link>
                </div>
              ) : null}

              {saveState === "saved" && savedRecord ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-xs leading-5 text-emerald-950">
                  <p className="font-semibold">
                    {savedRecord.status === "published"
                      ? "Đã lưu thiệp và bật link chia sẻ!"
                      : "Đã lưu thiệp dưới dạng bản nháp."}
                  </p>
                  <p className="mt-1 break-all text-emerald-900">
                    Đường dẫn chia sẻ:{" "}
                    <code>/thiep/{savedRecord.slug}</code>
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      className="rounded-full bg-emerald-700 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
                      onClick={handleCopyShareLink}
                      type="button"
                    >
                      {copiedSlug ? "Đã sao chép link" : "Sao chép link"}
                    </button>
                    <Link
                      className="rounded-full border border-emerald-300 bg-white px-4 py-1.5 text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-100"
                      href={`/thiep/${savedRecord.slug}`}
                      target="_blank"
                    >
                      Mở xem thiệp
                    </Link>
                    <Link
                      className="rounded-full border border-emerald-300 bg-white px-4 py-1.5 text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-100"
                      href="/thiep-cua-toi"
                    >
                      Quản lý trong Thiệp của tôi
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div
          className={`lg:sticky lg:top-24 ${
            mobileView === "preview" ? "block" : "hidden lg:block"
          }`}
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-rose-950">
              Bản xem trước trực tiếp
            </p>
            <span className="text-xs text-rose-950/60">
              Thử nhập RSVP ngay bên dưới
            </span>
          </div>
          <InvitationPreview
            cardTitle={templateLabel}
            config={config}
            interactiveRsvp
          />
        </div>
      </div>
    </section>
  );
}
