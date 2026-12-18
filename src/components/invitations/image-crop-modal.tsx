"use client";

import {
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

type AspectOptionId = "free" | "1:1" | "4:5" | "3:4" | "4:3";

const ASPECT_OPTIONS: {
  id: AspectOptionId;
  label: string;
  ratio: number | null;
}[] = [
  { id: "free", label: "Tự do", ratio: null },
  { id: "1:1", label: "1:1 Vuông", ratio: 1 },
  { id: "4:5", label: "4:5 Dọc", ratio: 4 / 5 },
  { id: "3:4", label: "3:4 Thẻ", ratio: 3 / 4 },
  { id: "4:3", label: "4:3 Ngang", ratio: 4 / 3 },
];

type CropRect = {
  height: number;
  width: number;
  x: number;
  y: number;
};

type CropDragSession =
  | {
      mode: "move";
      startClientX: number;
      startClientY: number;
      startCrop: CropRect;
    }
  | {
      corner: "nw" | "ne" | "sw" | "se";
      mode: "resize";
      startClientX: number;
      startClientY: number;
      startCrop: CropRect;
    };

function clamp(val: number, min: number, max: number) {
  return Math.min(max, Math.max(min, val));
}

export function ImageCropModal({
  onApply,
  onClose,
  src,
}: {
  onApply: (dataUrl: string) => void;
  onClose: () => void;
  src: string;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const dragRef = useRef<CropDragSession | null>(null);

  const [aspectId, setAspectId] = useState<AspectOptionId>("free");
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number }>({
    h: 0,
    w: 0,
  });
  const [crop, setCrop] = useState<CropRect>({
    height: 80,
    width: 80,
    x: 10,
    y: 10,
  });
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const activeRatio =
    ASPECT_OPTIONS.find((item) => item.id === aspectId)?.ratio ?? null;

  function applyAspectPreset(nextId: AspectOptionId) {
    setAspectId(nextId);
    const ratio =
      ASPECT_OPTIONS.find((item) => item.id === nextId)?.ratio ?? null;
    if (!ratio || !naturalSize.w || !naturalSize.h) {
      return;
    }

    // Percentage space relative to displayed image container (w% / h%)
    // visualW / visualH = (cropW/100 * naturalW) / (cropH/100 * naturalH) = ratio
    const imgAspect = naturalSize.w / naturalSize.h;
    const pctRatio = ratio / imgAspect;

    let nextW = 78;
    let nextH = nextW / pctRatio;
    if (nextH > 86) {
      nextH = 86;
      nextW = nextH * pctRatio;
    }
    if (nextW > 88) {
      nextW = 88;
      nextH = nextW / pctRatio;
    }

    setCrop({
      height: Math.round(nextH * 10) / 10,
      width: Math.round(nextW * 10) / 10,
      x: Math.round(((100 - nextW) / 2) * 10) / 10,
      y: Math.round(((100 - nextH) / 2) * 10) / 10,
    });
  }

  function resetCrop() {
    setAspectId("free");
    setCrop({ height: 84, width: 84, x: 8, y: 8 });
  }

  function startDrag(
    event: ReactPointerEvent<HTMLElement>,
    mode: "move" | "resize",
    corner?: "nw" | "ne" | "sw" | "se",
  ) {
    event.preventDefault();
    event.stopPropagation();
    const stage = stageRef.current;
    if (!stage) return;

    dragRef.current =
      mode === "move"
        ? {
            mode: "move",
            startClientX: event.clientX,
            startClientY: event.clientY,
            startCrop: crop,
          }
        : {
            corner: corner ?? "se",
            mode: "resize",
            startClientX: event.clientX,
            startClientY: event.clientY,
            startCrop: crop,
          };

    stage.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const session = dragRef.current;
    const stage = stageRef.current;
    if (!session || !stage) return;

    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const dxPct = ((event.clientX - session.startClientX) / rect.width) * 100;
    const dyPct = ((event.clientY - session.startClientY) / rect.height) * 100;
    const base = session.startCrop;

    if (session.mode === "move") {
      setCrop({
        height: base.height,
        width: base.width,
        x: clamp(base.x + dxPct, 0, 100 - base.width),
        y: clamp(base.y + dyPct, 0, 100 - base.height),
      });
      return;
    }

    const minSize = 14;
    let { height, width, x, y } = base;

    if (session.corner.includes("e")) {
      width = clamp(base.width + dxPct, minSize, 100 - base.x);
    }
    if (session.corner.includes("s")) {
      height = clamp(base.height + dyPct, minSize, 100 - base.y);
    }
    if (session.corner.includes("w")) {
      const nextW = clamp(base.width - dxPct, minSize, base.x + base.width);
      x = base.x + (base.width - nextW);
      width = nextW;
    }
    if (session.corner.includes("n")) {
      const nextH = clamp(base.height - dyPct, minSize, base.y + base.height);
      y = base.y + (base.height - nextH);
      height = nextH;
    }

    if (activeRatio && naturalSize.w > 0 && naturalSize.h > 0) {
      const imgAspect = naturalSize.w / naturalSize.h;
      const pctRatio = activeRatio / imgAspect;
      height = width / pctRatio;
      if (y + height > 100) {
        height = 100 - y;
        width = height * pctRatio;
      }
      if (x + width > 100) {
        width = 100 - x;
        height = width / pctRatio;
      }
    }

    setCrop({
      height: Math.max(minSize, Math.round(height * 10) / 10),
      width: Math.max(minSize, Math.round(width * 10) / 10),
      x: Math.round(clamp(x, 0, 100 - minSize) * 10) / 10,
      y: Math.round(clamp(y, 0, 100 - minSize) * 10) / 10,
    });
  }

  function endDrag(event: ReactPointerEvent<HTMLDivElement>) {
    if (!dragRef.current) return;
    dragRef.current = null;
    try {
      stageRef.current?.releasePointerCapture(event.pointerId);
    } catch {
      // Ignore if capture already released.
    }
  }

  async function handleConfirmCrop() {
    const img = imgRef.current;
    if (!img || !naturalSize.w || !naturalSize.h) return;

    setSaving(true);
    setErrorMsg("");
    try {
      const sx = Math.round((crop.x / 100) * naturalSize.w);
      const sy = Math.round((crop.y / 100) * naturalSize.h);
      const sw = Math.max(12, Math.round((crop.width / 100) * naturalSize.w));
      const sh = Math.max(12, Math.round((crop.height / 100) * naturalSize.h));

      const maxDim = 1080;
      const scale = Math.min(1, maxDim / Math.max(sw, sh, 1));
      const outW = Math.max(1, Math.round(sw * scale));
      const outH = Math.max(1, Math.round(sh * scale));

      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Trình duyệt không hỗ trợ xử lý ảnh.");
      }

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);

      let dataUrl = canvas.toDataURL("image/webp", 0.88);
      if (!dataUrl.startsWith("data:image/webp")) {
        dataUrl = canvas.toDataURL("image/jpeg", 0.88);
      }

      onApply(dataUrl);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Không thể cắt ảnh này (ảnh từ nguồn ngoài bị chặn bảo mật).",
      );
    } finally {
      setSaving(false);
    }
  }

  const outPxW = Math.round((crop.width / 100) * naturalSize.w);
  const outPxH = Math.round((crop.height / 100) * naturalSize.h);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-sage-200 bg-white shadow-[0_24px_70px_rgba(22,38,32,0.3)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-sage-100 px-5 py-3.5">
          <div>
            <h3 className="text-base font-bold text-sage-950">Cắt ảnh</h3>
            <p className="mt-0.5 text-xs text-sage-950/60">
              Kéo khung hoặc 4 góc để chọn vùng ảnh hiển thị đẹp nhất.
            </p>
          </div>
          <button
            aria-label="Đóng"
            className="flex size-8 items-center justify-center rounded-full text-sage-700 hover:bg-sage-100"
            onClick={onClose}
            type="button"
          >
            ✕
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sage-100 bg-[#faf8f4] px-5 py-2.5">
          <div className="flex flex-wrap gap-1.5">
            {ASPECT_OPTIONS.map((opt) => (
              <button
                className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                  aspectId === opt.id
                    ? "border-sage-700 bg-sage-700 text-white"
                    : "border-sage-200 bg-white text-sage-900 hover:bg-sage-50"
                }`}
                key={opt.id}
                onClick={() => applyAspectPreset(opt.id)}
                type="button"
              >
                {opt.label}
              </button>
            ))}
          </div>
          <button
            className="rounded-full border border-sage-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-sage-800 hover:bg-sage-50"
            onClick={resetCrop}
            type="button"
          >
            Đặt lại
          </button>
        </div>

        <div className="flex flex-1 items-center justify-center overflow-hidden bg-[#18221d] p-4">
          <div
            className="relative inline-block max-h-[54vh] max-w-full select-none overflow-hidden rounded-lg touch-none"
            onPointerCancel={endDrag}
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
            ref={stageRef}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt="Ảnh cần cắt"
              className="block max-h-[54vh] max-w-full object-contain"
              crossOrigin="anonymous"
              draggable={false}
              onLoad={(e) => {
                const img = e.currentTarget;
                setNaturalSize({
                  h: img.naturalHeight,
                  w: img.naturalWidth,
                });
              }}
              ref={imgRef}
              src={src}
            />

            {/* Dark outer mask via large box-shadow */}
            <div
              className="absolute cursor-move border-2 border-white shadow-[0_0_0_9999px_rgba(12,18,15,0.58)]"
              onPointerDown={(e) => startDrag(e, "move")}
              style={{
                height: `${crop.height}%`,
                left: `${crop.x}%`,
                top: `${crop.y}%`,
                width: `${crop.width}%`,
              }}
            >
              {/* Rule of thirds grid */}
              <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                <span className="border-b border-r border-white/30" />
                <span className="border-b border-r border-white/30" />
                <span className="border-b border-white/30" />
                <span className="border-b border-r border-white/30" />
                <span className="border-b border-r border-white/30" />
                <span className="border-b border-white/30" />
                <span className="border-r border-white/30" />
                <span className="border-r border-white/30" />
                <span />
              </div>

              {(
                [
                  ["nw", "-left-2 -top-2 cursor-nwse-resize"],
                  ["ne", "-right-2 -top-2 cursor-nesw-resize"],
                  ["sw", "-bottom-2 -left-2 cursor-nesw-resize"],
                  ["se", "-bottom-2 -right-2 cursor-nwse-resize"],
                ] as const
              ).map(([corner, posClass]) => (
                <button
                  aria-label={`Kéo góc ${corner}`}
                  className={`absolute size-4 rounded-full border-2 border-sage-800 bg-white shadow-sm ${posClass}`}
                  key={corner}
                  onPointerDown={(e) => startDrag(e, "resize", corner)}
                  type="button"
                />
              ))}
            </div>
          </div>
        </div>

        {errorMsg ? (
          <p className="bg-red-50 px-5 py-2 text-xs font-medium text-red-700">
            {errorMsg}
          </p>
        ) : null}

        <div className="flex items-center justify-between border-t border-sage-100 bg-white px-5 py-3.5">
          <span className="text-xs text-sage-950/65">
            {naturalSize.w > 0 ? `Kích thước cắt: ${outPxW} × ${outPxH} px` : "Đang tải ảnh..."}
          </span>
          <div className="flex items-center gap-2">
            <button
              className="rounded-full border border-sage-200 px-4 py-2 text-xs font-semibold text-sage-900 hover:bg-sage-50"
              onClick={onClose}
              type="button"
            >
              Hủy
            </button>
            <button
              className="rounded-full bg-sage-700 px-5 py-2 text-xs font-semibold text-white hover:bg-sage-800 disabled:opacity-50"
              disabled={saving || naturalSize.w === 0}
              onClick={handleConfirmCrop}
              type="button"
            >
              {saving ? "Đang cắt..." : "Áp dụng cắt ảnh"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
