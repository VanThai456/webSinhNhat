export function EditorTabButton({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      aria-selected={active}
      className={`min-h-10 rounded-xl px-3 py-2 text-xs font-semibold transition sm:text-sm ${
        active
          ? "bg-white text-rose-950 shadow-sm"
          : "text-rose-900/70 hover:text-rose-950"
      }`}
      onClick={onClick}
      role="tab"
      type="button"
    >
      {label}
    </button>
  );
}

export function SectionToggle({
  checked,
  description,
  label,
  onToggle,
}: {
  checked: boolean;
  description: string;
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      aria-pressed={checked}
      className="flex min-h-12 w-full items-center justify-between gap-4 rounded-2xl border border-rose-100 bg-white px-4 py-3 text-left transition hover:border-rose-200"
      onClick={onToggle}
      type="button"
    >
      <div>
        <p className="text-sm font-medium text-rose-950">{label}</p>
        <p className="mt-0.5 text-xs text-rose-950/60">{description}</p>
      </div>
      <span
        aria-hidden="true"
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
          checked ? "bg-rose-700" : "bg-rose-200"
        }`}
      >
        <span
          className={`inline-block size-4 rounded-full bg-white transition-transform ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </span>
    </button>
  );
}

export function TextField({
  label,
  onChange,
  placeholder,
  type = "text",
  value,
}: {
  label: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: "date" | "text" | "time" | "url";
  value: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-rose-950">
        {label}
      </span>
      <input
        className="min-h-12 w-full rounded-2xl border border-rose-200 bg-white px-4 py-3 text-base text-rose-950 outline-none transition placeholder:text-rose-950/40 focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        type={type}
        value={value}
      />
    </label>
  );
}
