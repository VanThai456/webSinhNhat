"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import {
  resolveGoogleMapsEmbedUrl,
  resolveGoogleMapsLink,
  type InvitationDetails,
  type InvitationSections,
} from "@/lib/invitation-config";
import {
  PARTICLE_DENSITY_OPTIONS,
  PARTICLE_SIZE_OPTIONS,
  type CalendarMarkerId,
  type CalendarStyleId,
  type CountdownStyleId,
  type DetailsStyleId,
  type LayerAnimationSpeed,
  type MapStyleId,
  type ParticleDensityId,
  type ParticlePresetId,
  type ParticleSizeId,
  type RsvpStyleId,
} from "@/lib/studio-assets";

const WEEK_DAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

function parseTargetDate(raw?: string): { day: number; month: number; year: number } {
  if (raw) {
    const parts = raw.split("-").map(Number);
    if (parts[0] > 1900 && parts[1] >= 1 && parts[1] <= 12 && parts[2] >= 1) {
      return { day: parts[2], month: parts[1], year: parts[0] };
    }
  }
  return { day: 20, month: 12, year: 2026 };
}

export function CalendarWidget({
  accentColor,
  dateValue,
  marker,
  markerScale = 100,
  styleVariant,
  textColor,
}: {
  accentColor: string;
  dateValue?: string;
  marker: CalendarMarkerId;
  markerScale?: number;
  styleVariant: CalendarStyleId;
  textColor: string;
}) {
  const { day, month, year } = parseTargetDate(dateValue);
  const firstDay = new Date(year, month - 1, 1);
  // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month, 0).getDate();

  const cells: (number | null)[] = [];
  for (let i = 0; i < startOffset; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);

  const markerScaleFactor = Math.max(0.65, Math.min(1.45, markerScale / 100));

  const effectiveCellTextColor = styleVariant === "dark" ? "#f4f7f5" : textColor;

  const renderGrid = (cellBg?: string) => (
    <div className="grid grid-cols-7 gap-x-[1.6%] gap-y-[1.2%] text-center">
      {WEEK_DAYS.map((wd) => (
        <span
          className={`pb-[3%] font-semibold ${
            styleVariant === "framed"
              ? "border-b border-current/20 opacity-75"
              : styleVariant === "minimal"
                ? "border-b border-current/30 pb-[6%] opacity-65"
                : "opacity-60"
          }`}
          key={wd}
          style={{ fontSize: "2.6cqw" }}
        >
          {wd}
        </span>
      ))}
      {cells.map((cell, idx) => {
        const isTarget = cell === day;
        return (
          <div
            className={`relative flex aspect-[1.42/1] items-center justify-center ${
              cellBg && cell ? "rounded-md" : ""
            }`}
            key={`${idx}-${cell ?? "empty"}`}
            style={cellBg && cell && !isTarget ? { backgroundColor: cellBg } : undefined}
          >
            {isTarget ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
                style={{ transform: `scale(${markerScaleFactor})` }}
              >
                <MarkerShape color={accentColor} marker={marker} />
              </span>
            ) : null}
            <span
              className={`relative z-10 font-semibold ${
                isTarget ? "text-white" : ""
              }`}
              style={{
                color:
                  isTarget && marker === "ring"
                    ? accentColor
                    : isTarget
                      ? "#ffffff"
                      : effectiveCellTextColor,
                fontSize: "2.95cqw",
              }}
            >
              {cell ?? ""}
            </span>
          </div>
        );
      })}
    </div>
  );

  if (styleVariant === "arch") {
    return (
      <div
        className="relative flex size-full flex-col justify-between overflow-hidden px-[8%] pb-[6%] pt-[12%]"
        style={{
          backgroundColor: "rgba(255,255,255,0.96)",
          border: `2px solid ${accentColor}`,
          borderBottomLeftRadius: "1rem",
          borderBottomRightRadius: "1rem",
          borderTopLeftRadius: "50% 34%",
          borderTopRightRadius: "50% 34%",
          boxShadow: "0 14px 32px rgba(22,38,32,0.08)",
          color: textColor,
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[2.5%]"
          style={{
            border: `1px solid ${accentColor}45`,
            borderBottomLeftRadius: "0.75rem",
            borderBottomRightRadius: "0.75rem",
            borderTopLeftRadius: "50% 34%",
            borderTopRightRadius: "50% 34%",
          }}
        />
        <div className="relative z-10 shrink-0 text-center">
          <p
            className="font-semibold uppercase tracking-[0.22em] opacity-65"
            style={{ color: accentColor, fontSize: "2.3cqw" }}
          >
            Save the Date
          </p>
          <p
            className="font-[family-name:var(--font-lora)] font-bold"
            style={{ color: accentColor, fontSize: "4.8cqw" }}
          >
            Tháng {month} · {year}
          </p>
        </div>
        <div className="relative z-10 my-auto">{renderGrid()}</div>
      </div>
    );
  }

  if (styleVariant === "framed") {
    return (
      <div
        className="relative flex size-full flex-col justify-between overflow-hidden rounded-sm p-[6%]"
        style={{
          backgroundColor: "#fffdf9",
          border: `2px solid ${accentColor}`,
          boxShadow: "0 12px 28px rgba(22,38,32,0.08)",
          color: textColor,
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[2.6%] border"
          style={{ borderColor: `${accentColor}66` }}
        />
        <div className="relative z-10 shrink-0 border-b pb-[2.5%] text-center" style={{ borderColor: `${accentColor}45` }}>
          <span
            className="font-[family-name:var(--font-lora)] font-bold uppercase tracking-[0.14em]"
            style={{ color: accentColor, fontSize: "4.4cqw" }}
          >
            Tháng {month} — {year}
          </span>
        </div>
        <div className="relative z-10 my-auto pt-[2%]">{renderGrid()}</div>
      </div>
    );
  }

  if (styleVariant === "minimal") {
    return (
      <div
        className="flex size-full flex-col justify-between overflow-hidden bg-transparent px-[3%] py-[4%]"
        style={{ color: textColor }}
      >
        <div className="flex shrink-0 items-end justify-between border-b-2 pb-[2.5%]" style={{ borderColor: accentColor }}>
          <span
            className="font-[family-name:var(--font-lora)] font-bold leading-none"
            style={{ color: accentColor, fontSize: "6cqw" }}
          >
            Tháng {month}
          </span>
          <span
            className="font-semibold tracking-[0.2em] opacity-75"
            style={{ fontSize: "3cqw" }}
          >
            {year}
          </span>
        </div>
        <div className="my-auto pt-[2%]">{renderGrid()}</div>
      </div>
    );
  }

  if (styleVariant === "soft") {
    return (
      <div
        className="relative flex size-full flex-col justify-between overflow-visible rounded-[1.4rem] px-[6%] pb-[5%] pt-[8%]"
        style={{
          backgroundColor: `${accentColor}16`,
          border: `1.5px solid ${accentColor}45`,
          color: textColor,
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-[3%] inset-x-[14%] flex justify-between"
        >
          {[0, 1, 2, 3].map((ring) => (
            <span
              className="h-[13px] w-[7px] rounded-full border-2 bg-white shadow-xs"
              key={ring}
              style={{ borderColor: accentColor }}
            />
          ))}
        </div>
        <div className="flex shrink-0 items-center justify-between gap-2 pb-[2%]">
          <span
            className="rounded-full px-[4.5%] py-[1.2%] font-bold text-white"
            style={{ backgroundColor: accentColor, fontSize: "4cqw" }}
          >
            Tháng {month}
          </span>
          <span
            className="font-bold opacity-75"
            style={{ color: accentColor, fontSize: "3.7cqw" }}
          >
            {year}
          </span>
        </div>
        <div className="my-auto">{renderGrid("rgba(255,255,255,0.68)")}</div>
      </div>
    );
  }

  if (styleVariant === "notebook") {
    return (
      <div
        className="relative flex size-full flex-col justify-between overflow-hidden rounded-2xl p-[5.5%]"
        style={{
          backgroundColor: "#fffaf4",
          border: `1.5px dashed ${accentColor}`,
          boxShadow: "0 10px 26px rgba(22,38,32,0.07)",
          color: textColor,
        }}
      >
        <div
          className="flex shrink-0 items-center justify-between gap-2 border-b border-dashed pb-[3%]"
          style={{ borderColor: `${accentColor}75` }}
        >
          <div className="flex items-center gap-2">
            <span
              className="flex items-center justify-center rounded-lg px-[3.5%] py-[1.2%] font-bold text-white"
              style={{ backgroundColor: accentColor, fontSize: "4.2cqw" }}
            >
              {String(day).padStart(2, "0")}
            </span>
            <div className="leading-tight">
              <p
                className="font-bold uppercase tracking-[0.14em]"
                style={{ color: accentColor, fontSize: "2.8cqw" }}
              >
                Tháng {month}
              </p>
              <p className="font-medium opacity-70" style={{ fontSize: "2.7cqw" }}>
                Năm {year}
              </p>
            </div>
          </div>
          <span
            className="rounded-full border px-[3%] py-[1%] font-semibold uppercase tracking-wider"
            style={{ borderColor: `${accentColor}66`, color: accentColor, fontSize: "2.2cqw" }}
          >
            Ngày tiệc
          </span>
        </div>
        <div className="my-auto pt-[2%]">{renderGrid()}</div>
      </div>
    );
  }

  if (styleVariant === "polaroid") {
    return (
      <div
        className="flex size-full flex-col justify-between overflow-hidden rounded-lg bg-white px-[5.5%] pb-[7%] pt-[5.5%] shadow-[0_14px_34px_rgba(22,38,32,0.12)]"
        style={{ border: "1px solid rgba(22,38,32,0.08)", color: textColor }}
      >
        <div
          className="flex flex-1 flex-col justify-between rounded-sm border p-[4.5%]"
          style={{ backgroundColor: `${accentColor}0d`, borderColor: `${accentColor}30` }}
        >
          <div className="flex shrink-0 items-center justify-between border-b pb-[2%]" style={{ borderColor: `${accentColor}25` }}>
            <span className="font-bold uppercase tracking-[0.14em]" style={{ color: accentColor, fontSize: "3.4cqw" }}>
              Tháng {month}
            </span>
            <span className="font-semibold opacity-65" style={{ fontSize: "2.8cqw" }}>
              {year}
            </span>
          </div>
          <div className="my-auto pt-[2%]">{renderGrid()}</div>
        </div>
        <p
          className="mt-[4%] shrink-0 text-center font-[family-name:var(--font-lora)] italic opacity-80"
          style={{ color: accentColor, fontSize: "3.2cqw" }}
        >
          Ngày kỷ niệm {String(day).padStart(2, "0")}/{String(month).padStart(2, "0")}/{year}
        </p>
      </div>
    );
  }

  if (styleVariant === "glass") {
    return (
      <div
        className="flex size-full flex-col justify-between overflow-hidden rounded-3xl border border-white/70 bg-white/60 p-[5.5%] shadow-[0_12px_32px_rgba(22,38,32,0.08)] backdrop-blur-md"
        style={{ color: textColor }}
      >
        <div className="flex shrink-0 items-center justify-between rounded-2xl bg-white/75 px-[4.5%] py-[2.5%]">
          <span className="font-bold" style={{ color: accentColor, fontSize: "4.4cqw" }}>
            Tháng {month}
          </span>
          <span
            className="rounded-full px-[3%] py-[0.6%] font-semibold text-white"
            style={{ backgroundColor: accentColor, fontSize: "2.6cqw" }}
          >
            {year}
          </span>
        </div>
        <div className="my-auto pt-[2%]">{renderGrid("rgba(255,255,255,0.55)")}</div>
      </div>
    );
  }

  if (styleVariant === "floral") {
    return (
      <div
        className="relative flex size-full flex-col justify-between overflow-hidden rounded-2xl p-[6.5%]"
        style={{
          backgroundColor: "#fffcf7",
          border: `1.5px solid ${accentColor}55`,
          color: textColor,
        }}
      >
        <svg aria-hidden="true" className="pointer-events-none absolute left-1.5 top-1.5 size-[14%]" fill="none" viewBox="0 0 36 36">
          <path d="M4 22C4 12 12 4 22 4" stroke={accentColor} strokeLinecap="round" strokeWidth="1.8" />
          <circle cx="9" cy="9" fill={accentColor} fillOpacity="0.35" r="3" />
          <circle cx="15" cy="6" fill={accentColor} fillOpacity="0.25" r="2" />
        </svg>
        <svg aria-hidden="true" className="pointer-events-none absolute right-1.5 top-1.5 size-[14%] -scale-x-100" fill="none" viewBox="0 0 36 36">
          <path d="M4 22C4 12 12 4 22 4" stroke={accentColor} strokeLinecap="round" strokeWidth="1.8" />
          <circle cx="9" cy="9" fill={accentColor} fillOpacity="0.35" r="3" />
          <circle cx="15" cy="6" fill={accentColor} fillOpacity="0.25" r="2" />
        </svg>
        <div className="relative z-10 shrink-0 text-center">
          <p className="font-[family-name:var(--font-lora)] font-bold" style={{ color: accentColor, fontSize: "4.6cqw" }}>
            Tháng {month} · {year}
          </p>
          <div className="mx-auto mt-[1.5%] h-px w-[36%]" style={{ backgroundColor: `${accentColor}45` }} />
        </div>
        <div className="relative z-10 my-auto pt-[2%]">{renderGrid()}</div>
      </div>
    );
  }

  if (styleVariant === "dark") {
    return (
      <div
        className="flex size-full flex-col justify-between overflow-hidden rounded-2xl p-[6%] shadow-[0_16px_36px_rgba(0,0,0,0.22)]"
        style={{
          backgroundColor: "#17221d",
          border: `1.5px solid ${accentColor}`,
          color: "#f4f7f5",
        }}
      >
        <div className="flex shrink-0 items-baseline justify-between border-b border-white/15 pb-[2.5%]">
          <span className="font-[family-name:var(--font-lora)] font-bold" style={{ color: accentColor, fontSize: "4.8cqw" }}>
            Tháng {month}
          </span>
          <span className="font-semibold tracking-[0.18em] text-white/75" style={{ fontSize: "3cqw" }}>
            {year}
          </span>
        </div>
        <div className="my-auto pt-[2%]">{renderGrid("rgba(255,255,255,0.06)")}</div>
      </div>
    );
  }

  return (
    <div
      className="flex size-full flex-col justify-between overflow-hidden rounded-2xl bg-white shadow-[0_12px_30px_rgba(22,38,32,0.09)]"
      style={{ border: `1px solid ${accentColor}30`, color: textColor }}
    >
      <div
        className="flex shrink-0 items-baseline justify-between gap-2 px-[6%] py-[3.8%] text-white"
        style={{ backgroundColor: accentColor }}
      >
        <span
          className="font-[family-name:var(--font-lora)] font-bold"
          style={{ fontSize: "4.8cqw" }}
        >
          Tháng {month}
        </span>
        <span
          className="rounded-full bg-white/20 px-[3%] py-[0.5%] font-semibold"
          style={{ fontSize: "3cqw" }}
        >
          {year}
        </span>
      </div>
      <div className="my-auto p-[5%]">{renderGrid()}</div>
    </div>
  );
}

function MarkerShape({
  color,
  marker,
}: {
  color: string;
  marker: CalendarMarkerId;
}) {
  if (marker === "circle") {
    return (
      <span
        className="block size-[82%] rounded-full"
        style={{ backgroundColor: color }}
      />
    );
  }
  if (marker === "ring") {
    return (
      <span
        className="block size-[84%] rounded-full border-2"
        style={{ borderColor: color }}
      />
    );
  }
  if (marker === "star") {
    return (
      <svg className="size-[95%]" fill={color} viewBox="0 0 24 24">
        <path d="M12 2l3 6.2 6.8 1-4.9 4.8 1.2 6.8L12 17.5 5.9 20.8l1.2-6.8L2.2 9.2 9 8.2 12 2z" />
      </svg>
    );
  }
  if (marker === "cake") {
    return (
      <svg className="size-[92%]" fill={color} viewBox="0 0 24 24">
        <rect height="9" rx="2" width="18" x="3" y="12" />
        <rect height="4" width="2" x="11" y="7" />
        <circle cx="12" cy="4.5" fill="#fbbf24" r="2" />
      </svg>
    );
  }
  return (
    <svg className="size-[96%]" fill={color} viewBox="0 0 24 24">
      <path d="M12 21s-7.5-4.7-9.6-9C.9 8.8 2.8 5 6.5 5c2.2 0 4.1 1.2 5.5 3 1.4-1.8 3.3-3 5.5-3 3.7 0 5.6 3.8 4.1 7-2.1 4.3-9.6 9-9.6 9z" />
    </svg>
  );
}

type RemainingTime = {
  days: number;
  hours: number;
  minutes: number;
};

function computeRemaining(dateStr?: string, timeStr?: string): RemainingTime {
  if (!dateStr) {
    return { days: 12, hours: 8, minutes: 30 };
  }
  const cleanTime = timeStr && /^\d{2}:\d{2}/.test(timeStr) ? timeStr : "18:00";
  const targetMs = Date.parse(`${dateStr}T${cleanTime}:00`);
  if (Number.isNaN(targetMs)) {
    return { days: 0, hours: 0, minutes: 0 };
  }
  const diffMs = Math.max(0, targetMs - Date.now());
  const totalMinutes = Math.floor(diffMs / 60_000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  return { days, hours, minutes };
}

export function CountdownWidget({
  accentColor,
  bgColor,
  dateValue,
  styleVariant = "default",
  textColor,
  timeValue,
}: {
  accentColor: string;
  bgColor: string;
  dateValue?: string;
  styleVariant?: CountdownStyleId;
  textColor: string;
  timeValue?: string;
}) {
  const [remaining, setRemaining] = useState<RemainingTime | null>(null);

  useEffect(() => {
    const update = () => setRemaining(computeRemaining(dateValue, timeValue));
    const init = window.setTimeout(update, 0);
    const interval = window.setInterval(update, 30_000);
    return () => {
      window.clearTimeout(init);
      window.clearInterval(interval);
    };
  }, [dateValue, timeValue]);

  const blocks = [
    { label: "Ngày", value: remaining ? String(remaining.days).padStart(2, "0") : "--" },
    { label: "Giờ", value: remaining ? String(remaining.hours).padStart(2, "0") : "--" },
    { label: "Phút", value: remaining ? String(remaining.minutes).padStart(2, "0") : "--" },
  ];

  if (styleVariant === "boxes") {
    return (
      <div className="grid size-full grid-cols-3 items-stretch gap-[3.5%]" style={{ color: textColor }}>
        {blocks.map((item) => (
          <div
            className="flex flex-col items-center justify-center rounded-2xl border px-[4%] py-[5%] shadow-[0_8px_20px_rgba(22,38,32,0.08)]"
            key={item.label}
            style={{
              backgroundColor: bgColor || "#ffffff",
              borderColor: `${accentColor}38`,
              borderTop: `3px solid ${accentColor}`,
            }}
          >
            <span
              className="font-extrabold leading-none tabular-nums"
              style={{ color: accentColor, fontSize: "5.4cqw" }}
            >
              {item.value}
            </span>
            <span className="mt-[6%] font-semibold uppercase tracking-wider opacity-65" style={{ fontSize: "2.3cqw" }}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (styleVariant === "circles") {
    return (
      <div className="grid size-full grid-cols-3 items-center gap-[4%]" style={{ color: textColor }}>
        {blocks.map((item) => (
          <div className="flex h-full items-center justify-center" key={item.label}>
            <div
              className="flex aspect-square h-full max-h-full max-w-full flex-col items-center justify-center rounded-full shadow-xs"
              style={{
                backgroundColor: bgColor || "#ffffff",
                border: `2px solid ${accentColor}`,
                boxShadow: `inset 0 0 0 3px ${accentColor}22`,
              }}
            >
              <span
                className="font-bold leading-none tabular-nums"
                style={{ color: accentColor, fontSize: "4.6cqw" }}
              >
                {item.value}
              </span>
              <span className="mt-[4%] font-semibold uppercase opacity-70" style={{ fontSize: "2.1cqw" }}>
                {item.label}
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (styleVariant === "pill") {
    return (
      <div
        className="grid size-full grid-cols-3 items-center divide-x divide-white/25 rounded-full px-[4%] py-[2%] text-center shadow-[0_10px_28px_rgba(22,38,32,0.14)]"
        style={{
          backgroundColor: accentColor,
          color: "#ffffff",
        }}
      >
        {blocks.map((item) => (
          <div className="flex flex-col items-center justify-center px-[2%]" key={item.label}>
            <span
              className="font-bold leading-none tabular-nums"
              style={{ fontSize: "5cqw" }}
            >
              {item.value}
            </span>
            <span className="mt-[3%] font-medium uppercase tracking-[0.16em] text-white/85" style={{ fontSize: "2.2cqw" }}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (styleVariant === "flip") {
    return (
      <div className="grid size-full grid-cols-3 items-stretch gap-[3.5%]">
        {blocks.map((item) => (
          <div className="flex flex-col items-center justify-center gap-[6%]" key={item.label}>
            <div
              className="relative flex w-full flex-1 items-center justify-center overflow-hidden rounded-xl shadow-[0_8px_18px_rgba(15,23,42,0.18)]"
              style={{ backgroundColor: textColor || "#162620", color: "#ffffff" }}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/35"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-white/[0.06]"
              />
              <span
                className="relative z-10 font-bold leading-none tabular-nums"
                style={{ fontSize: "5.4cqw" }}
              >
                {item.value}
              </span>
            </div>
            <span
              className="shrink-0 font-bold uppercase tracking-[0.16em]"
              style={{ color: accentColor, fontSize: "2.2cqw" }}
            >
              {item.label}
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (styleVariant === "ticket") {
    return (
      <div
        className="flex size-full flex-col justify-between overflow-hidden rounded-2xl px-[5%] py-[3.5%]"
        style={{
          backgroundColor: bgColor || "#fffaf4",
          border: `1.5px dashed ${accentColor}`,
          color: textColor,
        }}
      >
        <p
          className="text-center font-bold uppercase tracking-[0.22em]"
          style={{ color: accentColor, fontSize: "2.1cqw" }}
        >
          Đếm ngược ngày vui
        </p>
        <div className="flex items-center justify-around gap-1">
          {blocks.map((item, idx) => (
            <div className="contents" key={item.label}>
              <div className="flex flex-col items-center justify-center">
                <span
                  className="font-[family-name:var(--font-lora)] font-bold leading-none tabular-nums"
                  style={{ color: textColor, fontSize: "5cqw" }}
                >
                  {item.value}
                </span>
                <span className="mt-[4%] font-medium opacity-70" style={{ fontSize: "2.2cqw" }}>
                  {item.label}
                </span>
              </div>
              {idx < blocks.length - 1 ? (
                <span
                  className="pb-[3%] font-bold opacity-50"
                  style={{ color: accentColor, fontSize: "4.4cqw" }}
                >
                  :
                </span>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (styleVariant === "glass") {
    return (
      <div
        className="grid size-full grid-cols-3 items-center gap-[3.5%] rounded-full border border-white/75 bg-white/60 px-[4%] py-[2.5%] text-center shadow-[0_10px_28px_rgba(22,38,32,0.09)] backdrop-blur-md"
        style={{ color: textColor }}
      >
        {blocks.map((item) => (
          <div
            className="flex flex-col items-center justify-center rounded-full bg-white/70 py-[6%]"
            key={item.label}
          >
            <span className="font-extrabold leading-none tabular-nums" style={{ color: accentColor, fontSize: "4.8cqw" }}>
              {item.value}
            </span>
            <span className="mt-[3%] font-semibold uppercase opacity-70" style={{ fontSize: "2.1cqw" }}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (styleVariant === "diamonds") {
    return (
      <div className="grid size-full grid-cols-3 items-center gap-[4%]" style={{ color: textColor }}>
        {blocks.map((item) => (
          <div className="relative flex h-full items-center justify-center" key={item.label}>
            <div
              aria-hidden="true"
              className="aspect-square h-[76%] rotate-45 rounded-xl border-2 shadow-xs"
              style={{
                backgroundColor: bgColor || "#ffffff",
                borderColor: accentColor,
              }}
            />
            <div className="relative z-10 flex flex-col items-center justify-center">
              <span className="font-bold leading-none tabular-nums" style={{ color: accentColor, fontSize: "4.4cqw" }}>
                {item.value}
              </span>
              <span className="mt-[4%] font-semibold uppercase opacity-75" style={{ fontSize: "2cqw" }}>
                {item.label}
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (styleVariant === "banner") {
    return (
      <div
        className="flex size-full flex-col justify-between overflow-hidden rounded-xl border shadow-xs"
        style={{
          backgroundColor: bgColor || "#ffffff",
          borderColor: `${accentColor}45`,
          color: textColor,
        }}
      >
        <div
          className="py-[1.6%] text-center font-bold uppercase tracking-[0.22em] text-white"
          style={{ backgroundColor: accentColor, fontSize: "2cqw" }}
        >
          Sắp đến giờ G
        </div>
        <div className="grid flex-1 grid-cols-3 items-center divide-x px-[4%] text-center">
          {blocks.map((item) => (
            <div className="flex flex-col items-center justify-center" key={item.label} style={{ borderColor: `${accentColor}25` }}>
              <span className="font-extrabold leading-none tabular-nums" style={{ color: accentColor, fontSize: "4.8cqw" }}>
                {item.value}
              </span>
              <span className="mt-[2%] font-medium opacity-70" style={{ fontSize: "2.2cqw" }}>
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (styleVariant === "minimal") {
    return (
      <div className="flex size-full items-center justify-around bg-transparent px-[3%] text-center" style={{ color: textColor }}>
        {blocks.map((item, idx) => (
          <div className="contents" key={item.label}>
            <div className="flex flex-col items-center justify-center">
              <span
                className="font-[family-name:var(--font-lora)] font-bold leading-none tabular-nums"
                style={{ color: accentColor, fontSize: "6cqw" }}
              >
                {item.value}
              </span>
              <span className="mt-[5%] font-semibold uppercase tracking-[0.2em] opacity-70" style={{ fontSize: "2.1cqw" }}>
                {item.label}
              </span>
            </div>
            {idx < blocks.length - 1 ? (
              <span className="text-[4.5cqw] font-light opacity-30">/</span>
            ) : null}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      className="grid size-full grid-cols-3 items-center divide-x rounded-2xl border px-[4%] py-[3%] text-center shadow-xs"
      style={{
        backgroundColor: bgColor,
        borderColor: `${accentColor}35`,
        color: textColor,
      }}
    >
      {blocks.map((item) => (
        <div
          className="flex flex-col items-center justify-center"
          key={item.label}
          style={{ borderColor: `${accentColor}22` }}
        >
          <span
            className="font-bold leading-none tabular-nums"
            style={{ color: accentColor, fontSize: "5.2cqw" }}
          >
            {item.value}
          </span>
          <span className="mt-[4%] opacity-70" style={{ fontSize: "2.6cqw" }}>
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
}

export function DetailsWidget({
  accentColor,
  bgColor,
  content,
  interactive = false,
  sections,
  styleVariant = "default",
  textColor,
}: {
  accentColor: string;
  bgColor: string;
  content: InvitationDetails;
  interactive?: boolean;
  sections?: InvitationSections;
  styleVariant?: DetailsStyleId;
  textColor: string;
}) {
  const formattedDate = content.date
    ? content.date.split("-").reverse().join("/")
    : "";
  const mapUrl = resolveGoogleMapsLink(content.mapUrl, content.venue);
  const showMessage = (sections?.showMessage ?? true) && Boolean(content.message);
  const showMap = (sections?.showVenueMap ?? true) && Boolean(mapUrl);
  const dateTimeText =
    [content.time, formattedDate].filter(Boolean).join(" · ") ||
    "Chưa nhập ngày giờ";
  const venueText = content.venue || "Chưa nhập địa điểm tổ chức";

  const renderMapCta = (filled = false) => {
    if (!showMap || !mapUrl) return null;
    const className =
      "mt-[3.5%] inline-flex items-center gap-1 rounded-full border px-[4.5%] py-[1.6%] font-semibold transition";
    const style = filled
      ? {
          backgroundColor: accentColor,
          borderColor: accentColor,
          color: "#ffffff",
          fontSize: "2.7cqw",
        }
      : {
          borderColor: `${accentColor}55`,
          color: accentColor,
          fontSize: "2.7cqw",
        };
    if (interactive) {
      return (
        <span className={className} style={style}>
          Mở Google Maps ↗
        </span>
      );
    }
    return (
      <a
        className={`${className} hover:opacity-85`}
        href={mapUrl}
        rel="noreferrer"
        style={style}
        target="_blank"
      >
        Mở Google Maps ↗
      </a>
    );
  };

  if (styleVariant === "framed") {
    return (
      <div
        className="relative flex size-full flex-col items-center justify-center overflow-hidden rounded-sm px-[8%] py-[6%] text-center"
        style={{
          background: bgColor || "#fffdf9",
          border: `2px solid ${accentColor}`,
          boxShadow: "0 12px 28px rgba(22,38,32,0.08)",
          color: textColor || "#162620",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[2.8%] border"
          style={{ borderColor: `${accentColor}55` }}
        />
        <p
          className="relative z-10 font-semibold uppercase tracking-[0.22em]"
          style={{ color: accentColor, fontSize: "2.4cqw" }}
        >
          Trân trọng kính mời
        </p>
        <h3
          className="relative z-10 mt-[2%] font-[family-name:var(--font-lora)] font-bold leading-tight"
          style={{ fontSize: "4.6cqw" }}
        >
          Thông tin buổi tiệc
        </h3>
        <div
          aria-hidden="true"
          className="relative z-10 my-[2.5%] h-px w-[34%]"
          style={{ backgroundColor: `${accentColor}65` }}
        />
        <p className="relative z-10 font-semibold" style={{ fontSize: "3.2cqw" }}>
          {dateTimeText}
        </p>
        <p className="relative z-10 mt-[1.5%] opacity-85" style={{ fontSize: "3cqw" }}>
          {venueText}
        </p>
        {showMessage ? (
          <p
            className="relative z-10 mt-[2.5%] max-w-[92%] whitespace-pre-wrap leading-relaxed opacity-80"
            style={{ fontSize: "2.8cqw" }}
          >
            {content.message}
          </p>
        ) : null}
        <div className="relative z-10">{renderMapCta()}</div>
      </div>
    );
  }

  if (styleVariant === "ticket") {
    return (
      <div
        className="flex size-full flex-col justify-between overflow-hidden rounded-2xl p-[5.5%] text-center"
        style={{
          background: bgColor || "#fffaf4",
          border: `1.5px dashed ${accentColor}`,
          color: textColor || "#162620",
        }}
      >
        <div
          className="flex items-center justify-between gap-2 border-b border-dashed pb-[3%]"
          style={{ borderColor: `${accentColor}65` }}
        >
          <span
            className="font-bold uppercase tracking-[0.18em]"
            style={{ color: accentColor, fontSize: "2.5cqw" }}
          >
            Thư mời dự tiệc
          </span>
          <span
            className="rounded-full px-[3%] py-[0.8%] font-bold text-white"
            style={{ backgroundColor: accentColor, fontSize: "2.4cqw" }}
          >
            {formattedDate || "Party"}
          </span>
        </div>
        <div className="my-auto py-[2%]">
          <p className="font-bold" style={{ color: accentColor, fontSize: "4cqw" }}>
            {dateTimeText}
          </p>
          <p className="mt-[2%] font-semibold" style={{ fontSize: "3.1cqw" }}>
            {venueText}
          </p>
          {showMessage ? (
            <p
              className="mx-auto mt-[2.5%] max-w-[92%] whitespace-pre-wrap leading-relaxed opacity-80"
              style={{ fontSize: "2.75cqw" }}
            >
              {content.message}
            </p>
          ) : null}
        </div>
        <div>{renderMapCta(true)}</div>
      </div>
    );
  }

  if (styleVariant === "arch") {
    return (
      <div
        className="relative flex size-full flex-col items-center justify-center overflow-hidden px-[8%] pb-[6%] pt-[12%] text-center"
        style={{
          background: bgColor || "#ffffff",
          border: `2px solid ${accentColor}`,
          borderBottomLeftRadius: "1rem",
          borderBottomRightRadius: "1rem",
          borderTopLeftRadius: "50% 28%",
          borderTopRightRadius: "50% 28%",
          boxShadow: "0 14px 32px rgba(22,38,32,0.08)",
          color: textColor || "#162620",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[2.6%]"
          style={{
            border: `1px solid ${accentColor}45`,
            borderBottomLeftRadius: "0.75rem",
            borderBottomRightRadius: "0.75rem",
            borderTopLeftRadius: "50% 28%",
            borderTopRightRadius: "50% 28%",
          }}
        />
        <p
          className="relative z-10 font-semibold uppercase tracking-[0.2em]"
          style={{ color: accentColor, fontSize: "2.4cqw" }}
        >
          Trân trọng kính mời
        </p>
        <h3
          className="relative z-10 mt-[2%] font-[family-name:var(--font-lora)] font-bold"
          style={{ fontSize: "4.5cqw" }}
        >
          Thông tin buổi tiệc
        </h3>
        <p className="relative z-10 mt-[2.5%] font-semibold" style={{ fontSize: "3.2cqw" }}>
          {dateTimeText}
        </p>
        <p className="relative z-10 mt-[1.5%] opacity-85" style={{ fontSize: "3cqw" }}>
          {venueText}
        </p>
        {showMessage ? (
          <p
            className="relative z-10 mt-[2.5%] max-w-[90%] whitespace-pre-wrap leading-relaxed opacity-80"
            style={{ fontSize: "2.8cqw" }}
          >
            {content.message}
          </p>
        ) : null}
        <div className="relative z-10">{renderMapCta()}</div>
      </div>
    );
  }

  if (styleVariant === "timeline") {
    return (
      <div
        className="flex size-full flex-col justify-center overflow-hidden rounded-2xl border p-[6%] text-left shadow-xs"
        style={{
          background: bgColor || "#ffffff",
          borderColor: `${accentColor}30`,
          borderLeft: `5px solid ${accentColor}`,
          color: textColor || "#162620",
        }}
      >
        <p
          className="font-bold uppercase tracking-[0.18em]"
          style={{ color: accentColor, fontSize: "2.5cqw" }}
        >
          Lịch trình buổi tiệc
        </p>
        <div className="mt-[3%] space-y-[2.5%] border-l-2 pl-[4%]" style={{ borderColor: `${accentColor}35` }}>
          <div>
            <span className="font-semibold opacity-60" style={{ fontSize: "2.4cqw" }}>
              Thời gian
            </span>
            <p className="font-bold" style={{ fontSize: "3.3cqw" }}>
              {dateTimeText}
            </p>
          </div>
          <div>
            <span className="font-semibold opacity-60" style={{ fontSize: "2.4cqw" }}>
              Địa điểm
            </span>
            <p className="font-semibold" style={{ fontSize: "3cqw" }}>
              {venueText}
            </p>
          </div>
          {showMessage ? (
            <div>
              <span className="font-semibold opacity-60" style={{ fontSize: "2.4cqw" }}>
                Lời mời
              </span>
              <p className="whitespace-pre-wrap leading-relaxed opacity-85" style={{ fontSize: "2.75cqw" }}>
                {content.message}
              </p>
            </div>
          ) : null}
        </div>
        <div>{renderMapCta(true)}</div>
      </div>
    );
  }

  if (styleVariant === "minimal") {
    return (
      <div
        className="flex size-full flex-col items-center justify-center overflow-hidden bg-transparent px-[4%] py-[4%] text-center"
        style={{ color: textColor || "#162620" }}
      >
        <div
          className="w-full border-y py-[5%]"
          style={{ borderColor: `${accentColor}55` }}
        >
          <p
            className="font-semibold uppercase tracking-[0.22em]"
            style={{ color: accentColor, fontSize: "2.5cqw" }}
          >
            Trân trọng kính mời
          </p>
          <p className="mt-[2.5%] font-[family-name:var(--font-lora)] font-bold" style={{ fontSize: "4.4cqw" }}>
            {dateTimeText}
          </p>
          <p className="mt-[2%] font-medium opacity-85" style={{ fontSize: "3.1cqw" }}>
            {venueText}
          </p>
          {showMessage ? (
            <p
              className="mx-auto mt-[2.5%] max-w-[92%] whitespace-pre-wrap leading-relaxed opacity-80"
              style={{ fontSize: "2.8cqw" }}
            >
              {content.message}
            </p>
          ) : null}
          {renderMapCta()}
        </div>
      </div>
    );
  }

  if (styleVariant === "glass") {
    return (
      <div
        className="flex size-full flex-col items-center justify-center overflow-hidden rounded-3xl border border-white/75 bg-white/65 px-[6%] py-[5%] text-center shadow-[0_14px_36px_rgba(22,38,32,0.09)] backdrop-blur-md"
        style={{ color: textColor || "#162620" }}
      >
        <span
          className="rounded-full bg-white/80 px-[4%] py-[1%] font-bold uppercase tracking-[0.18em]"
          style={{ color: accentColor, fontSize: "2.3cqw" }}
        >
          Trân trọng kính mời
        </span>
        <h3 className="mt-[2.5%] font-[family-name:var(--font-lora)] font-bold" style={{ fontSize: "4.6cqw" }}>
          Thông tin buổi tiệc
        </h3>
        <p className="mt-[2.5%] font-semibold" style={{ fontSize: "3.3cqw" }}>
          {dateTimeText}
        </p>
        <p className="mt-[1.5%] opacity-85" style={{ fontSize: "3cqw" }}>
          {venueText}
        </p>
        {showMessage ? (
          <p className="mt-[2.5%] max-w-[92%] whitespace-pre-wrap leading-relaxed opacity-80" style={{ fontSize: "2.8cqw" }}>
            {content.message}
          </p>
        ) : null}
        {renderMapCta(true)}
      </div>
    );
  }

  if (styleVariant === "polaroid") {
    return (
      <div
        className="flex size-full flex-col justify-between overflow-hidden rounded-lg bg-white px-[5.5%] pb-[7%] pt-[5.5%] text-center shadow-[0_14px_34px_rgba(22,38,32,0.12)]"
        style={{ border: "1px solid rgba(22,38,32,0.08)", color: textColor || "#162620" }}
      >
        <div
          className="flex flex-1 flex-col items-center justify-center rounded-sm border p-[5%]"
          style={{ backgroundColor: `${accentColor}0e`, borderColor: `${accentColor}30` }}
        >
          <p className="font-bold uppercase tracking-[0.18em]" style={{ color: accentColor, fontSize: "2.4cqw" }}>
            Save the Date
          </p>
          <p className="mt-[2%] font-[family-name:var(--font-lora)] font-bold" style={{ fontSize: "4.3cqw" }}>
            {dateTimeText}
          </p>
          <p className="mt-[2%] font-medium opacity-85" style={{ fontSize: "3cqw" }}>
            {venueText}
          </p>
          {showMessage ? (
            <p className="mt-[2.5%] max-w-[92%] whitespace-pre-wrap leading-relaxed opacity-80" style={{ fontSize: "2.7cqw" }}>
              {content.message}
            </p>
          ) : null}
          {renderMapCta()}
        </div>
        <p
          className="mt-[3.5%] shrink-0 font-[family-name:var(--font-lora)] italic opacity-80"
          style={{ color: accentColor, fontSize: "3cqw" }}
        >
          Hân hạnh được đón tiếp bạn
        </p>
      </div>
    );
  }

  if (styleVariant === "ribbon") {
    return (
      <div
        className="flex size-full flex-col justify-between overflow-hidden rounded-2xl border pb-[5%] text-center shadow-xs"
        style={{
          background: bgColor || "#fffdf9",
          borderColor: `${accentColor}45`,
          color: textColor || "#162620",
        }}
      >
        <div
          className="px-[5%] py-[3%] font-bold uppercase tracking-[0.2em] text-white"
          style={{ backgroundColor: accentColor, fontSize: "2.6cqw" }}
        >
          Thiệp mời dự tiệc
        </div>
        <div className="my-auto px-[6%] py-[3%]">
          <p className="font-[family-name:var(--font-lora)] font-bold" style={{ color: accentColor, fontSize: "4.4cqw" }}>
            {dateTimeText}
          </p>
          <p className="mt-[2%] font-semibold" style={{ fontSize: "3.1cqw" }}>
            {venueText}
          </p>
          {showMessage ? (
            <p className="mx-auto mt-[2.5%] max-w-[92%] whitespace-pre-wrap leading-relaxed opacity-80" style={{ fontSize: "2.8cqw" }}>
              {content.message}
            </p>
          ) : null}
          {renderMapCta()}
        </div>
      </div>
    );
  }

  if (styleVariant === "dark") {
    return (
      <div
        className="flex size-full flex-col items-center justify-center overflow-hidden rounded-2xl px-[6.5%] py-[5.5%] text-center shadow-[0_16px_36px_rgba(0,0,0,0.24)]"
        style={{
          backgroundColor: "#17221d",
          border: `1.5px solid ${accentColor}`,
          color: "#f4f7f5",
        }}
      >
        <p className="font-semibold uppercase tracking-[0.22em]" style={{ color: accentColor, fontSize: "2.5cqw" }}>
          Trân trọng kính mời
        </p>
        <h3 className="mt-[2%] font-[family-name:var(--font-lora)] font-bold text-white" style={{ fontSize: "4.5cqw" }}>
          Thông tin buổi tiệc
        </h3>
        <p className="mt-[2.5%] font-semibold text-white/95" style={{ fontSize: "3.3cqw" }}>
          {dateTimeText}
        </p>
        <p className="mt-[1.5%] text-white/80" style={{ fontSize: "3cqw" }}>
          {venueText}
        </p>
        {showMessage ? (
          <p className="mt-[2.5%] max-w-[92%] whitespace-pre-wrap leading-relaxed text-white/75" style={{ fontSize: "2.8cqw" }}>
            {content.message}
          </p>
        ) : null}
        {renderMapCta(true)}
      </div>
    );
  }

  return (
    <div
      className="flex size-full flex-col items-center justify-center overflow-hidden rounded-2xl border px-[6%] py-[5%] text-center shadow-xs"
      style={{
        background: bgColor || "rgba(255,255,255,0.92)",
        borderColor: `${accentColor}30`,
        color: textColor || "#162620",
      }}
    >
      <p
        className="font-semibold uppercase tracking-[0.18em] opacity-75"
        style={{ color: accentColor, fontSize: "2.6cqw" }}
      >
        Trân trọng kính mời
      </p>
      <h3
        className="mt-[2%] font-[family-name:var(--font-lora)] font-bold leading-tight"
        style={{ fontSize: "4.6cqw" }}
      >
        Thông tin buổi tiệc
      </h3>
      <p className="mt-[2.5%] font-semibold" style={{ fontSize: "3.3cqw" }}>
        {dateTimeText}
      </p>
      <p className="mt-[1.5%] opacity-85" style={{ fontSize: "3.1cqw" }}>
        {venueText}
      </p>
      {showMessage ? (
        <p
          className="mt-[2.5%] max-w-[92%] whitespace-pre-wrap leading-relaxed opacity-80"
          style={{ fontSize: "2.9cqw" }}
        >
          {content.message}
        </p>
      ) : null}
      {renderMapCta()}
    </div>
  );
}

export function RsvpWidget({
  accentColor,
  bgColor,
  hiddenNotice = false,
  rsvpSlot,
  styleVariant = "default",
  textColor,
}: {
  accentColor: string;
  bgColor: string;
  hiddenNotice?: boolean;
  rsvpSlot?: ReactNode;
  styleVariant?: RsvpStyleId;
  textColor: string;
}) {
  const wrapperProps: { className: string; style: CSSProperties } =
    styleVariant === "framed"
      ? {
          className: "relative flex size-full flex-col justify-between overflow-hidden rounded-sm p-[5.5%] text-left",
          style: {
            background: bgColor || "#fffdf9",
            border: `2px solid ${accentColor}`,
            boxShadow: "0 12px 28px rgba(22,38,32,0.08)",
            color: textColor || "#162620",
          },
        }
      : styleVariant === "envelope"
        ? {
            className: "relative flex size-full flex-col justify-between overflow-hidden rounded-2xl px-[5%] pb-[5%] pt-[7%] text-left shadow-sm",
            style: {
              background: bgColor || "#fffaf4",
              border: `1.5px solid ${accentColor}45`,
              color: textColor || "#162620",
            },
          }
        : styleVariant === "soft"
          ? {
              className: "flex size-full flex-col justify-between overflow-hidden rounded-[1.75rem] p-[5.5%] text-left",
              style: {
                background: `${accentColor}12`,
                border: `1.5px solid ${accentColor}35`,
                color: textColor || "#162620",
              },
            }
          : styleVariant === "ticket"
            ? {
                className: "flex size-full flex-col justify-between overflow-hidden rounded-2xl p-[5%] text-left",
                style: {
                  background: bgColor || "#fffaf4",
                  border: `1.5px dashed ${accentColor}`,
                  color: textColor || "#162620",
                },
              }
            : styleVariant === "arch"
              ? {
                  className: "relative flex size-full flex-col justify-between overflow-hidden px-[6.5%] pb-[5.5%] pt-[11%] text-left shadow-xs",
                  style: {
                    background: bgColor || "#ffffff",
                    border: `2px solid ${accentColor}`,
                    borderBottomLeftRadius: "1rem",
                    borderBottomRightRadius: "1rem",
                    borderTopLeftRadius: "50% 22%",
                    borderTopRightRadius: "50% 22%",
                    color: textColor || "#162620",
                  },
                }
              : styleVariant === "glass"
                ? {
                    className: "flex size-full flex-col justify-between overflow-hidden rounded-3xl border border-white/75 bg-white/65 p-[5.5%] text-left shadow-[0_14px_34px_rgba(22,38,32,0.09)] backdrop-blur-md",
                    style: {
                      color: textColor || "#162620",
                    },
                  }
                : styleVariant === "dark"
                  ? {
                      className: "flex size-full flex-col justify-between overflow-hidden rounded-2xl p-[5.5%] text-left shadow-[0_16px_36px_rgba(0,0,0,0.24)]",
                      style: {
                        background: "#17221d",
                        border: `1.5px solid ${accentColor}`,
                        color: "#f4f7f5",
                      },
                    }
                  : styleVariant === "minimal"
                    ? {
                        className: "flex size-full flex-col justify-between overflow-hidden border-y bg-transparent px-[2%] py-[4.5%] text-left",
                        style: {
                          borderColor: `${accentColor}45`,
                          color: textColor || "#162620",
                        },
                      }
                    : {
                        className: "flex size-full flex-col justify-between overflow-hidden rounded-2xl border p-[5%] text-left shadow-xs",
                        style: {
                          background: bgColor || "#ffffff",
                          borderColor: `${accentColor}30`,
                          color: textColor || "#162620",
                        },
                      };

  const renderDecorations = () => (
    <>
      {styleVariant === "framed" ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[2.4%] border"
          style={{ borderColor: `${accentColor}45` }}
        />
      ) : null}
      {styleVariant === "envelope" ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[10px]"
          style={{
            background: `repeating-linear-gradient(135deg, ${accentColor}, ${accentColor} 10px, transparent 10px, transparent 18px)`,
          }}
        />
      ) : null}
    </>
  );

  if (rsvpSlot) {
    return (
      <div
        className={wrapperProps.className.replace("justify-between", "justify-center")}
        style={wrapperProps.style}
      >
        {renderDecorations()}
        <div className="relative z-10 w-full [&>*]:!border-0 [&>*]:!bg-transparent [&>*]:!p-0 [&>*]:!shadow-none">
          {rsvpSlot}
        </div>
      </div>
    );
  }

  return (
    <div className={wrapperProps.className} style={wrapperProps.style}>
      {renderDecorations()}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <p
          className="font-semibold uppercase tracking-[0.16em]"
          style={{ color: accentColor, fontSize: "2.8cqw" }}
        >
          {styleVariant === "envelope" ? "✉ Hồi âm tham dự" : "Xác nhận tham dự"}
        </p>
        {styleVariant === "ticket" && !hiddenNotice ? (
          <span
            className="rounded-full border px-[2.8%] py-[0.6%] font-bold uppercase tracking-wider"
            style={{ borderColor: `${accentColor}65`, color: accentColor, fontSize: "2.2cqw" }}
          >
            Thẻ phản hồi
          </span>
        ) : null}
        {hiddenNotice ? (
          <span
            className="rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-900"
            style={{ fontSize: "2.3cqw" }}
          >
            Đang ẩn
          </span>
        ) : null}
      </div>

      <div className="relative z-10 mt-[3%] space-y-[3%]">
        <div
          className={`border border-black/10 bg-white/90 px-[3.5%] py-[2.5%] text-[#162620]/75 ${
            styleVariant === "soft" || styleVariant === "glass"
              ? "rounded-full"
              : styleVariant === "framed"
                ? "rounded-sm"
                : "rounded-lg"
          }`}
          style={{ fontSize: "3cqw" }}
        >
          Tên của bạn
        </div>
        <div className="grid grid-cols-2 gap-[3%]">
          <div
            className={`border px-[3%] py-[2.2%] text-center font-semibold ${
              styleVariant === "soft" || styleVariant === "glass"
                ? "rounded-full"
                : styleVariant === "framed"
                  ? "rounded-sm"
                  : "rounded-lg"
            }`}
            style={{
              backgroundColor: accentColor,
              borderColor: accentColor,
              color: "#ffffff",
              fontSize: "2.7cqw",
            }}
          >
            Sẽ tham dự
          </div>
          <div
            className={`border border-black/10 bg-white/90 px-[3%] py-[2.2%] text-center font-medium text-[#162620]/75 ${
              styleVariant === "soft" || styleVariant === "glass"
                ? "rounded-full"
                : styleVariant === "framed"
                  ? "rounded-sm"
                  : "rounded-lg"
            }`}
            style={{ fontSize: "2.7cqw" }}
          >
            Chưa thể đến
          </div>
        </div>
        <div
          className={`border border-black/10 bg-white/90 px-[3.5%] py-[3%] text-[#162620]/70 ${
            styleVariant === "soft" || styleVariant === "glass"
              ? "rounded-2xl"
              : styleVariant === "framed"
                ? "rounded-sm"
                : "rounded-lg"
          }`}
          style={{ fontSize: "2.8cqw" }}
        >
          Gửi lời chúc tới chủ tiệc...
        </div>
      </div>

      <div
        className={`relative z-10 mt-[3%] w-full py-[2.8%] text-center font-semibold text-white ${
          styleVariant === "framed" ? "rounded-sm" : "rounded-full"
        }`}
        style={{ backgroundColor: accentColor, fontSize: "3cqw" }}
      >
        Gửi xác nhận
      </div>
    </div>
  );
}

export function MapWidget({
  accentColor,
  bgColor,
  content,
  hiddenNotice = false,
  interactive = false,
  styleVariant = "default",
  textColor,
}: {
  accentColor: string;
  bgColor: string;
  content: InvitationDetails;
  hiddenNotice?: boolean;
  interactive?: boolean;
  styleVariant?: MapStyleId;
  textColor: string;
}) {
  const mapUrl = resolveGoogleMapsLink(content.mapUrl, content.venue);
  const embedUrl = !interactive
    ? resolveGoogleMapsEmbedUrl(content.mapUrl, content.venue)
    : null;
  const displayVenue =
    content.venue.trim() || "Nhập địa điểm tổ chức để ghim Google Maps";

  const renderMapVisual = () =>
    embedUrl ? (
      <iframe
        className="size-full border-0"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        src={embedUrl}
        title={`Bản đồ ${displayVenue}`}
      />
    ) : (
      <div className="relative flex size-full flex-col items-center justify-center overflow-hidden p-[4%] text-center">
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full opacity-55"
          fill="none"
          preserveAspectRatio="none"
          viewBox="0 0 320 180"
        >
          <path d="M0 36 L320 56 M0 112 L320 88 M72 0 L94 180 M216 0 L188 180" stroke="#ffffff" strokeWidth="6" />
          <path d="M24 148 Q155 110 296 28" stroke="#c6dacd" strokeWidth="4" />
          <rect fill="#d8e7dc" height="44" rx="6" width="66" x="18" y="54" />
          <rect fill="#dce9df" height="52" rx="6" width="76" x="218" y="96" />
        </svg>
        <span
          className="relative z-10 flex size-8 items-center justify-center rounded-full bg-white shadow-md"
          style={{ color: accentColor }}
        >
          <svg className="size-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z" />
          </svg>
        </span>
        <span
          className="relative z-10 mt-[2%] rounded-full bg-white/90 px-2.5 py-0.5 font-medium text-sage-900 shadow-2xs"
          style={{ fontSize: "2.5cqw" }}
        >
          Google Maps
        </span>
      </div>
    );

  const renderCta = (compactLabel = "Mở Google Maps chỉ đường", rounded = "rounded-full") =>
    mapUrl && !interactive ? (
      <a
        className={`inline-flex w-full items-center justify-center gap-1.5 py-[2.4%] font-semibold text-white transition hover:opacity-90 ${rounded}`}
        href={mapUrl}
        rel="noreferrer"
        style={{ backgroundColor: accentColor, fontSize: "2.8cqw" }}
        target="_blank"
      >
        <span>{compactLabel}</span>
        <span aria-hidden="true">↗</span>
      </a>
    ) : (
      <div
        className={`inline-flex w-full items-center justify-center gap-1.5 py-[2.4%] font-semibold text-white ${rounded}`}
        style={{ backgroundColor: accentColor, fontSize: "2.8cqw" }}
      >
        <span>{compactLabel}</span>
        <span aria-hidden="true">↗</span>
      </div>
    );

  if (styleVariant === "floating") {
    return (
      <div
        className="relative size-full overflow-hidden rounded-[1.5rem] border bg-[#eaf1eb] shadow-sm"
        style={{ borderColor: `${accentColor}40`, color: textColor || "#162620" }}
      >
        {renderMapVisual()}
        {hiddenNotice ? (
          <span
            className="absolute right-3 top-3 z-20 rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-900"
            style={{ fontSize: "2.2cqw" }}
          >
            Đang ẩn
          </span>
        ) : null}
        <div
          className="absolute inset-x-[4%] bottom-[4%] z-20 flex items-center justify-between gap-2 rounded-2xl border border-black/10 px-[4%] py-[3%] shadow-md backdrop-blur-md"
          style={{ backgroundColor: bgColor || "rgba(255,255,255,0.94)" }}
        >
          <div className="min-w-0">
            <p className="font-bold uppercase tracking-[0.14em]" style={{ color: accentColor, fontSize: "2.2cqw" }}>
              Địa điểm
            </p>
            <p className="truncate font-semibold" style={{ fontSize: "2.9cqw" }}>
              {displayVenue}
            </p>
          </div>
          <div className="w-[38%] shrink-0">{renderCta("Chỉ đường")}</div>
        </div>
      </div>
    );
  }

  if (styleVariant === "split") {
    return (
      <div
        className="grid size-full grid-cols-[1.05fr_1fr] gap-[4%] overflow-hidden rounded-2xl border p-[4.5%] shadow-xs"
        style={{
          background: bgColor || "rgba(255,255,255,0.95)",
          borderColor: `${accentColor}35`,
          color: textColor || "#162620",
        }}
      >
        <div className="flex min-w-0 flex-col justify-between py-[2%]">
          <div className="min-w-0">
            <p className="font-bold uppercase tracking-[0.16em]" style={{ color: accentColor, fontSize: "2.3cqw" }}>
              Bản đồ tiệc
            </p>
            <p className="mt-[3%] line-clamp-3 font-semibold leading-snug" style={{ fontSize: "3.1cqw" }}>
              {displayVenue}
            </p>
            {hiddenNotice ? (
              <span
                className="mt-1 inline-block rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-900"
                style={{ fontSize: "2.1cqw" }}
              >
                Đang ẩn
              </span>
            ) : null}
          </div>
          <div className="mt-[4%]">{renderCta("Mở Maps")}</div>
        </div>
        <div className="relative min-h-0 overflow-hidden rounded-xl border border-black/10 bg-[#eaf1eb]">
          {renderMapVisual()}
        </div>
      </div>
    );
  }

  if (styleVariant === "framed") {
    return (
      <div
        className="relative flex size-full flex-col justify-between overflow-hidden rounded-sm p-[5%]"
        style={{
          background: bgColor || "#fffdf9",
          border: `2px solid ${accentColor}`,
          boxShadow: "0 12px 28px rgba(22,38,32,0.08)",
          color: textColor || "#162620",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[2.3%] border"
          style={{ borderColor: `${accentColor}45` }}
        />
        <div className="relative z-10 text-center">
          <p className="font-bold uppercase tracking-[0.2em]" style={{ color: accentColor, fontSize: "2.4cqw" }}>
            Chỉ đường Google Maps
          </p>
          <p className="truncate font-[family-name:var(--font-lora)] font-semibold" style={{ fontSize: "3.2cqw" }}>
            {displayVenue}
          </p>
        </div>
        <div className="relative z-10 my-[3%] min-h-0 flex-1 overflow-hidden border border-black/15 bg-[#eaf1eb]">
          {renderMapVisual()}
        </div>
        <div className="relative z-10">{renderCta("Mở Google Maps chỉ đường", "rounded-sm")}</div>
      </div>
    );
  }

  if (styleVariant === "ticket") {
    return (
      <div
        className="flex size-full flex-col justify-between overflow-hidden rounded-2xl p-[4.5%]"
        style={{
          background: bgColor || "#fffaf4",
          border: `1.5px dashed ${accentColor}`,
          color: textColor || "#162620",
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <p className="truncate font-semibold" style={{ fontSize: "3.1cqw" }}>
            {displayVenue}
          </p>
          <span
            className="shrink-0 rounded-full border px-[2.8%] py-[0.6%] font-bold uppercase"
            style={{ borderColor: `${accentColor}65`, color: accentColor, fontSize: "2.1cqw" }}
          >
            {hiddenNotice ? "Đang ẩn" : "Maps"}
          </span>
        </div>
        <div className="relative my-[3%] min-h-0 flex-1 overflow-hidden rounded-xl border border-dashed border-black/15 bg-[#eaf1eb]">
          {renderMapVisual()}
        </div>
        {renderCta("Mở Google Maps chỉ đường")}
      </div>
    );
  }

  if (styleVariant === "arch") {
    return (
      <div
        className="flex size-full flex-col justify-between overflow-hidden px-[6%] pb-[5%] pt-[9%] text-center shadow-xs"
        style={{
          background: bgColor || "#ffffff",
          border: `2px solid ${accentColor}`,
          borderBottomLeftRadius: "1rem",
          borderBottomRightRadius: "1rem",
          borderTopLeftRadius: "50% 24%",
          borderTopRightRadius: "50% 24%",
          color: textColor || "#162620",
        }}
      >
        <div
          className="relative min-h-0 flex-1 overflow-hidden border border-black/10 bg-[#eaf1eb]"
          style={{
            borderBottomLeftRadius: "0.75rem",
            borderBottomRightRadius: "0.75rem",
            borderTopLeftRadius: "50% 28%",
            borderTopRightRadius: "50% 28%",
          }}
        >
          {renderMapVisual()}
        </div>
        <p className="mt-[2.5%] truncate font-semibold" style={{ fontSize: "3cqw" }}>
          {displayVenue}
        </p>
        <div className="mt-[2.5%]">{renderCta("Mở Google Maps chỉ đường")}</div>
      </div>
    );
  }

  if (styleVariant === "polaroid") {
    return (
      <div
        className="flex size-full flex-col justify-between overflow-hidden rounded-lg bg-white px-[5%] pb-[6%] pt-[5%] text-center shadow-[0_14px_34px_rgba(22,38,32,0.12)]"
        style={{ border: "1px solid rgba(22,38,32,0.08)", color: textColor || "#162620" }}
      >
        <div className="relative min-h-0 flex-1 overflow-hidden rounded-sm border border-black/10 bg-[#eaf1eb]">
          {renderMapVisual()}
        </div>
        <p className="mt-[3%] truncate font-[family-name:var(--font-lora)] italic opacity-85" style={{ fontSize: "3.1cqw" }}>
          {displayVenue}
        </p>
        <div className="mt-[2.5%]">{renderCta("Chỉ đường đến tiệc", "rounded-lg")}</div>
      </div>
    );
  }

  if (styleVariant === "glass") {
    return (
      <div
        className="flex size-full flex-col justify-between overflow-hidden rounded-3xl border border-white/75 bg-white/65 p-[4.5%] shadow-[0_14px_34px_rgba(22,38,32,0.09)] backdrop-blur-md"
        style={{ color: textColor || "#162620" }}
      >
        <div className="flex items-center justify-between gap-2 px-1">
          <p className="truncate font-semibold" style={{ fontSize: "3.1cqw" }}>
            {displayVenue}
          </p>
          {hiddenNotice ? (
            <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-900" style={{ fontSize: "2.1cqw" }}>
              Đang ẩn
            </span>
          ) : null}
        </div>
        <div className="relative my-[3%] min-h-0 flex-1 overflow-hidden rounded-2xl border border-white/80 bg-[#eaf1eb]">
          {renderMapVisual()}
        </div>
        {renderCta("Mở Google Maps chỉ đường")}
      </div>
    );
  }

  if (styleVariant === "dark") {
    return (
      <div
        className="flex size-full flex-col justify-between overflow-hidden rounded-2xl p-[4.5%] shadow-[0_16px_36px_rgba(0,0,0,0.24)]"
        style={{
          background: "#17221d",
          border: `1.5px solid ${accentColor}`,
          color: "#f4f7f5",
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="font-semibold uppercase tracking-[0.16em]" style={{ color: accentColor, fontSize: "2.4cqw" }}>
              Bản đồ chỉ đường
            </p>
            <p className="truncate font-semibold text-white" style={{ fontSize: "3.2cqw" }}>
              {displayVenue}
            </p>
          </div>
          {hiddenNotice ? (
            <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-900" style={{ fontSize: "2.1cqw" }}>
              Đang ẩn
            </span>
          ) : null}
        </div>
        <div className="relative my-[3%] min-h-0 flex-1 overflow-hidden rounded-xl border border-white/15 bg-[#eaf1eb]">
          {renderMapVisual()}
        </div>
        {renderCta("Mở Google Maps chỉ đường")}
      </div>
    );
  }

  return (
    <div
      className="flex size-full flex-col justify-between overflow-hidden rounded-2xl border p-[4.5%] shadow-xs"
      style={{
        background: bgColor || "rgba(255,255,255,0.92)",
        borderColor: `${accentColor}30`,
        color: textColor || "#162620",
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p
            className="font-semibold uppercase tracking-[0.16em] opacity-75"
            style={{ color: accentColor, fontSize: "2.5cqw" }}
          >
            Bản đồ chỉ đường
          </p>
          <p
            className="truncate font-semibold leading-snug"
            style={{ fontSize: "3.3cqw" }}
          >
            {displayVenue}
          </p>
        </div>
        {hiddenNotice ? (
          <span
            className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-900"
            style={{ fontSize: "2.2cqw" }}
          >
            Đang ẩn
          </span>
        ) : null}
      </div>

      {/* Map Visual Area: live Google Maps iframe on real view, crisp vector map grid inside editor */}
      <div className="relative my-[3%] min-h-0 flex-1 overflow-hidden rounded-xl border border-black/10 bg-[#eaf1eb]">
        {renderMapVisual()}
      </div>

      {renderCta()}
    </div>
  );
}

const FESTIVE_PARTICLE_COLORS = [
  "#e16b8c",
  "#f59e0b",
  "#4f7d65",
  "#60a5fa",
  "#c084fc",
  "#cf6f4d",
];

const PARTICLE_SEEDS = Array.from({ length: 28 }, (_, idx) => {
  const x = (idx * 37 + 11) % 92 + 4;
  const y = (idx * 53 + 17) % 88 + 6;
  const delay = Number((((idx * 29) % 40) / 10).toFixed(2));
  const durationOffset = Number((((idx * 17) % 16) / 10).toFixed(2));
  const drift = ((idx % 5) - 2) * 14;
  const scaleMod = 0.78 + ((idx * 13) % 5) * 0.14;
  return { delay, drift, durationOffset, idx, scaleMod, x, y };
});

export function ParticlesWidget({
  color,
  density,
  interactive = false,
  multicolor = false,
  particleSize = "md",
  preset,
  speed,
}: {
  color: string;
  density: ParticleDensityId;
  interactive?: boolean;
  multicolor?: boolean;
  particleSize?: ParticleSizeId;
  preset: ParticlePresetId;
  speed: LayerAnimationSpeed;
}) {
  const count =
    PARTICLE_DENSITY_OPTIONS.find((item) => item.id === density)?.count ?? 18;
  const sizeScale =
    PARTICLE_SIZE_OPTIONS.find((item) => item.id === particleSize)?.scale ?? 1;
  const baseDur =
    speed === "fast" ? 2.1 : speed === "slow" ? 5.8 : 3.6;

  const isRising = preset === "hearts" || preset === "bubbles";
  const isTwinkle = preset === "sparkles";
  const isBurst = preset === "fireworks";

  const animClass = isBurst
    ? "studio-particle-burst"
    : isTwinkle
      ? "studio-particle-twinkle"
      : isRising
        ? "studio-particle-rise"
        : "studio-particle-fall";

  const visibleSeeds = PARTICLE_SEEDS.slice(0, count);

  return (
    <div
      className={`relative size-full overflow-hidden rounded-xl ${
        interactive ? "border border-dashed border-sage-400/55 bg-sage-50/15" : ""
      }`}
    >
      {visibleSeeds.map((seed) => {
        const pieceColor = multicolor
          ? FESTIVE_PARTICLE_COLORS[seed.idx % FESTIVE_PARTICLE_COLORS.length]
          : color;
        const pxSize = Math.round(14 * sizeScale * seed.scaleMod);
        const dur = `${(baseDur + seed.durationOffset).toFixed(2)}s`;

        const burstY = 16 + (seed.y % 48);
        const posStyle: CSSProperties = {
          ["--p-burst-y" as string]: `${burstY}%`,
          ["--p-delay" as string]: `-${seed.delay}s`,
          ["--p-drift" as string]: `${seed.drift}px`,
          ["--p-dur" as string]: dur,
          color: pieceColor,
          left: `${seed.x}%`,
          top: isBurst ? "98%" : isRising ? "104%" : "-8%",
        };

        if (preset === "fireworks") {
          return (
            <div
              className={`pointer-events-none absolute ${animClass}`}
              key={seed.idx}
              style={posStyle}
            >
              <svg
                fill="none"
                height={pxSize * 2.3}
                viewBox="0 0 40 40"
                width={pxSize * 2.3}
              >
                <g stroke={pieceColor} strokeLinecap="round" strokeWidth="2.2">
                  <path d="M20 3v9M20 28v9M3 20h9M28 20h9M8 8l6 6M26 26l6 6M32 8l-6 6M14 26l-6 6" />
                </g>
                <circle cx="20" cy="14.5" fill={pieceColor} fillOpacity="0.8" r="1.4" />
                <circle cx="25.5" cy="20" fill={pieceColor} fillOpacity="0.8" r="1.4" />
                <circle cx="20" cy="25.5" fill={pieceColor} fillOpacity="0.8" r="1.4" />
                <circle cx="14.5" cy="20" fill={pieceColor} fillOpacity="0.8" r="1.4" />
                <circle cx="20" cy="20" fill={pieceColor} r="2.6" />
              </svg>
            </div>
          );
        }

        if (preset === "confetti") {
          return (
            <span
              className={`pointer-events-none absolute rounded-xs ${animClass}`}
              key={seed.idx}
              style={{
                ...posStyle,
                backgroundColor: pieceColor,
                height: `${Math.max(5, Math.round(pxSize * 0.55))}px`,
                width: `${Math.max(7, Math.round(pxSize * 0.85))}px`,
              }}
            />
          );
        }

        if (preset === "bubbles") {
          return (
            <span
              className={`pointer-events-none absolute rounded-full border ${animClass}`}
              key={seed.idx}
              style={{
                ...posStyle,
                backgroundColor: `${pieceColor}22`,
                borderColor: pieceColor,
                height: `${Math.round(pxSize * 1.15)}px`,
                width: `${Math.round(pxSize * 1.15)}px`,
              }}
            />
          );
        }

        if (preset === "petals") {
          return (
            <span
              className={`pointer-events-none absolute rounded-tl-full rounded-br-full ${animClass}`}
              key={seed.idx}
              style={{
                ...posStyle,
                backgroundColor: pieceColor,
                height: `${Math.max(7, Math.round(pxSize * 0.72))}px`,
                width: `${Math.max(9, Math.round(pxSize * 0.95))}px`,
              }}
            />
          );
        }

        const symbol =
          preset === "snow"
            ? seed.idx % 2 === 0
              ? "❄"
              : "•"
            : preset === "hearts"
              ? "♥"
              : seed.idx % 2 === 0
                ? "✦"
                : "★";

        return (
          <span
            className={`pointer-events-none absolute leading-none drop-shadow-[0_0_6px_rgba(255,255,255,0.45)] ${animClass}`}
            key={seed.idx}
            style={{
              ...posStyle,
              fontSize: `${pxSize}px`,
            }}
          >
            {symbol}
          </span>
        );
      })}
    </div>
  );
}

