import { Loader2 } from "lucide-react";

export function Spinner({ label = "Memuat…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-12 text-sm text-muted" role="status">
      <Loader2 className="animate-spin" size={18} aria-hidden />
      {label}
    </div>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center gap-1 py-12 text-center">
      <p className="text-sm font-medium">{title}</p>
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div className="rounded-[12px] border border-red-500/40 bg-red-500/10 p-4 text-sm" role="alert">
      {message}
    </div>
  );
}

export function SuccessState({ message }: { message: string }) {
  return (
    <div className="rounded-[12px] border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm" role="status">
      {message}
    </div>
  );
}

export function Badge({ tone, children }: { tone: "ok" | "warn" | "bad" | "info"; children: React.ReactNode }) {
  // Tones come from CSS vars so each mode keeps its own readable pairing.
  const map = {
    ok: { fg: "var(--tone-emerald)", bg: "color-mix(in srgb, var(--tone-emerald) 16%, transparent)" },
    warn: { fg: "var(--tone-amber)", bg: "color-mix(in srgb, var(--tone-amber) 18%, transparent)" },
    bad: { fg: "var(--tone-rose)", bg: "color-mix(in srgb, var(--tone-rose) 16%, transparent)" },
    info: { fg: "var(--tone-sky)", bg: "color-mix(in srgb, var(--tone-sky) 16%, transparent)" },
  } as const;
  const t = map[tone];
  return (
    <span
      className="badge"
      style={{ color: t.fg, background: t.bg, border: `1px solid color-mix(in srgb, ${t.fg} 35%, transparent)` }}
    >
      {children}
    </span>
  );
}
