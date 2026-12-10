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
  const map = {
    ok: "bg-emerald-500/15 text-emerald-400",
    warn: "bg-amber-400/15 text-amber-400",
    bad: "bg-red-500/15 text-red-400",
    info: "bg-sky-500/15 text-sky-400",
  } as const;
  return <span className={`badge ${map[tone]}`}>{children}</span>;
}
