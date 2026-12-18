import {
  EXTERNAL_SVG_STICKER_SRCS,
  type ExternalSvgStickerId,
  type StudioShapeId,
  type StudioStickerId,
} from "@/lib/studio-assets";

export function StudioStickerGraphic({
  color = "#e16b8c",
  stickerId,
}: {
  color?: string;
  stickerId: StudioStickerId;
}) {
  if (stickerId in EXTERNAL_SVG_STICKER_SRCS) {
    const src = EXTERNAL_SVG_STICKER_SRCS[stickerId as ExternalSvgStickerId];
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        alt=""
        className="size-full object-contain"
        draggable={false}
        src={src}
      />
    );
  }

  switch (stickerId as Exclude<StudioStickerId, ExternalSvgStickerId>) {
    case "birthday-cake":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <ellipse cx="50" cy="86" fill={color} fillOpacity="0.16" rx="38" ry="8" />
          <rect fill="#fffaf4" height="22" rx="6" stroke={color} strokeWidth="2.5" width="60" x="20" y="60" />
          <rect fill="#ffe8ee" height="18" rx="5" stroke={color} strokeWidth="2.5" width="44" x="28" y="43" />
          <path d="M22 66c6 4 12-4 18 0s12-4 18 0 12-4 18 0" stroke={color} strokeLinecap="round" strokeWidth="2.5" />
          <path d="M30 49c5 3 10-3 15 0s10-3 15 0 8-2 10 0" stroke={color} strokeLinecap="round" strokeWidth="2.2" />
          <rect fill={color} height="16" rx="2" width="4" x="38" y="27" />
          <rect fill={color} height="18" rx="2" width="4" x="48" y="25" />
          <rect fill={color} height="16" rx="2" width="4" x="58" y="27" />
          <path d="M40 16c2 4 3 7 0 9-3-2-2-5 0-9z" fill="#fbbf24" />
          <path d="M50 13c2.4 4.5 3.4 8 0 10-3.4-2-2.4-5.5 0-10z" fill="#f59e0b" />
          <path d="M60 16c2 4 3 7 0 9-3-2-2-5 0-9z" fill="#fbbf24" />
        </svg>
      );

    case "candle-one":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M50 12c6 10 8 17 0 21-8-4-6-11 0-21z" fill="#fbbf24" />
          <path d="M50 19c3 5 4 9 0 11-4-2-3-6 0-11z" fill="#fef3c7" />
          <path d="M46 37h8v51h-8z" fill="#fffaf4" stroke={color} strokeLinejoin="round" strokeWidth="3" />
          <path d="M38 45l8-8" stroke={color} strokeLinecap="round" strokeWidth="3.5" />
          <path d="M37 88h26" stroke={color} strokeLinecap="round" strokeWidth="3.5" />
          <path d="M46 52l8 4M46 64l8 4M46 76l8 4" stroke={color} strokeOpacity="0.45" strokeWidth="2" />
        </svg>
      );

    case "balloons":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M34 55c-2 15 4 24 14 35" stroke={color} strokeOpacity="0.55" strokeWidth="2" />
          <path d="M66 52c2 15-4 26-18 38" stroke={color} strokeOpacity="0.55" strokeWidth="2" />
          <path d="M50 48c0 16-2 26-2 42" stroke={color} strokeOpacity="0.7" strokeWidth="2" />
          <ellipse cx="32" cy="36" fill={color} fillOpacity="0.72" rx="17" ry="21" />
          <ellipse cx="67" cy="34" fill="#fbbf24" fillOpacity="0.72" rx="16" ry="20" />
          <ellipse cx="50" cy="27" fill={color} rx="18" ry="22" />
          <ellipse cx="44" cy="19" fill="#ffffff" fillOpacity="0.42" rx="4" ry="7" transform="rotate(-20 44 19)" />
          <ellipse cx="26" cy="28" fill="#ffffff" fillOpacity="0.35" rx="3" ry="5" transform="rotate(-15 26 28)" />
        </svg>
      );

    case "bow-ribbon":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M48 48L24 84l14-4 10-28z" fill={color} fillOpacity="0.82" />
          <path d="M52 48l24 36-14-4-10-28z" fill={color} fillOpacity="0.82" />
          <path d="M50 46C34 22 10 20 12 42c2 18 26 16 38 6z" fill={color} stroke="#ffffff" strokeWidth="2" />
          <path d="M50 46c16-24 40-26 38-4-2 18-26 16-38 6z" fill={color} stroke="#ffffff" strokeWidth="2" />
          <circle cx="50" cy="46" fill={color} r="9" stroke="#ffffff" strokeWidth="2.5" />
        </svg>
      );

    case "crown":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path
            d="M14 74L20 34l19 18 11-24 11 24 19-18 6 40H14z"
            fill={color}
            fillOpacity="0.9"
            stroke="#fff7ed"
            strokeLinejoin="round"
            strokeWidth="2.5"
          />
          <rect fill={color} height="10" rx="5" width="76" x="12" y="72" />
          <circle cx="20" cy="30" fill="#fde68a" r="5" />
          <circle cx="50" cy="23" fill="#fde68a" r="6" />
          <circle cx="80" cy="30" fill="#fde68a" r="5" />
        </svg>
      );

    case "gift-box":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <rect fill="#fffaf5" height="44" rx="7" stroke={color} strokeWidth="2.8" width="64" x="18" y="42" />
          <rect fill={color} fillOpacity="0.2" height="14" rx="5" stroke={color} strokeWidth="2.8" width="72" x="14" y="32" />
          <rect fill={color} height="54" width="10" x="45" y="32" />
          <rect fill={color} height="8" width="64" x="18" y="59" />
          <path d="M50 32c-10-16-24-12-20 0h20zM50 32c10-16 24-12 20 0H50z" fill={color} />
        </svg>
      );

    case "confetti-burst":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M22 80l14-44 26 26-40 18z" fill={color} stroke="#ffffff" strokeLinejoin="round" strokeWidth="2" />
          <circle cx="54" cy="22" fill="#fbbf24" r="5" />
          <circle cx="80" cy="40" fill={color} r="4.5" />
          <circle cx="72" cy="18" fill="#34d399" r="3.5" />
          <rect fill={color} height="10" rx="2" transform="rotate(28 60 35)" width="5" x="60" y="35" />
          <rect fill="#f59e0b" height="10" rx="2" transform="rotate(-35 38 22)" width="5" x="38" y="22" />
          <path d="M64 56c10-6 18 0 24-8" stroke={color} strokeLinecap="round" strokeWidth="3" />
        </svg>
      );

    case "flower-branch":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M12 66c22-18 48-24 76-18" stroke={color} strokeLinecap="round" strokeWidth="2.8" />
          <ellipse cx="32" cy="44" fill={color} fillOpacity="0.65" rx="10" ry="5" transform="rotate(-28 32 44)" />
          <ellipse cx="48" cy="58" fill={color} fillOpacity="0.65" rx="10" ry="5" transform="rotate(25 48 58)" />
          <ellipse cx="66" cy="40" fill={color} fillOpacity="0.65" rx="9" ry="5" transform="rotate(-18 66 40)" />
          <circle cx="50" cy="44" fill="#fde68a" r="5" />
          <circle cx="43" cy="41" fill="#f4cbb6" r="5" />
          <circle cx="57" cy="41" fill="#f4cbb6" r="5" />
          <circle cx="45" cy="49" fill="#f4cbb6" r="5" />
          <circle cx="55" cy="49" fill="#f4cbb6" r="5" />
          <circle cx="50" cy="37" fill="#f4cbb6" r="5" />
        </svg>
      );

    case "sparkle-star":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M50 10l8 28 28 8-28 8-8 28-8-28-28-8 28-8 8-28z" fill={color} />
          <path d="M78 16l3 9 9 3-9 3-3 9-3-9-9-3 9-3 3-9z" fill={color} fillOpacity="0.65" />
          <circle cx="24" cy="76" fill={color} fillOpacity="0.55" r="4" />
        </svg>
      );

    case "heart-seal":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path
            d="M50 84C24 66 12 49 12 33c0-12 9-21 20-21 8 0 14 4 18 10 4-6 10-10 18-10 11 0 20 9 20 21 0 16-12 33-38 51z"
            fill={color}
          />
          <path
            d="M28 26c-4 2-7 6-7 11"
            stroke="#ffffff"
            strokeLinecap="round"
            strokeOpacity="0.5"
            strokeWidth="4"
          />
        </svg>
      );

    case "party-hat":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M50 16L22 84h56L50 16z" fill={color} stroke="#ffffff" strokeLinejoin="round" strokeWidth="2.5" />
          <path d="M36 52l26 8M28 70l44 8" stroke="#fde68a" strokeLinecap="round" strokeWidth="4" />
          <circle cx="50" cy="14" fill="#fbbf24" r="8" />
        </svg>
      );

    case "champagne":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M30 20h18l-2 26c0 6-4 10-7 10s-7-4-7-10l-2-26z" fill={color} fillOpacity="0.25" stroke={color} strokeWidth="2.6" />
          <path d="M39 56v24M31 80h16" stroke={color} strokeLinecap="round" strokeWidth="2.6" />
          <path d="M56 26h18l-2 24c0 6-4 10-7 10s-7-4-7-10l-2-24z" fill="#fbbf24" fillOpacity="0.28" stroke={color} strokeWidth="2.6" />
          <path d="M65 60v20M57 80h16" stroke={color} strokeLinecap="round" strokeWidth="2.6" />
          <circle cx="48" cy="14" fill="#fbbf24" r="3" />
          <circle cx="57" cy="12" fill={color} r="2.5" />
        </svg>
      );

    case "cupcake":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M28 54h44l-7 30H35l-7-30z" fill="#fde68a" stroke={color} strokeWidth="2.5" />
          <path d="M40 54l2 30M50 54v30M60 54l-2 30" stroke={color} strokeOpacity="0.45" strokeWidth="2" />
          <path d="M25 54c-4-12 8-22 25-22s29 10 25 22c-6 4-14 0-25 2-11-2-19 2-25-2z" fill={color} fillOpacity="0.88" stroke="#ffffff" strokeWidth="2" />
          <path d="M36 35c2-8 10-12 14-12 8 0 12 6 12 12" fill={color} />
          <circle cx="50" cy="19" fill="#e11d48" r="6" stroke="#ffffff" strokeWidth="1.5" />
          <path d="M50 13c2-4 5-6 8-5" stroke="#3d6853" strokeLinecap="round" strokeWidth="2.2" />
        </svg>
      );

    case "lollipop":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M50 56v34" stroke="#d97757" strokeLinecap="round" strokeWidth="4.5" />
          <circle cx="50" cy="36" fill="#fff1f5" r="24" stroke={color} strokeWidth="3" />
          <path d="M50 36m-16 0a16 16 0 1 0 32 0a16 16 0 1 0 -32 0" stroke={color} strokeDasharray="14 8" strokeLinecap="round" strokeWidth="4" />
          <circle cx="50" cy="36" fill={color} r="6" />
        </svg>
      );

    case "bunting-flags":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M8 28Q50 44 92 28" stroke={color} strokeLinecap="round" strokeWidth="2.8" />
          <path d="M16 32l12 24 10-20z" fill={color} />
          <path d="M40 36l10 24 10-24z" fill="#fbbf24" />
          <path d="M62 36l10 20 12-24z" fill={color} fillOpacity="0.72" />
          <circle cx="10" cy="28" fill={color} r="3" />
          <circle cx="90" cy="28" fill={color} r="3" />
        </svg>
      );

    case "teddy-bear":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <circle cx="30" cy="30" fill={color} r="10" />
          <circle cx="70" cy="30" fill={color} r="10" />
          <circle cx="30" cy="30" fill="#fde68a" fillOpacity="0.55" r="5" />
          <circle cx="70" cy="30" fill="#fde68a" fillOpacity="0.55" r="5" />
          <circle cx="50" cy="48" fill={color} r="24" />
          <ellipse cx="50" cy="78" fill={color} rx="22" ry="15" />
          <ellipse cx="50" cy="54" fill="#fff7ed" rx="11" ry="9" />
          <circle cx="42" cy="44" fill="#162620" r="2.8" />
          <circle cx="58" cy="44" fill="#162620" r="2.8" />
          <ellipse cx="50" cy="51" fill="#4a362f" rx="3.8" ry="2.6" />
          <path d="M43 16l7-10 7 10z" fill="#e16b8c" />
        </svg>
      );

    case "paper-lantern":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M50 8v12" stroke={color} strokeWidth="2.5" />
          <ellipse cx="50" cy="48" fill={color} fillOpacity="0.82" rx="26" ry="28" stroke={color} strokeWidth="2.5" />
          <ellipse cx="50" cy="48" fill="none" rx="13" ry="28" stroke="#fff7ed" strokeOpacity="0.6" strokeWidth="2" />
          <rect fill="#fbbf24" height="6" rx="2" width="22" x="39" y="18" />
          <rect fill="#fbbf24" height="6" rx="2" width="22" x="39" y="72" />
          <path d="M45 78v13M50 78v16M55 78v13" stroke={color} strokeLinecap="round" strokeWidth="2.2" />
        </svg>
      );

    case "camera-polaroid":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <rect fill="#fffaf4" height="50" rx="12" stroke={color} strokeWidth="3" width="72" x="14" y="28" />
          <rect fill={color} height="9" rx="3" width="18" x="24" y="20" />
          <circle cx="50" cy="53" fill={color} fillOpacity="0.18" r="16" stroke={color} strokeWidth="3" />
          <circle cx="50" cy="53" fill={color} r="8" />
          <circle cx="72" cy="39" fill="#fbbf24" r="4" />
        </svg>
      );

    case "gift-card":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <rect fill="#fffaf5" height="54" rx="10" stroke={color} strokeWidth="3" width="74" x="13" y="24" />
          <path d="M15 28l35 28 35-28" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.6" />
          <path d="M50 64c-8-6-13-11-13-16 0-4 3-7 7-7 3 0 5 1.5 6 4 1-2.5 3-4 6-4 4 0 7 3 7 7 0 5-5 10-13 16z" fill="#e11d48" />
        </svg>
      );

    case "rainbow-pastel":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M16 70a34 34 0 0 1 68 0" stroke={color} strokeLinecap="round" strokeWidth="7" />
          <path d="M24 70a26 26 0 0 1 52 0" stroke="#fbbf24" strokeLinecap="round" strokeWidth="7" />
          <path d="M32 70a18 18 0 0 1 36 0" stroke="#9fc0ac" strokeLinecap="round" strokeWidth="7" />
          <circle cx="20" cy="72" fill="#ffffff" r="10" stroke="#e3ede6" strokeWidth="2" />
          <circle cx="80" cy="72" fill="#ffffff" r="10" stroke="#e3ede6" strokeWidth="2" />
        </svg>
      );

    case "moon-clouds":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M58 18a28 28 0 1 0 24 44A22 22 0 0 1 58 18z" fill={color} />
          <ellipse cx="62" cy="70" fill="#ffffff" rx="22" ry="12" stroke="#e3ede6" strokeWidth="2" />
          <circle cx="76" cy="28" fill="#fbbf24" r="4" />
          <circle cx="24" cy="26" fill={color} fillOpacity="0.65" r="3" />
        </svg>
      );

    case "music-notes":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M38 70V28l36-8v42" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" />
          <path d="M38 38l36-8" stroke={color} strokeWidth="4" />
          <ellipse cx="30" cy="72" fill={color} rx="11" ry="8" />
          <ellipse cx="66" cy="64" fill={color} rx="11" ry="8" />
        </svg>
      );

    case "diamond-gem":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M28 24h44l14 22-36 38-36-38 14-22z" fill={color} fillOpacity="0.22" stroke={color} strokeLinejoin="round" strokeWidth="3" />
          <path d="M14 46h72M36 24l-4 22 18 38 18-38-4-22" stroke={color} strokeLinejoin="round" strokeWidth="2.2" />
        </svg>
      );

    case "ribbon-swirl":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M14 68c18-34 32 10 46-18s20-26 28-14" stroke={color} strokeLinecap="round" strokeWidth="6" />
          <path d="M18 42c12 10 22-12 36-4" stroke="#fbbf24" strokeLinecap="round" strokeWidth="3.5" />
          <circle cx="74" cy="62" fill={color} r="4.5" />
          <circle cx="26" cy="24" fill="#fbbf24" r="3.5" />
        </svg>
      );

    case "floral-wreath":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="34" stroke={color} strokeDasharray="6 4" strokeWidth="2.5" />
          <circle cx="22" cy="34" fill="#f4cbb6" r="7" />
          <circle cx="78" cy="34" fill="#f4cbb6" r="7" />
          <circle cx="26" cy="72" fill="#e16b8c" r="6" />
          <circle cx="74" cy="72" fill="#e16b8c" r="6" />
          <circle cx="50" cy="16" fill="#fde68a" r="6" />
          <ellipse cx="34" cy="20" fill={color} fillOpacity="0.7" rx="7" ry="4" transform="rotate(-25 34 20)" />
          <ellipse cx="66" cy="20" fill={color} fillOpacity="0.7" rx="7" ry="4" transform="rotate(25 66 20)" />
        </svg>
      );

    case "rose-corner":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M16 82C20 50 48 24 84 18" stroke="#4f7d65" strokeLinecap="round" strokeWidth="3" />
          <ellipse cx="26" cy="48" fill="#729e86" rx="11" ry="6" transform="rotate(-35 26 48)" />
          <ellipse cx="52" cy="26" fill="#729e86" rx="11" ry="6" transform="rotate(-15 52 26)" />
          <circle cx="42" cy="44" fill={color} r="15" />
          <circle cx="42" cy="44" fill="#fff0f3" fillOpacity="0.45" r="8" />
          <circle cx="62" cy="34" fill="#f4cbb6" r="10" />
        </svg>
      );

    case "daisy-cluster":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <circle cx="50" cy="30" fill="#ffffff" r="8" stroke="#e3ede6" strokeWidth="1.5" />
          <circle cx="66" cy="42" fill="#ffffff" r="8" stroke="#e3ede6" strokeWidth="1.5" />
          <circle cx="60" cy="60" fill="#ffffff" r="8" stroke="#e3ede6" strokeWidth="1.5" />
          <circle cx="40" cy="60" fill="#ffffff" r="8" stroke="#e3ede6" strokeWidth="1.5" />
          <circle cx="34" cy="42" fill="#ffffff" r="8" stroke="#e3ede6" strokeWidth="1.5" />
          <circle cx="50" cy="47" fill={color} r="10" />
        </svg>
      );

    case "eucalyptus-leaf":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M50 88V14" stroke={color} strokeLinecap="round" strokeWidth="3" />
          <ellipse cx="36" cy="68" fill={color} fillOpacity="0.72" rx="12" ry="7" transform="rotate(-25 36 68)" />
          <ellipse cx="64" cy="60" fill={color} fillOpacity="0.72" rx="12" ry="7" transform="rotate(25 64 60)" />
          <ellipse cx="36" cy="44" fill={color} fillOpacity="0.82" rx="11" ry="6.5" transform="rotate(-25 36 44)" />
          <ellipse cx="64" cy="36" fill={color} fillOpacity="0.82" rx="11" ry="6.5" transform="rotate(25 64 36)" />
          <ellipse cx="50" cy="18" fill={color} rx="7" ry="10" />
        </svg>
      );

    case "badge-happy-bday":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 120 70">
          <rect fill={color} height="48" rx="24" width="112" x="4" y="11" />
          <rect fill="none" height="40" rx="20" stroke="#ffffff" strokeDasharray="4 3" strokeOpacity="0.75" strokeWidth="1.6" width="104" x="8" y="15" />
          <text fill="#ffffff" fontFamily="serif" fontSize="14" fontWeight="700" textAnchor="middle" x="60" y="34">
            HAPPY
          </text>
          <text fill="#fde68a" fontFamily="sans-serif" fontSize="11" fontWeight="700" letterSpacing="2" textAnchor="middle" x="60" y="49">
            BIRTHDAY
          </text>
        </svg>
      );

    case "badge-save-date":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 120 70">
          <rect fill="#fffaf4" height="48" rx="12" stroke={color} strokeWidth="2.5" width="112" x="4" y="11" />
          <text fill={color} fontFamily="serif" fontSize="13" fontStyle="italic" fontWeight="700" textAnchor="middle" x="60" y="33">
            Save The Date
          </text>
          <path d="M24 41h72" stroke={color} strokeOpacity="0.35" strokeWidth="1.5" />
          <text fill={color} fontFamily="sans-serif" fontSize="9" fontWeight="600" letterSpacing="2" textAnchor="middle" x="60" y="52">
            BIRTHDAY PARTY
          </text>
        </svg>
      );

    case "seal-one-year":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <circle cx="50" cy="50" fill={color} r="36" />
          <circle cx="50" cy="50" fill="none" r="30" stroke="#fff7ed" strokeDasharray="3 3" strokeWidth="2" />
          <text fill="#ffffff" fontFamily="serif" fontSize="18" fontWeight="700" textAnchor="middle" x="50" y="47">
            ★
          </text>
          <text fill="#fff7ed" fontFamily="sans-serif" fontSize="10" fontWeight="700" letterSpacing="1.5" textAnchor="middle" x="50" y="65">
            PARTY
          </text>
        </svg>
      );

    case "stamp-frame":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <rect fill="#fffdf9" height="72" rx="4" stroke={color} strokeDasharray="5 4" strokeWidth="3" width="72" x="14" y="14" />
          <rect fill="none" height="58" stroke={color} strokeOpacity="0.45" strokeWidth="1.5" width="58" x="21" y="21" />
        </svg>
      );

    case "cake-slice":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M18 46L78 28c6 6 8 15 8 24H18V46z" fill="#fffaf4" stroke={color} strokeLinejoin="round" strokeWidth="2.6" />
          <path d="M18 52h68v26c0 4-3 6-6 6H24c-4 0-6-2-6-6V52z" fill="#ffe8ee" stroke={color} strokeLinejoin="round" strokeWidth="2.6" />
          <path d="M18 66h68" stroke={color} strokeWidth="3" />
          <circle cx="48" cy="30" fill="#e11d48" r="7" stroke="#ffffff" strokeWidth="1.5" />
          <path d="M48 23c2-5 5-7 9-6" stroke="#3d6853" strokeLinecap="round" strokeWidth="2.2" />
        </svg>
      );

    case "star-balloon":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M50 68c-2 10 3 16-2 24" stroke={color} strokeOpacity="0.65" strokeWidth="2.2" />
          <path
            d="M50 12l10 20 22 3-16 15 4 22-20-10-20 10 4-22-16-15 22-3 10-20z"
            fill={color}
            stroke="#fff7ed"
            strokeLinejoin="round"
            strokeWidth="2.2"
          />
          <path d="M42 26l4-7" stroke="#ffffff" strokeLinecap="round" strokeOpacity="0.55" strokeWidth="3" />
        </svg>
      );

    case "ice-cream":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M32 50h36L50 88 32 50z" fill="#fde68a" stroke="#d97757" strokeLinejoin="round" strokeWidth="2.5" />
          <path d="M38 60l24 8M42 72l16-6" stroke="#d97757" strokeOpacity="0.45" strokeWidth="1.8" />
          <circle cx="50" cy="34" fill={color} r="18" />
          <circle cx="37" cy="44" fill={color} fillOpacity="0.85" r="12" />
          <circle cx="63" cy="44" fill="#fff1f5" r="12" stroke={color} strokeWidth="2" />
          <circle cx="50" cy="16" fill="#e11d48" r="5" />
        </svg>
      );

    case "donut-sprinkles":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <circle cx="50" cy="52" fill="#f5d0a9" r="32" stroke="#c27849" strokeWidth="2.4" />
          <path d="M22 46c4-18 22-26 38-24 14 2 22 14 20 26-4 4-9 1-14 4s-7 6-14 4-9-5-16-3-12-2-14-7z" fill={color} />
          <circle cx="50" cy="52" fill="#ffffff" r="10" stroke="#c27849" strokeWidth="2" />
          <rect fill="#fbbf24" height="3.5" rx="1.5" transform="rotate(25 36 32)" width="8" x="36" y="32" />
          <rect fill="#ffffff" height="3.5" rx="1.5" transform="rotate(-20 56 30)" width="8" x="56" y="30" />
          <rect fill="#34d399" height="3.5" rx="1.5" transform="rotate(40 66 42)" width="7" x="66" y="42" />
        </svg>
      );

    case "macaron-stack":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <rect fill={color} height="13" rx="6.5" width="52" x="24" y="64" />
          <rect fill="#fffaf4" height="7" rx="3.5" width="48" x="26" y="59" />
          <rect fill={color} fillOpacity="0.82" height="12" rx="6" width="52" x="24" y="49" />
          <rect fill="#fde68a" height="12" rx="6" width="44" x="28" y="34" />
          <rect fill="#fffaf4" height="6" rx="3" width="40" x="30" y="29" />
          <rect fill={color} height="11" rx="5.5" width="44" x="28" y="20" />
        </svg>
      );

    case "milk-tea":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M56 14l-6 22" stroke={color} strokeLinecap="round" strokeWidth="4.5" />
          <path d="M32 34h36l-5 50H37l-5-50z" fill="#f7e5d0" stroke={color} strokeLinejoin="round" strokeWidth="2.8" />
          <rect fill="#fffaf4" height="8" rx="4" stroke={color} strokeWidth="2.4" width="42" x="29" y="28" />
          <circle cx="42" cy="76" fill="#3a2922" r="3.5" />
          <circle cx="50" cy="78" fill="#3a2922" r="3.5" />
          <circle cx="58" cy="75" fill="#3a2922" r="3.5" />
          <circle cx="45" cy="54" fill="#3a2922" r="2.2" />
          <circle cx="55" cy="54" fill="#3a2922" r="2.2" />
          <path d="M47 58q3 3 6 0" stroke="#3a2922" strokeLinecap="round" strokeWidth="1.8" />
        </svg>
      );

    case "magic-wand":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M22 82l34-34" stroke="#b47b56" strokeLinecap="round" strokeWidth="5.5" />
          <path
            d="M64 16l6 13 14 2-10 10 2 14-12-7-13 6 3-14-10-10 14-2 6-12z"
            fill={color}
            stroke="#ffffff"
            strokeLinejoin="round"
            strokeWidth="2"
          />
          <circle cx="34" cy="34" fill={color} fillOpacity="0.65" r="3.5" />
          <circle cx="78" cy="64" fill={color} fillOpacity="0.65" r="3" />
        </svg>
      );

    case "bunny-party":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <ellipse cx="38" cy="26" fill="#fffaf6" rx="7" ry="18" stroke={color} strokeWidth="2.4" />
          <ellipse cx="62" cy="26" fill="#fffaf6" rx="7" ry="18" stroke={color} strokeWidth="2.4" />
          <ellipse cx="38" cy="26" fill={color} fillOpacity="0.35" rx="3.5" ry="11" />
          <ellipse cx="62" cy="26" fill={color} fillOpacity="0.35" rx="3.5" ry="11" />
          <circle cx="50" cy="58" fill="#fffaf6" r="24" stroke={color} strokeWidth="2.6" />
          <circle cx="42" cy="55" fill="#162620" r="2.8" />
          <circle cx="58" cy="55" fill="#162620" r="2.8" />
          <circle cx="35" cy="61" fill={color} fillOpacity="0.4" r="4" />
          <circle cx="65" cy="61" fill={color} fillOpacity="0.4" r="4" />
          <path d="M47 62l3 3 3-3" stroke="#e16b8c" strokeLinecap="round" strokeWidth="2.2" />
        </svg>
      );

    case "kitty-cake":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M24 44l6-18 14 10h12l14-10 6 18c4 14-4 32-26 32S20 58 24 44z" fill="#fffaf4" stroke={color} strokeLinejoin="round" strokeWidth="2.6" />
          <circle cx="40" cy="52" fill="#162620" r="2.8" />
          <circle cx="60" cy="52" fill="#162620" r="2.8" />
          <ellipse cx="50" cy="57" fill="#fbbf24" rx="3.2" ry="2.2" />
          <path d="M18 54h12M18 60h12M70 54h12M70 60h12" stroke={color} strokeLinecap="round" strokeOpacity="0.6" strokeWidth="2" />
          <circle cx="68" cy="32" fill={color} r="6" />
        </svg>
      );

    case "shiba-smile":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M24 42l8-20 14 12h8l14-12 8 20c5 16-3 36-26 36S19 58 24 42z" fill={color} fillOpacity="0.88" />
          <ellipse cx="50" cy="62" fill="#fffaf4" rx="22" ry="16" />
          <circle cx="40" cy="49" fill="#162620" r="2.8" />
          <circle cx="60" cy="49" fill="#162620" r="2.8" />
          <circle cx="42" cy="41" fill="#fffaf4" r="2.8" />
          <circle cx="58" cy="41" fill="#fffaf4" r="2.8" />
          <ellipse cx="50" cy="58" fill="#162620" rx="4" ry="2.8" />
          <path d="M44 64q6 5 12 0" stroke="#162620" strokeLinecap="round" strokeWidth="2" />
        </svg>
      );

    case "duck-yellow":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <circle cx="50" cy="56" fill={color} r="28" />
          <path d="M46 28c0-6 4-9 8-7" stroke={color} strokeLinecap="round" strokeWidth="3.5" />
          <circle cx="40" cy="50" fill="#162620" r="2.8" />
          <circle cx="60" cy="50" fill="#162620" r="2.8" />
          <ellipse cx="50" cy="60" fill="#f97316" rx="9" ry="5" />
          <circle cx="33" cy="58" fill="#fb7185" fillOpacity="0.45" r="4" />
          <circle cx="67" cy="58" fill="#fb7185" fillOpacity="0.45" r="4" />
        </svg>
      );

    case "dino-cute":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M36 24c14 0 26 10 26 26v24c0 5-4 8-9 8H33c-5 0-9-3-9-8V50c0-16 8-26 12-26z" fill={color} />
          <path d="M62 56c10 0 16 4 18 14-6 6-14 8-18 8V56z" fill={color} />
          <path d="M32 30l-7-4 5-7M28 44l-7-2 5-7" stroke="#fbbf24" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" />
          <circle cx="44" cy="40" fill="#162620" r="2.8" />
          <ellipse cx="38" cy="64" fill="#d9f99d" rx="10" ry="12" />
        </svg>
      );

    case "astro-star":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <circle cx="50" cy="46" fill="#ffffff" r="26" stroke={color} strokeWidth="3" />
          <rect fill="#1e293b" height="24" rx="11" width="36" x="32" y="34" />
          <circle cx="43" cy="46" fill="#fbbf24" r="3" />
          <circle cx="57" cy="46" fill="#fbbf24" r="3" />
          <rect fill={color} height="16" rx="8" width="32" x="34" y="70" />
          <circle cx="80" cy="24" fill="#fbbf24" r="3.5" />
          <circle cx="20" cy="30" fill="#fbbf24" r="2.5" />
        </svg>
      );

    case "panda-love":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <circle cx="30" cy="30" fill={color} r="9" />
          <circle cx="70" cy="30" fill={color} r="9" />
          <circle cx="50" cy="52" fill="#ffffff" r="26" stroke={color} strokeWidth="2.5" />
          <ellipse cx="39" cy="49" fill={color} rx="6" ry="7.5" transform="rotate(-15 39 49)" />
          <ellipse cx="61" cy="49" fill={color} rx="6" ry="7.5" transform="rotate(15 61 49)" />
          <circle cx="39" cy="48" fill="#ffffff" r="2" />
          <circle cx="61" cy="48" fill="#ffffff" r="2" />
          <path d="M50 82c-8-6-12-10-12-15 0-3 2.5-6 6-6 2.5 0 4.5 1.5 6 4 1.5-2.5 3.5-4 6-4 3.5 0 6 3 6 6 0 5-4 9-12 15z" fill="#e11d48" />
        </svg>
      );

    case "fireworks-gold":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M50 14v18M50 68v18M14 50h18M68 50h18M24 24l13 13M63 63l13 13M76 24L63 37M37 63L24 76" stroke={color} strokeLinecap="round" strokeWidth="3.2" />
          <circle cx="50" cy="50" fill={color} r="7" />
          <circle cx="50" cy="10" fill="#fbbf24" r="3.5" />
          <circle cx="90" cy="50" fill="#fbbf24" r="3.5" />
          <circle cx="10" cy="50" fill="#fbbf24" r="3.5" />
          <circle cx="50" cy="90" fill="#fbbf24" r="3.5" />
        </svg>
      );

    case "fairy-lights":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M8 32Q50 56 92 32" stroke="#4a362f" strokeLinecap="round" strokeWidth="2.5" />
          <circle cx="24" cy="42" fill={color} fillOpacity="0.28" r="9" />
          <circle cx="50" cy="46" fill={color} fillOpacity="0.28" r="10" />
          <circle cx="76" cy="42" fill={color} fillOpacity="0.28" r="9" />
          <circle cx="24" cy="42" fill={color} r="4.5" />
          <circle cx="50" cy="46" fill={color} r="5" />
          <circle cx="76" cy="42" fill={color} r="4.5" />
        </svg>
      );

    case "butterfly-pastel":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M48 48C32 16 10 24 14 48c3 16 20 16 34 6z" fill={color} fillOpacity="0.82" />
          <path d="M52 48C68 16 90 24 86 48c-3 16-20 16-34 6z" fill={color} fillOpacity="0.82" />
          <path d="M48 56c-12 6-26 16-18 28 8 10 18-4 18-20z" fill={color} fillOpacity="0.6" />
          <path d="M52 56c12 6 26 16 18 28-8 10-18-4-18-20z" fill={color} fillOpacity="0.6" />
          <rect fill="#3a2922" height="36" rx="2" width="4" x="48" y="34" />
        </svg>
      );

    case "wax-seal":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <circle cx="50" cy="50" fill={color} r="32" />
          <circle cx="50" cy="50" fill="none" r="23" stroke="#fff7ed" strokeOpacity="0.55" strokeWidth="2.5" />
          <path d="M50 62c-8-6-13-11-13-16 0-4 3-7 7-7 3 0 5 1.5 6 4 1-2.5 3-4 6-4 4 0 7 3 7 7 0 5-5 10-13 16z" fill="#fff7ed" />
        </svg>
      );

    case "disco-ball":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M50 8v16" stroke={color} strokeWidth="2.5" />
          <circle cx="50" cy="54" fill={color} fillOpacity="0.22" r="28" stroke={color} strokeWidth="2.6" />
          <path d="M22 54h56M26 40h48M26 68h48M50 26v56" stroke={color} strokeWidth="1.8" />
          <ellipse cx="50" cy="54" fill="none" rx="14" ry="28" stroke={color} strokeWidth="1.8" />
          <path d="M82 24l3 7 7 3-7 3-3 7-3-7-7-3 7-3 3-7z" fill="#fbbf24" />
        </svg>
      );

    case "clapperboard":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <rect fill={color} height="42" rx="6" width="68" x="16" y="40" />
          <path d="M16 40l64-14 4 12-64 14-4-12z" fill={color} stroke="#ffffff" strokeWidth="2" />
          <path d="M28 41l10-10M48 37l10-10M68 33l8-8" stroke="#ffffff" strokeWidth="3.5" />
          <path d="M30 58h40M30 68h26" stroke="#ffffff" strokeLinecap="round" strokeOpacity="0.65" strokeWidth="2.5" />
        </svg>
      );

    case "ticket-vip":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 120 70">
          <path
            d="M12 14h96v14a7 7 0 0 0 0 14v14H12V42a7 7 0 0 0 0-14V14z"
            fill={color}
            fillOpacity="0.16"
            stroke={color}
            strokeWidth="2.5"
          />
          <path d="M40 16v38" stroke={color} strokeDasharray="4 4" strokeWidth="1.8" />
          <text fill={color} fontFamily="sans-serif" fontSize="13" fontWeight="800" textAnchor="middle" x="76" y="38">
            VIP PASS
          </text>
          <text fill={color} fontFamily="sans-serif" fontSize="10" textAnchor="middle" x="26" y="38">
            ★
          </text>
        </svg>
      );

    case "tulip-bouquet":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M50 42v42M36 48l14 36M64 48L50 84" stroke="#4f7d65" strokeLinecap="round" strokeWidth="2.8" />
          <path d="M38 22c0 12 6 20 12 20s12-8 12-20l-6 6-6-8-6 8-6-6z" fill={color} />
          <path d="M22 30c0 10 5 18 11 18s11-8 11-18l-5 5-6-6-5 6-6-5z" fill={color} fillOpacity="0.8" />
          <path d="M56 30c0 10 5 18 11 18s11-8 11-18l-5 5-6-6-5 6-6-5z" fill={color} fillOpacity="0.8" />
          <ellipse cx="50" cy="68" fill="#fde68a" rx="10" ry="4" />
        </svg>
      );

    case "sunflower":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <circle cx="50" cy="20" fill={color} r="9" />
          <circle cx="71" cy="29" fill={color} r="9" />
          <circle cx="80" cy="50" fill={color} r="9" />
          <circle cx="71" cy="71" fill={color} r="9" />
          <circle cx="50" cy="80" fill={color} r="9" />
          <circle cx="29" cy="71" fill={color} r="9" />
          <circle cx="20" cy="50" fill={color} r="9" />
          <circle cx="29" cy="29" fill={color} r="9" />
          <circle cx="50" cy="50" fill="#5a3e28" r="18" />
        </svg>
      );

    case "cherry-blossom":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M12 76C32 62 56 44 86 24" stroke="#6b4f41" strokeLinecap="round" strokeWidth="3.2" />
          <circle cx="44" cy="48" fill={color} fillOpacity="0.85" r="11" />
          <circle cx="68" cy="34" fill={color} r="9" />
          <circle cx="44" cy="48" fill="#fff7ed" r="3.5" />
          <circle cx="68" cy="34" fill="#fff7ed" r="3" />
          <circle cx="28" cy="56" fill={color} fillOpacity="0.6" r="5" />
        </svg>
      );

    case "lavender-sprig":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M50 88V24" stroke="#4f7d65" strokeLinecap="round" strokeWidth="2.8" />
          <ellipse cx="44" cy="24" fill={color} rx="5" ry="7" transform="rotate(-20 44 24)" />
          <ellipse cx="56" cy="28" fill={color} rx="5" ry="7" transform="rotate(20 56 28)" />
          <ellipse cx="43" cy="38" fill={color} fillOpacity="0.85" rx="5.5" ry="7" transform="rotate(-22 43 38)" />
          <ellipse cx="57" cy="42" fill={color} fillOpacity="0.85" rx="5.5" ry="7" transform="rotate(22 57 42)" />
          <ellipse cx="43" cy="52" fill={color} fillOpacity="0.72" rx="5.5" ry="7" transform="rotate(-22 43 52)" />
          <ellipse cx="57" cy="56" fill={color} fillOpacity="0.72" rx="5.5" ry="7" transform="rotate(22 57 56)" />
        </svg>
      );

    case "baby-breath":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M50 86V42M50 56L28 32M50 52L72 30" stroke={color} strokeLinecap="round" strokeWidth="2.4" />
          <circle cx="28" cy="32" fill="#ffffff" r="7" stroke="#d5e5db" strokeWidth="2" />
          <circle cx="50" cy="26" fill="#ffffff" r="8" stroke="#d5e5db" strokeWidth="2" />
          <circle cx="72" cy="30" fill="#ffffff" r="7" stroke="#d5e5db" strokeWidth="2" />
          <circle cx="38" cy="46" fill="#ffffff" r="6" stroke="#d5e5db" strokeWidth="2" />
          <circle cx="64" cy="44" fill="#ffffff" r="6" stroke="#d5e5db" strokeWidth="2" />
        </svg>
      );

    case "palm-gold":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <path d="M50 88V24" stroke={color} strokeLinecap="round" strokeWidth="3" />
          <path d="M50 24c-18-8-30 2-32 14 14-2 24-6 32-14z" fill={color} fillOpacity="0.82" />
          <path d="M50 24c18-8 30 2 32 14-14-2-24-6-32-14z" fill={color} fillOpacity="0.82" />
          <path d="M50 42c-20-6-30 6-30 18 14-4 22-8 30-18z" fill={color} fillOpacity="0.65" />
          <path d="M50 42c20-6 30 6 30 18-14-4-22-8-30-18z" fill={color} fillOpacity="0.65" />
        </svg>
      );

    case "badge-make-wish":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 120 70">
          <rect fill={color} height="44" rx="22" width="112" x="4" y="13" />
          <text fill="#ffffff" fontFamily="serif" fontSize="13" fontStyle="italic" fontWeight="700" textAnchor="middle" x="60" y="39">
            Make a Wish ★
          </text>
        </svg>
      );

    case "badge-best-day":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 120 70">
          <rect fill="#fffaf4" height="46" rx="14" stroke={color} strokeWidth="2.6" width="112" x="4" y="12" />
          <text fill={color} fontFamily="sans-serif" fontSize="12" fontWeight="800" letterSpacing="1" textAnchor="middle" x="60" y="34">
            BEST DAY
          </text>
          <text fill={color} fontFamily="serif" fontSize="11" fontStyle="italic" textAnchor="middle" x="60" y="48">
            ever with you
          </text>
        </svg>
      );

    case "badge-cheers":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 120 70">
          <rect fill={color} fillOpacity="0.14" height="46" rx="23" stroke={color} strokeWidth="2.2" width="112" x="4" y="12" />
          <text fill={color} fontFamily="serif" fontSize="15" fontStyle="italic" fontWeight="700" textAnchor="middle" x="60" y="40">
            Cheers &amp; Love
          </text>
        </svg>
      );

    case "badge-celebrate":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
          <circle cx="50" cy="50" fill={color} r="36" />
          <circle cx="50" cy="50" fill="none" r="29" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="1.8" />
          <text fill="#ffffff" fontFamily="sans-serif" fontSize="11" fontWeight="800" letterSpacing="1" textAnchor="middle" x="50" y="47">
            LET&apos;S
          </text>
          <text fill="#fde68a" fontFamily="serif" fontSize="13" fontStyle="italic" fontWeight="700" textAnchor="middle" x="50" y="63">
            Celebrate
          </text>
        </svg>
      );

    case "ribbon-banner":
      return (
        <svg className="size-full overflow-visible" fill="none" viewBox="0 0 120 70">
          <path d="M8 22h18v26H8l8-13-8-13zM112 22H94v26h18l-8-13 8-13z" fill={color} fillOpacity="0.72" />
          <rect fill={color} height="30" rx="6" width="84" x="18" y="18" />
          <text fill="#ffffff" fontFamily="sans-serif" fontSize="11" fontWeight="700" letterSpacing="1.5" textAnchor="middle" x="60" y="37">
            SPECIAL DAY
          </text>
        </svg>
      );
  }
}

