import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type { LucideIcon } from "lucide-react";

// One action button for every data table: icon only, semantic colour, tooltip.
// Tone is a fixed hex pair (not a Tailwind class) so both themes read the same.
type Tone = "preview" | "edit" | "danger" | "approve" | "neutral" | "warn";

const TONES: Record<Tone, { bg: string; hover: string; fg: string; ring: string }> = {
  preview: { bg: "#ffdf00", hover: "#e6c800", fg: "#0F172A", ring: "#ffdf00" }, // Builtech amber
  edit: { bg: "rgb(37 99 235)", hover: "rgb(29 78 216)", fg: "#ffffff", ring: "rgb(37 99 235)" }, // blue-600
  danger: { bg: "rgb(220 38 38)", hover: "rgb(185 28 28)", fg: "#ffffff", ring: "rgb(220 38 38)" }, // red-600
  approve: { bg: "rgb(5 150 105)", hover: "rgb(4 120 87)", fg: "#ffffff", ring: "rgb(5 150 105)" }, // emerald-600
  warn: { bg: "rgb(217 119 6)", hover: "rgb(180 83 9)", fg: "#ffffff", ring: "rgb(217 119 6)" }, // amber-600
  neutral: { bg: "rgb(100 116 139)", hover: "rgb(71 85 105)", fg: "#ffffff", ring: "rgb(100 116 139)" }, // slate-500
};

interface Props {
  icon: LucideIcon;
  label: string;
  tone: Tone;
  onClick?: () => void;
  disabled?: boolean;
  children?: ReactNode;
}

const base =
  "inline-flex h-8 w-8 items-center justify-center rounded-lg transition-all duration-150 " +
  "hover:brightness-95 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 " +
  "disabled:cursor-not-allowed disabled:opacity-50";

export function TableActionButton({ icon: Icon, label, tone, onClick, disabled }: Props) {
  const c = TONES[tone];
  return (
    <button
      type="button"
      className={base}
      style={{ backgroundColor: c.bg, color: c.fg, outlineColor: c.ring }}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
    >
      <Icon size={16} strokeWidth={2.25} aria-hidden />
    </button>
  );
}

// Same look, but an anchor for navigation actions (e.g. /companies/:id/preview).
export function TableActionLink({
  icon: Icon,
  label,
  tone,
  to,
}: {
  icon: LucideIcon;
  label: string;
  tone: Tone;
  to: string;
}) {
  const c = TONES[tone];
  return (
    <Link
      to={to}
      className={base}
      style={{ backgroundColor: c.bg, color: c.fg, outlineColor: c.ring }}
      aria-label={label}
      title={label}
    >
      <Icon size={16} strokeWidth={2.25} aria-hidden />
    </Link>
  );
}

// Right-aligned wrapper so action cells never wrap the buttons on 1366px screens.
export function TableActions({ children }: { children: ReactNode }) {
  return <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">{children}</div>;
}