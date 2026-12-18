"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import logo from "@/assets/image/logo_5.jpg";
import { useAuth } from "@/components/auth-provider";
import { getUserInitials } from "@/lib/auth-store";
import { CUSTOM_TEMPLATE_ID } from "@/lib/invitation-catalog";
import {
  ensureLayeredInvitation,
  type InvitationConfig,
  type InvitationDetails,
  type InvitationSections,
  type InvitationTheme,
} from "@/lib/invitation-config";
import {
  fetchInvitationForEdit,
  fetchMyInvitations,
  saveInvitation,
  type InvitationStatus,
} from "@/lib/invitations-repo";
import {
  countUploadedImagesInConfig,
  formatRemainingTime,
  getPlanLimits,
  hasParticleLayersInConfig,
  normalizePlanTier,
  stripParticleLayersFromConfig,
} from "@/lib/plans";
import { CustomTemplateUpgradeGate } from "./custom-template-upgrade-gate";
import { InvitationPreview } from "./invitation-preview";
import { StudioEditor } from "./studio-editor";

const DRAFT_PREFIX = "thiepmoi.draft.v2.";
const DRAFT_EVENT = "thiepmoi:draft-change";
const HANDOFF_KEY = "thiepmoi.draft-handoff";

function subscribeDraft(callback: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener(DRAFT_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(DRAFT_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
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

function readHandoff() {
  if (typeof window === "undefined") return null;
  try {
    const token = new URLSearchParams(window.location.search).get("tiep-tuc");
    const raw = window.sessionStorage.getItem(HANDOFF_KEY);
    if (!token || !raw) return null;
    const handoff = JSON.parse(raw) as { token: string; draft: string };
    return token === handoff.token ? handoff.draft : null;
  } catch {
    return null;
  }
}

type BuilderProps = {
  backHref: string;
  backLabel: string;
  defaultConfig: InvitationConfig;
  editId?: string;
  initialPlanTier?: "free" | "basic" | "pro";
  templateLabel: string;
};

export function InvitationBuilder(props: BuilderProps) {
  const { isLoading, user } = useAuth();
  if (isLoading) {
    return (
      <p className="mx-auto max-w-6xl px-5 py-12 text-sm text-sage-950" role="status">
        Đang chuẩn bị trình thiết kế thiệp…
      </p>
    );
  }

  return (
    <InvitationBuilderSession
      {...props}
      key={`${user?.id ?? "guest"}:${props.editId ?? props.defaultConfig.templateId}`}
    />
  );
}

function InvitationBuilderSession({
  backHref,
  backLabel,
  defaultConfig,
  editId,
  initialPlanTier = "free",
  templateLabel,
}: BuilderProps) {
  const router = useRouter();
  const { isConfigured, isLoading: isAuthLoading, signOut, user } = useAuth();

  const [config, setConfig] = useState<InvitationConfig>(() => ({
    ...defaultConfig,
    layered: ensureLayeredInvitation(defaultConfig),
  }));
  const [past, setPast] = useState<InvitationConfig[]>([]);
  const [future, setFuture] = useState<InvitationConfig[]>([]);
  const [canvasScale, setCanvasScale] = useState<85 | 100>(100);
  const [previewMode, setPreviewMode] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const [draftDismissed, setDraftDismissed] = useState(false);
  const [draftChanged, setDraftChanged] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);

  const [savedRecord, setSavedRecord] = useState<{
    expiresAt?: string;
    id: string;
    slug: string;
    status: InvitationStatus;
    updatedAt: string;
  } | null>(null);
  const [activeInvitationCount, setActiveInvitationCount] = useState<number | null>(null);
  const storageKey = `${DRAFT_PREFIX}${user?.id ?? "guest"}.${editId ?? savedRecord?.id ?? defaultConfig.templateId}.${savedRecord?.updatedAt ?? "new"}`;
  const [isLoadingEdit, setIsLoadingEdit] = useState(Boolean(editId));
  const [editLoadError, setEditLoadError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveState, setSaveState] = useState<
    "" | "need-auth" | "need-supabase" | "saved"
  >("");
  const [copiedSlug, setCopiedSlug] = useState(false);
  const [particleGateTargetStatus, setParticleGateTargetStatus] =
    useState<InvitationStatus | null>(null);
  const [strippedParticlesNotice, setStrippedParticlesNotice] = useState(false);

  const planTier = normalizePlanTier(user?.planTier ?? initialPlanTier);
  const planLimits = getPlanLimits(planTier);

  useEffect(() => {
    if (!editId || isAuthLoading || !isConfigured || !user) {
      return;
    }

    let active = true;

    fetchInvitationForEdit(editId)
      .then((record) => {
        if (!active) return;
        if (!record) {
          setEditLoadError(
            "Không tìm thấy thiệp này hoặc bạn không có quyền chỉnh sửa.",
          );
        } else {
          const normalized: InvitationConfig = {
            ...record.config,
            content: {
              ...defaultConfig.content,
              ...record.config.content,
              galleryImages: record.config.content.galleryImages ?? [],
            },
          };
          setConfig({
            ...normalized,
            layered: ensureLayeredInvitation(normalized),
          });
          setSavedRecord({
            expiresAt: record.expires_at,
            id: record.id,
            slug: record.slug,
            status: record.status,
            updatedAt: record.updated_at,
          });
        }
        setIsLoadingEdit(false);
      })
      .catch((error) => {
        if (!active) return;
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
    () => (user && !editId ? readHandoff() : null) ?? readDraftRaw(storageKey),
    () => null,
  );

  const hasRestorableDraft =
    (!editId || Boolean(savedRecord)) &&
    !draftDismissed &&
    savedDraftRaw !== null &&
    savedDraftRaw !== JSON.stringify(config);

  const persistDraft = useCallback(
    (nextConfig: InvitationConfig) => {
      if (typeof window === "undefined") return;
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(nextConfig));
        window.dispatchEvent(new Event(DRAFT_EVENT));
      } catch {
        // Ignore storage quota errors.
      }
    },
    [storageKey],
  );

  useEffect(() => {
    if (draftChanged) persistDraft(config);
  }, [config, draftChanged, persistDraft]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    if (isAuthLoading || !isConfigured || !user) {
      return;
    }
    let active = true;
    fetchMyInvitations()
      .then((rows) => {
        if (active) {
          setActiveInvitationCount(rows.length);
        }
      })
      .catch(() => {
        // Ignore silent quota pre-check failure
      });
    return () => {
      active = false;
    };
  }, [isAuthLoading, isConfigured, user]);

  function applyConfig(updater: (prev: InvitationConfig) => InvitationConfig) {
    setSaveState("");
    setSaveError("");
    setCopiedSlug(false);
    setDraftChanged(true);
    setPast((prev) => [...prev.slice(-24), config]);
    setFuture([]);
    setConfig(updater);
  }

  function handleUndo() {
    const previous = past.at(-1);
    if (!previous) return;
    setPast((prev) => prev.slice(0, -1));
    setFuture((prev) => [config, ...prev]);
    setDraftChanged(true);
    setConfig(previous);
  }

  function handleRedo() {
    const [next, ...rest] = future;
    if (!next) return;
    setPast((prev) => [...prev, config]);
    setFuture(rest);
    setDraftChanged(true);
    setConfig(next);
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

  function updateThemePatch(patch: Partial<InvitationTheme>) {
    applyConfig((prev) => ({
      ...prev,
      theme: { ...prev.theme, ...patch },
    }));
  }

  function toggleSection(field: keyof InvitationSections) {
    applyConfig((prev) => ({
      ...prev,
      sections: { ...prev.sections, [field]: !prev.sections[field] },
    }));
  }

  function handleRestoreDraft() {
    if (!savedDraftRaw) return;
    try {
      const parsed = JSON.parse(savedDraftRaw) as Partial<InvitationConfig>;
      if (
        parsed?.templateId === defaultConfig.templateId &&
        parsed.content &&
        parsed.theme &&
        parsed.sections
      ) {
        const merged: InvitationConfig = {
          ...defaultConfig,
          ...parsed,
          content: {
            ...defaultConfig.content,
            ...parsed.content,
            galleryImages: parsed.content.galleryImages ?? [],
          },
          sections: { ...defaultConfig.sections, ...parsed.sections },
          theme: { ...defaultConfig.theme, ...parsed.theme },
        };
        setConfig({
          ...merged,
          layered: ensureLayeredInvitation(merged),
        });
        setPast([]);
        setFuture([]);
        handleDismissDraft();
        setDraftChanged(true);
        setSaveState("");
      }
    } catch {
      setDraftDismissed(true);
    }
  }

  function handleDismissDraft() {
    setDraftDismissed(true);
    if (readHandoff()) {
      try {
        window.sessionStorage.removeItem(HANDOFF_KEY);
      } catch {
        // Ignore
      }
      window.dispatchEvent(new Event(DRAFT_EVENT));
    }
  }

  function handleResetDefault() {
    setConfig({
      ...defaultConfig,
      layered: ensureLayeredInvitation(defaultConfig),
    });
    setPast([]);
    setFuture([]);
    handleDismissDraft();
    setDraftChanged(false);
    setSaveState("");
    setSaveError("");
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(storageKey);
        window.dispatchEvent(new Event(DRAFT_EVENT));
      } catch {
        // Ignore
      }
    }
  }

  async function executeSaveToAccount(
    targetStatus: InvitationStatus,
    configToSave: InvitationConfig,
  ) {
    setIsSaving(true);
    try {
      const saved = await saveInvitation({
        config: configToSave,
        existingId: savedRecord?.id,
        expectedUpdatedAt: savedRecord?.updatedAt,
        status: targetStatus,
      });

      setConfig(saved.config);
      if (!savedRecord) {
        setActiveInvitationCount((prev) => (prev === null ? 1 : prev + 1));
      }
      setSavedRecord({
        expiresAt: saved.expires_at,
        id: saved.id,
        slug: saved.slug,
        status: saved.status,
        updatedAt: saved.updated_at,
      });
      setSaveState("saved");
      setDraftChanged(false);
      if (typeof window !== "undefined") {
        window.localStorage.removeItem(storageKey);
      }
    } catch (error) {
      setSaveError(
        error instanceof Error ? error.message : "Không thể lưu thiệp.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSaveToAccount(targetStatus: InvitationStatus) {
    setSaveError("");
    setCopiedSlug(false);
    setStrippedParticlesNotice(false);

    if (!isConfigured) {
      setSaveState("need-supabase");
      return;
    }

    if (!user) {
      setSaveState("need-auth");
      return;
    }

    if (
      !savedRecord &&
      defaultConfig.templateId === CUSTOM_TEMPLATE_ID &&
      !planLimits.canUseCustomTemplate
    ) {
      setSaveError("Chỉ gói Basic (49k) và Pro (99k) mới được tự tạo thiệp từ đầu.");
      return;
    }

    const uploadedCount = countUploadedImagesInConfig(config);
    if (uploadedCount > planLimits.maxImagesPerInvitation) {
      setSaveError(
        `Gói ${planLimits.name} chỉ cho phép tối đa ${planLimits.maxImagesPerInvitation} ảnh tải lên trên mỗi thiệp (hiện có ${uploadedCount} ảnh).`,
      );
      return;
    }

    if (
      !savedRecord &&
      activeInvitationCount !== null &&
      activeInvitationCount >= planLimits.maxInvitations
    ) {
      setSaveError(
        `Gói ${planLimits.name} chỉ tạo tối đa ${planLimits.maxInvitations} thiệp. Hãy xóa bớt thiệp cũ trong Thiệp của tôi hoặc nâng cấp gói.`,
      );
      return;
    }

    if (!planLimits.canUseEffects && hasParticleLayersInConfig(config)) {
      setParticleGateTargetStatus(targetStatus);
      return;
    }

    await executeSaveToAccount(targetStatus, config);
  }

  async function handleConfirmStripParticlesAndSave() {
    if (!particleGateTargetStatus) return;
    const targetStatus = particleGateTargetStatus;
    setParticleGateTargetStatus(null);
    const cleanedConfig = stripParticleLayersFromConfig(config);
    applyConfig(() => cleanedConfig);
    setStrippedParticlesNotice(true);
    await executeSaveToAccount(targetStatus, cleanedConfig);
  }

  async function handleCopyShareLink() {
    if (!savedRecord) return;
    const shareUrl = `${window.location.origin}/thiep/${savedRecord.slug}`;
    await navigator.clipboard.writeText(shareUrl);
    setCopiedSlug(true);
  }

  const redirectTarget = editId
    ? `/tao-thiep/${defaultConfig.templateId}?id=${encodeURIComponent(editId)}`
    : `/tao-thiep/${defaultConfig.templateId}`;

  useEffect(() => {
    if (!isAuthLoading && isConfigured && !user) {
      router.replace(`/dang-nhap?redirect=${encodeURIComponent(redirectTarget)}`);
    }
  }, [isAuthLoading, isConfigured, redirectTarget, router, user]);

  if (!isAuthLoading && isConfigured && !user) {
    return (
      <section className="mx-auto max-w-2xl px-5 py-16 sm:px-8">
        <div className="rounded-3xl border border-sage-100 bg-white p-7 text-center shadow-[0_8px_30px_rgba(34,58,48,0.05)]">
          <h1 className="text-2xl font-semibold text-sage-950">
            Đăng nhập để tiếp tục thiết kế thiệp
          </h1>
          <p className="mt-3 text-sm leading-6 text-sage-950/70">
            Vui lòng đăng nhập để hệ thống xác định đúng gói (Free, Basic hoặc Pro), hạn mức ảnh và quyền chỉnh sửa của tài khoản bạn.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-sage-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sage-800"
              href={`/dang-nhap?redirect=${encodeURIComponent(redirectTarget)}`}
            >
              Đăng nhập ngay
            </Link>
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-sage-200 px-6 py-2.5 text-sm font-semibold text-sage-900 transition-colors hover:bg-sage-50"
              href={backHref}
            >
              Quay lại
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (
    !isAuthLoading &&
    !editId &&
    defaultConfig.templateId === CUSTOM_TEMPLATE_ID &&
    !planLimits.canUseCustomTemplate
  ) {
    return <CustomTemplateUpgradeGate />;
  }

  if (editId && !isAuthLoading && (!isConfigured || !user)) {
    return (
      <section className="mx-auto max-w-2xl px-5 py-16 sm:px-8">
        <div className="rounded-3xl border border-sage-100 bg-white p-7 text-center shadow-[0_8px_30px_rgba(34,58,48,0.05)]">
          <h1 className="text-2xl font-semibold text-sage-950">
            Đăng nhập để chỉnh sửa thiệp của bạn
          </h1>
          <p className="mt-3 text-sm leading-6 text-sage-950/70">
            {!isConfigured
              ? "Dự án chưa cấu hình biến môi trường Supabase (.env.local) để tải thiệp đã lưu."
              : "Chỉ chủ sở hữu thiệp mới có quyền mở và chỉnh sửa thiết kế này."}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-sage-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sage-800"
              href={`/dang-nhap?redirect=${encodeURIComponent(redirectTarget)}`}
            >
              Đăng nhập ngay
            </Link>
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-sage-200 px-6 py-2.5 text-sm font-semibold text-sage-900 transition-colors hover:bg-sage-50"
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
        <p className="text-sm font-medium text-sage-700">
          Đang tải dữ liệu thiệp từ Supabase...
        </p>
      </section>
    );
  }

  if (editLoadError) {
    return (
      <section className="mx-auto max-w-2xl px-5 py-16 sm:px-8">
        <div className="rounded-3xl border border-sage-100 bg-white p-7 text-center shadow-[0_8px_30px_rgba(34,58,48,0.05)]">
          <p className="text-base font-semibold text-sage-950">
            {editLoadError}
          </p>
          <Link
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-sage-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sage-800"
            href="/thiep-cua-toi"
          >
            Quay lại Thiệp của tôi
          </Link>
        </div>
      </section>
    );
  }

  const studioLayout = ensureLayeredInvitation(config);
  const remainingInfo = savedRecord?.expiresAt
    ? formatRemainingTime(savedRecord.expiresAt)
    : null;
  const reachedInvitationLimit =
    !savedRecord &&
    activeInvitationCount !== null &&
    activeInvitationCount >= planLimits.maxInvitations;

  if (
    !editId &&
    !isAuthLoading &&
    defaultConfig.templateId === CUSTOM_TEMPLATE_ID &&
    !planLimits.canUseCustomTemplate
  ) {
    return (
      <section className="mx-auto max-w-xl px-5 py-16 sm:px-8">
        <div className="rounded-3xl border border-sage-100 bg-white p-7 text-center shadow-[0_12px_40px_rgba(34,58,48,0.08)] sm:p-9">
          <span className="inline-flex rounded-full bg-amber-50 px-3.5 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
            Tính năng gói Basic &amp; Pro
          </span>
          <h1 className="mt-4 font-[family-name:var(--font-lora)] text-2xl font-bold text-sage-950 sm:text-3xl">
            Tự tạo thiệp từ đầu dành cho gói Basic và Pro
          </h1>
          <p className="mt-3 text-sm leading-6 text-sage-950/75">
            {user
              ? "Tài khoản của bạn đang ở gói Free (chỉ tạo tối đa 1 thiệp từ 25 mẫu có sẵn, hạn dùng 1 tuần)."
              : "Gói Free miễn phí hỗ trợ dùng 25 mẫu có sẵn. Hãy nâng cấp gói Basic (49.000 ₫) hoặc Pro (99.000 ₫) để mở khóa Tự tạo thiệp từ đầu và tùy chỉnh toàn bộ tiện ích."}
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-sage-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-sage-800"
              href="/thanh-toan?goi=basic"
            >
              Nâng cấp Basic (49.000 ₫)
            </Link>
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-peach-500 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-peach-600"
              href="/thanh-toan?goi=pro"
            >
              Nâng cấp Pro (99.000 ₫)
            </Link>
          </div>
          <div className="mt-4">
            <Link
              className="inline-flex min-h-10 items-center justify-center text-xs font-semibold text-sage-800 underline underline-offset-4 hover:text-sage-950"
              href="/mau"
            >
              &larr; Quay lại chọn mẫu có sẵn miễn phí
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="studio-shell flex h-dvh flex-col overflow-hidden bg-[#eef2ef]">
      {/* Unified Single Studio Top Header */}
      <header className="studio-header sticky top-0 z-40 flex h-12 shrink-0 items-center justify-between gap-1.5 border-b border-sage-200/90 bg-white px-2 shadow-[0_1px_6px_rgba(22,38,32,0.04)] sm:h-14 sm:gap-2 sm:px-4">
        {/* Left: Back, Brand, Undo / Redo */}
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
          <Link
            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-sage-200 bg-sage-50 px-2.5 text-xs font-semibold text-sage-900 transition hover:bg-sage-100"
            href={backHref}
            title={backLabel}
          >
            <span>&larr;</span>
            <span className="hidden sm:inline">{backLabel}</span>
          </Link>

          <Link
            className="hidden items-center gap-2 text-base font-bold tracking-tight text-sage-950 md:flex"
            href="/"
          >
            <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white ring-1 ring-sage-100">
              <Image
                alt=""
                className="size-full object-contain"
                height={32}
                src={logo}
                width={32}
              />
            </span>
            <span>LiveBday</span>
          </Link>

          {!previewMode ? (
            <>
              <span
                aria-hidden="true"
                className="mx-0.5 hidden h-5 w-px bg-sage-200 sm:inline-block"
              />
              <button
                className="inline-flex size-8 items-center justify-center rounded-lg border border-sage-200 bg-white text-sm font-semibold text-sage-900 transition hover:bg-sage-50 disabled:opacity-35"
                disabled={past.length === 0}
                onClick={handleUndo}
                title="Hoàn tác"
                type="button"
              >
                ↩
              </button>
              <button
                className="inline-flex size-8 items-center justify-center rounded-lg border border-sage-200 bg-white text-sm font-semibold text-sage-900 transition hover:bg-sage-50 disabled:opacity-35"
                disabled={future.length === 0}
                onClick={handleRedo}
                title="Làm lại"
                type="button"
              >
                ↪
              </button>
            </>
          ) : null}
        </div>

        {/* Center: Template status, Plan quota & Zoom */}
        <div className="hidden min-w-0 items-center gap-2 lg:flex">
          <span className="truncate text-xs font-medium text-sage-950/70">
            {savedRecord ? "Đang sửa thiệp đã lưu" : templateLabel}
          </span>
          <span className="shrink-0 rounded-full bg-sage-100 px-2 py-0.5 text-[11px] font-semibold text-sage-900">
            Gói {planLimits.name}
            {activeInvitationCount !== null
              ? ` (${activeInvitationCount}/${planLimits.maxInvitations})`
              : ""}
          </span>
          {remainingInfo ? (
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                remainingInfo.isExpiringSoon
                  ? "bg-amber-50 text-amber-800 ring-1 ring-amber-200"
                  : "bg-sage-50 text-sage-800 ring-1 ring-sage-200"
              }`}
              title={
                remainingInfo.expiresAtText
                  ? `Hết hạn lúc ${remainingInfo.expiresAtText}`
                  : undefined
              }
            >
              Hạn: {remainingInfo.label}
            </span>
          ) : null}
          {draftChanged ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-sage-50 px-2.5 py-0.5 text-[11px] font-medium text-sage-800 ring-1 ring-sage-200/70">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-500" />
              Đã lưu nháp
            </span>
          ) : null}
          {!previewMode ? (
            <button
              className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                canvasScale === 85
                  ? "bg-sage-700 text-white"
                  : "bg-sage-50 text-sage-800 ring-1 ring-sage-200 hover:bg-sage-100"
              }`}
              onClick={() => setCanvasScale(canvasScale === 100 ? 85 : 100)}
              title="Thu phóng khung xem"
              type="button"
            >
              {canvasScale}%
            </button>
          ) : null}
        </div>

        {/* Right: Reset, Preview, Save Draft, Publish, User */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            className="hidden h-9 items-center justify-center rounded-full border border-sage-200 bg-white px-3 text-xs font-semibold text-sage-900 transition hover:bg-sage-50 disabled:opacity-50 md:inline-flex"
            disabled={isSaving || isCompressing}
            onClick={handleResetDefault}
            type="button"
          >
            Đặt lại
          </button>

          <button
            className={`${
              previewMode ? "inline-flex" : "hidden md:inline-flex"
            } h-9 items-center justify-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition sm:px-3.5 ${
              previewMode
                ? "border-sage-700 bg-sage-100 text-sage-950"
                : "border-sage-200 bg-white text-sage-900 hover:bg-sage-50"
            }`}
            onClick={() => setPreviewMode((prev) => !prev)}
            type="button"
          >
            <span>{previewMode ? "← Sửa tiếp" : "👁 Xem trước"}</span>
          </button>

          <button
            className="inline-flex h-8 items-center justify-center rounded-full border border-sage-200 bg-white px-2.5 text-[11px] font-semibold text-sage-900 transition hover:bg-sage-50 disabled:opacity-60 sm:h-9 sm:px-3.5 sm:text-xs"
            disabled={isSaving || isCompressing}
            onClick={() => handleSaveToAccount("draft")}
            type="button"
          >
            Lưu nháp
          </button>

          <button
            className="inline-flex h-9 items-center justify-center rounded-full bg-sage-800 px-3.5 text-xs font-semibold text-white shadow-xs transition hover:bg-sage-900 disabled:opacity-60 sm:px-4"
            data-gsap-btn="primary"
            disabled={isSaving || isCompressing}
            onClick={() => handleSaveToAccount("published")}
            type="button"
          >
            {isSaving
              ? "Đang lưu..."
              : savedRecord
                ? "Cập nhật"
                : "Lưu & Xuất bản"}
          </button>

          {user ? (
            <div className="relative ml-0.5" ref={userMenuRef}>
              <button
                aria-expanded={userMenuOpen}
                aria-label="Tài khoản"
                className={`relative flex size-9 items-center justify-center rounded-full text-xs font-bold text-white transition ${
                  user.isUpgraded
                    ? "bg-gradient-to-tr from-amber-400 via-yellow-300 to-peach-500 p-[2px]"
                    : "bg-sage-700"
                }`}
                onClick={() => setUserMenuOpen((prev) => !prev)}
                type="button"
              >
                {user.avatarUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    alt={user.name}
                    className="size-full rounded-full object-cover"
                    referrerPolicy="no-referrer"
                    src={user.avatarUrl}
                  />
                ) : (
                  <span className="flex size-full items-center justify-center rounded-full bg-sage-700">
                    {getUserInitials(user.name)}
                  </span>
                )}
              </button>

              {userMenuOpen ? (
                <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-2xl border border-sage-100 bg-white p-2 text-xs shadow-lg">
                  <div className="border-b border-sage-100 px-3 py-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-semibold text-sage-950">
                        {user.name}
                      </p>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          planTier === "pro"
                            ? "bg-amber-500 text-white"
                            : planTier === "basic"
                              ? "bg-peach-500 text-white"
                              : "bg-sage-100 text-sage-800"
                        }`}
                      >
                        Gói {planLimits.name}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-sage-950/60">
                      {user.email}
                    </p>
                  </div>
                  <Link
                    className="mt-1 block w-full rounded-xl px-3 py-2 text-left font-medium text-sage-900 transition hover:bg-sage-50"
                    href="/bang-gia"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    {planTier === "pro" ? "Xem gói đang dùng" : "Nâng cấp gói"}
                  </Link>
                  <button
                    className="mt-0.5 w-full rounded-xl px-3 py-2 text-left font-medium text-red-700 transition hover:bg-red-50"
                    onClick={() => {
                      setUserMenuOpen(false);
                      void signOut();
                    }}
                    type="button"
                  >
                    Đăng xuất
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <Link
              className="hidden h-9 items-center justify-center rounded-full border border-sage-200 px-3 text-xs font-semibold text-sage-900 hover:bg-sage-50 md:inline-flex"
              href={`/dang-nhap?redirect=${encodeURIComponent(redirectTarget)}`}
            >
              Đăng nhập
            </Link>
          )}
        </div>
      </header>

      {/* Compact Notification Strip (only rendered when needed) */}
      {(hasRestorableDraft ||
        reachedInvitationLimit ||
        Boolean(saveError) ||
        saveState === "need-supabase" ||
        saveState === "need-auth" ||
        (saveState === "saved" && Boolean(savedRecord))) ? (
        <div className="shrink-0 space-y-2 border-b border-sage-200/80 bg-[#faf8f4] px-3 py-2 sm:px-4">
          {reachedInvitationLimit ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs text-amber-950">
              <p className="font-medium">
                Gói {planLimits.name} đã đạt tối đa {planLimits.maxInvitations} thiệp ({activeInvitationCount}/{planLimits.maxInvitations}). Hãy xóa bớt thiệp cũ trong Thiệp của tôi hoặc nâng cấp để lưu thêm.
              </p>
              <Link
                className="rounded-full bg-sage-800 px-3 py-1 font-semibold text-white hover:bg-sage-900"
                href={planTier === "free" ? "/thanh-toan?goi=basic" : "/bang-gia"}
              >
                Nâng cấp gói
              </Link>
            </div>
          ) : null}
          {hasRestorableDraft ? (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-sage-950">
              <p>Bạn có bản nháp đã chỉnh sửa trước đó trên trình duyệt này.</p>
              <div className="flex items-center gap-2">
                <button
                  className="rounded-full bg-sage-700 px-3 py-1 font-semibold text-white hover:bg-sage-800"
                  onClick={handleRestoreDraft}
                  type="button"
                >
                  Khôi phục nháp
                </button>
                <button
                  className="rounded-full border border-sage-200 bg-white px-3 py-1 font-medium text-sage-900 hover:bg-sage-50"
                  onClick={handleDismissDraft}
                  type="button"
                >
                  Bỏ qua
                </button>
              </div>
            </div>
          ) : null}

          {saveError ? (
            <p className="text-xs font-medium text-red-700">{saveError}</p>
          ) : null}

          {saveState === "need-supabase" ? (
            <p className="text-xs text-amber-900">
              Chưa có cấu hình Supabase (.env.local) — bản thiết kế đang được giữ tạm trên trình duyệt.
            </p>
          ) : null}

          {saveState === "need-auth" ? (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-sage-950">
              <p>Hãy đăng nhập để lưu thiệp vào tài khoản và tạo link chia sẻ.</p>
              <button
                className="rounded-full bg-sage-700 px-3.5 py-1 font-semibold text-white hover:bg-sage-800"
                onClick={() => {
                  try {
                    const token = crypto.randomUUID();
                    window.sessionStorage.setItem(
                      HANDOFF_KEY,
                      JSON.stringify({ token, draft: JSON.stringify(config) }),
                    );
                    const destination = new URL(
                      redirectTarget,
                      window.location.origin,
                    );
                    destination.searchParams.set("tiep-tuc", token);
                    router.push(
                      `/dang-nhap?redirect=${encodeURIComponent(
                        destination.pathname + destination.search,
                      )}`,
                    );
                  } catch {
                    setSaveError(
                      "Trình duyệt không đủ chỗ chuyển bản nháp qua đăng nhập. Hãy giảm số ảnh rồi thử lại.",
                    );
                  }
                }}
                type="button"
              >
                Đi tới trang đăng nhập &rarr;
              </button>
            </div>
          ) : null}

          {saveState === "saved" && savedRecord ? (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-950">
              <p>
                <span className="font-semibold">
                  {savedRecord.status === "published"
                    ? "Đã lưu & bật link chia sẻ:"
                    : "Đã lưu bản nháp:"}
                </span>{" "}
                <code>/thiep/{savedRecord.slug}</code>
                {strippedParticlesNotice ? (
                  <span className="ml-2 font-medium text-amber-800">
                    (Đã tự động gỡ hiệu ứng hạt theo gói Free)
                  </span>
                ) : null}
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  className="rounded-full bg-emerald-700 px-3 py-1 font-semibold text-white hover:bg-emerald-800"
                  onClick={handleCopyShareLink}
                  type="button"
                >
                  {copiedSlug ? "Đã sao chép link" : "Sao chép link"}
                </button>
                <Link
                  className="rounded-full border border-emerald-300 bg-white px-3 py-1 font-semibold text-emerald-900 hover:bg-emerald-100"
                  href={`/thiep/${savedRecord.slug}`}
                  target="_blank"
                >
                  Mở xem thiệp ↗
                </Link>
                <Link
                  className="rounded-full border border-emerald-300 bg-white px-3 py-1 font-semibold text-emerald-900 hover:bg-emerald-100"
                  href="/thiep-cua-toi"
                >
                  Thiệp của tôi
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Main Studio Area or Full Preview Mode */}
      <div className="flex min-h-0 flex-1 flex-col">
        {previewMode ? (
          <div className="h-full overflow-y-auto px-4 py-8 sm:p-10">
            <InvitationPreview
              autoPlayMusic
              cardTitle={templateLabel}
              config={config}
              enableMusic
              interactiveRsvp
              showBranding={planLimits.showBrandingWatermark}
            />
          </div>
        ) : (
          <div
            aria-busy={isSaving}
            className={`flex min-h-0 min-w-0 flex-1 flex-col ${
              isSaving ? "pointer-events-none opacity-65" : ""
            }`}
          >
            <StudioEditor
              canvasScale={canvasScale}
              content={config.content}
              layout={studioLayout}
              onContent={updateContent}
              onLayout={(layered) => applyConfig((prev) => ({ ...prev, layered }))}
              onTheme={updateTheme}
              onThemePatch={updateThemePatch}
              onToggleSection={toggleSection}
              onUploadState={setIsCompressing}
              planTier={planTier}
              sections={config.sections}
              theme={config.theme}
            />
          </div>
        )}
      </div>

      {particleGateTargetStatus ? (
        <div
          aria-labelledby="particle-upgrade-title"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-sage-950/50 p-4 backdrop-blur-[2px]"
          role="dialog"
        >
          <div className="w-full max-w-md rounded-3xl border border-sage-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                ★ Tính năng gói Basic / Pro
              </span>
              <button
                aria-label="Đóng hộp thoại"
                className="inline-flex size-8 items-center justify-center rounded-full text-sage-700 hover:bg-sage-100"
                onClick={() => setParticleGateTargetStatus(null)}
                type="button"
              >
                ✕
              </button>
            </div>

            <h2
              className="mt-3 text-lg font-bold text-sage-950"
              id="particle-upgrade-title"
            >
              Thiệp đang có Hiệu ứng hạt
            </h2>
            <p className="mt-2 text-sm leading-6 text-sage-950/75">
              Mẫu thiệp bạn chọn có lớp <strong>Hiệu ứng hạt</strong> (sao rơi,
              tuyết rơi, pháo hoa...). Tài khoản{" "}
              <strong>Gói Free</strong> không được xuất bản hoặc lưu thiệp có
              hiệu ứng hạt.
            </p>
            <p className="mt-2 text-xs leading-5 text-sage-950/65">
              Hãy nâng cấp lên gói <strong>Basic (49.000 ₫)</strong> hoặc{" "}
              <strong>Pro (99.000 ₫)</strong> để giữ trọn hiệu ứng, hoặc chọn
              gỡ hiệu ứng hạt để tiếp tục lưu bản miễn phí.
            </p>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-full bg-peach-500 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-peach-600"
                onClick={() => {
                  persistDraft(config);
                  setParticleGateTargetStatus(null);
                  router.push("/bang-gia");
                }}
                type="button"
              >
                Nâng cấp gói (49k / 99k) để giữ hiệu ứng &rarr;
              </button>

              <button
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-full border border-sage-300 bg-sage-50 px-5 py-2.5 text-sm font-semibold text-sage-900 transition hover:bg-sage-100"
                onClick={() => {
                  void handleConfirmStripParticlesAndSave();
                }}
                type="button"
              >
                Không nâng cấp, tự động gỡ hiệu ứng hạt &amp; lưu
              </button>

              <button
                className="inline-flex min-h-9 w-full cursor-pointer items-center justify-center rounded-full text-xs font-medium text-sage-700 transition hover:bg-sage-50"
                onClick={() => setParticleGateTargetStatus(null)}
                type="button"
              >
                Quay lại chỉnh sửa
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