export function StudioShapeGraphic({
  fill,
  shapeId,
  stroke,
  strokeWidth = 1.5,
}: {
  fill: string;
  shapeId: StudioShapeId;
  stroke?: string;
  strokeWidth?: number;
}) {
  const edge = stroke || "#729e86";

  if (shapeId === "divider") {
    return (
      <div className="flex size-full items-center justify-center px-2">
        <div
          className="w-full rounded-full"
          style={{
            backgroundColor: fill,
            height: `${Math.max(2, strokeWidth * 1.5)}px`,
          }}
        />
      </div>
    );
  }

  if (shapeId === "divider-diamond") {
    return (
      <svg className="size-full overflow-visible" fill="none" preserveAspectRatio="none" viewBox="0 0 120 20">
        <path d="M4 10h44M72 10h44" stroke={fill} strokeLinecap="round" strokeWidth={Math.max(1.5, strokeWidth)} vectorEffect="non-scaling-stroke" />
        <polygon fill={fill} points="60,3 67,10 60,17 53,10" stroke={edge} strokeWidth="1" />
      </svg>
    );
  }

  if (shapeId === "circle" || shapeId === "pill") {
    return (
      <div
        className="size-full rounded-full"
        style={{
          backgroundColor: fill,
          border: stroke ? `${strokeWidth}px solid ${stroke}` : undefined,
        }}
      />
    );
  }

  if (shapeId === "arch") {
    return (
      <div
        className="size-full rounded-t-[999px] rounded-b-2xl"
        style={{
          backgroundColor: fill,
          border: stroke ? `${strokeWidth}px solid ${stroke}` : undefined,
        }}
      />
    );
  }

  if (shapeId === "arch-double") {
    return (
      <div
        className="size-full rounded-t-[999px] rounded-b-2xl p-1.5"
        style={{
          backgroundColor: fill,
          border: `${Math.max(1.5, strokeWidth)}px solid ${edge}`,
        }}
      >
        <div
          className="size-full rounded-t-[999px] rounded-b-xl"
          style={{ border: `1px solid ${edge}` }}
        />
      </div>
    );
  }

  if (shapeId === "double-frame") {
    return (
      <div
        className="size-full rounded-2xl p-1.5"
        style={{
          backgroundColor: fill,
          border: `${Math.max(1.5, strokeWidth)}px solid ${edge}`,
        }}
      >
        <div
          className="size-full rounded-xl"
          style={{ border: `1px solid ${edge}` }}
        />
      </div>
    );
  }

  if (shapeId === "dashed-frame") {
    return (
      <div
        className="size-full rounded-2xl"
        style={{
          backgroundColor: fill,
          border: `${Math.max(1.5, strokeWidth)}px dashed ${edge}`,
        }}
      />
    );
  }

  if (shapeId === "polaroid-frame") {
    return (
      <div
        className="flex size-full flex-col rounded-xl p-2 pb-5 shadow-2xs"
        style={{
          backgroundColor: fill,
          border: `${Math.max(1, strokeWidth)}px solid ${edge}`,
        }}
      >
        <div
          className="flex-1 rounded-md border border-dashed"
          style={{ borderColor: `${edge}80` }}
        />
      </div>
    );
  }

  if (shapeId === "square") {
    return (
      <div
        className="size-full rounded-md"
        style={{
          backgroundColor: fill,
          border: stroke ? `${strokeWidth}px solid ${stroke}` : undefined,
        }}
      />
    );
  }

  if (shapeId === "ticket-frame") {
    return (
      <svg className="size-full overflow-visible" fill="none" preserveAspectRatio="none" viewBox="0 0 120 72">
        <path
          d="M10 4h100v22a10 10 0 0 0 0 20v22H10V46a10 10 0 0 0 0-20V4z"
          fill={fill}
          stroke={edge}
          strokeWidth={strokeWidth}
          vectorEffect="non-scaling-stroke"
        />
        <rect
          fill="none"
          height="52"
          rx="4"
          stroke={edge}
          strokeDasharray="4 3"
          strokeOpacity="0.55"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
          width="84"
          x="18"
          y="10"
        />
      </svg>
    );
  }

  if (shapeId === "scallop-frame") {
    return (
      <svg className="size-full overflow-visible" fill="none" preserveAspectRatio="none" viewBox="0 0 100 120">
        <rect
          fill={fill}
          height="104"
          rx="14"
          stroke={edge}
          strokeDasharray="6 4"
          strokeWidth={Math.max(2.5, strokeWidth * 1.4)}
          vectorEffect="non-scaling-stroke"
          width="84"
          x="8"
          y="8"
        />
        <rect
          fill="none"
          height="92"
          rx="10"
          stroke={edge}
          strokeOpacity="0.55"
          strokeWidth="1.2"
          vectorEffect="non-scaling-stroke"
          width="72"
          x="14"
          y="14"
        />
      </svg>
    );
  }

  if (shapeId === "triangle") {
    return (
      <svg className="size-full overflow-visible" fill="none" preserveAspectRatio="none" viewBox="0 0 100 100">
        <path
          d="M50 8L92 86H8L50 8z"
          fill={fill}
          stroke={edge}
          strokeLinejoin="round"
          strokeWidth={strokeWidth}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  }

  if (shapeId === "diamond") {
    return (
      <svg className="size-full overflow-visible" fill="none" preserveAspectRatio="none" viewBox="0 0 100 100">
        <path
          d="M50 6L94 50L50 94L6 50Z"
          fill={fill}
          stroke={edge}
          strokeLinejoin="round"
          strokeWidth={strokeWidth}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  }

  if (shapeId === "hexagon") {
    return (
      <svg className="size-full overflow-visible" fill="none" preserveAspectRatio="none" viewBox="0 0 100 100">
        <path
          d="M50 6L88 28V72L50 94L12 72V28Z"
          fill={fill}
          stroke={edge}
          strokeLinejoin="round"
          strokeWidth={strokeWidth}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  }

  if (shapeId === "star") {
    return (
      <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
        <path
          d="M50 8l11.5 25.5L89 37l-20.5 19L74 84 50 70 26 84l5.5-28L11 37l27.5-3.5L50 8z"
          fill={fill}
          stroke={edge}
          strokeLinejoin="round"
          strokeWidth={strokeWidth}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  }

  if (shapeId === "heart") {
    return (
      <svg className="size-full overflow-visible" fill="none" viewBox="0 0 100 100">
        <path
          d="M50 88C22 70 8 52 8 33c0-13 10-23 22-23 8.5 0 15.5 4.5 20 11 4.5-6.5 11.5-11 20-11 12 0 22 10 22 23 0 19-14 37-42 55z"
          fill={fill}
          stroke={edge}
          strokeLinejoin="round"
          strokeWidth={strokeWidth}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  }

  if (shapeId === "cloud") {
    return (
      <svg className="size-full overflow-visible" fill="none" viewBox="0 0 120 86">
        <path
          d="M32 72h58c13 0 22-9 22-20 0-10-8-19-18-20-3-14-16-24-31-24-14 0-26 9-30 22-12 1-21 10-21 22 0 11 9 20 20 20z"
          fill={fill}
          stroke={edge}
          strokeLinejoin="round"
          strokeWidth={strokeWidth}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  }

  if (shapeId === "speech-bubble") {
    return (
      <svg className="size-full overflow-visible" fill="none" viewBox="0 0 120 96">
        <path
          d="M16 12h88a12 12 0 0 1 12 12v42a12 12 0 0 1-12 12H52L30 92v-14H16A12 12 0 0 1 4 66V24a12 12 0 0 1 12-12z"
          fill={fill}
          stroke={edge}
          strokeLinejoin="round"
          strokeWidth={strokeWidth}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  }

  return (
    <div
      className="size-full rounded-3xl"
      style={{
        backgroundColor: fill,
        border: stroke ? `${strokeWidth}px solid ${stroke}` : undefined,
      }}
    />
  );
}

