/** Shared types and tiny presentational helpers for the tenant preview console. */

export interface PreviewAddon {
  id: number;
  name: string;
  qty: number;
  unit: string;
  price: number;
  added: string;
}

export interface PreviewProfile {
  id: number;
  company_name: string;
  tenant_code: string;
  domain: string;
  ip_public: string;
  package_id: string;
  package_name: string;
  package_price: number;
  addons: PreviewAddon[];
  status: number | null;
  subscription_status: "active" | "expiring" | "expired" | "suspended" | "unrecorded";
  expires_at: string | null;
  pic: { name: string | null; email: string | null; phone: string | null; position: string | null };
  company_email: string | null;
  company_phone: string | null;
  company_address: string | null;
  company_logo: string | null;
  created_at: string | null;
}

export interface PreviewProject {
  id: number;
  code: string;
  name: string;
  category: string;
  location: string;
  pm: string | null;
  value: number;
  progress: number;
  has_progress: boolean;
  start_date: string;
  end_date: string;
  status: "on_progress" | "completed" | "delayed";
}

export interface PreviewUser {
  id: number;
  name: string;
  role: string;
  role_label: string;
  email: string;
  level: string;
  status: number;
  last_login_at: string | null;
}

export interface PreviewBilling {
  id: number;
  noref: string;
  date: string;
  month: string;
  expires_at: string;
  nominal: number;
  method: string;
  bank: string;
  status: string;
  status_label: string;
  tone: "ok" | "warn" | "bad";
}

export interface PreviewAudit {
  id: number;
  action: string;
  entity: string;
  entity_id: string;
  actor_level: string;
  ip: string;
  created_at: string;
}

export interface PreviewMetrics {
  users: { used: number; max: number; base_max: number; addon: number; percent: number; roles: { label: string; count: number }[] };
  projects: {
    used: number;
    max: number;
    base_max: number;
    addon: number;
    percent: number;
    on_progress: number;
    completed: number;
    delayed: number;
    avg_progress: number;
    total_value: number;
  };
  storage: {
    used_gb: number;
    max_gb: number;
    percent: number;
    is_dummy: boolean;
    breakdown: { label: string; gb: number; files: number }[];
  };
  activity: {
    last_activity_at: string | null;
    last_activity_by: string | null;
    transactions_7d: number;
    breakdown_7d: { label: string; count: number }[];
    node_status: "healthy" | "offline" | "suspended";
    tenant_db: string | null;
  };
}

export interface PreviewData {
  company_profile: PreviewProfile;
  metrics: PreviewMetrics;
  projects: PreviewProject[];
  users: PreviewUser[];
  billing_history: PreviewBilling[];
  audit_trail: PreviewAudit[];
}

const rupiahFmt = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });

export function rupiah(n: number): string {
  return rupiahFmt.format(n || 0);
}

/** 1_250_000_000 -> "1,25 M" for tight spaces like donut centres. */
export function compactRupiah(n: number): string {
  if (n >= 1e12) return `${(n / 1e12).toFixed(2).replace(".", ",")} T`;
  if (n >= 1e9) return `${(n / 1e9).toFixed(2).replace(".", ",")} M`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace(".", ",")} jt`;
  if (n >= 1e3) return `${Math.round(n / 1e3)} rb`;
  return String(Math.round(n));
}

export function dateID(s: string | null | undefined): string {
  if (!s) return "—";
  return s.slice(0, 10);
}

/** "2026-07-16 06:47:05" -> "16 Jul 2026 · 06:47" (server time, no tz math). */
export function dateTimeID(s: string | null | undefined): string {
  if (!s) return "—";
  const [d, t] = s.replace("T", " ").split(" ");
  const [y, m, day] = (d ?? "").split("-");
  if (!y || !m || !day) return s;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const label = `${day} ${months[Number(m) - 1] ?? m} ${y}`;
  return t ? `${label} · ${t.slice(0, 5)}` : label;
}

/** Relative age for a timestamp, computed in the browser. */
export function timeAgo(s: string | null | undefined, now = Date.now()): string | null {
  if (!s) return null;
  const ts = Date.parse(s.replace(" ", "T"));
  if (Number.isNaN(ts)) return null;
  const diff = Math.max(0, now - ts);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 31) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}

export function initials(name: string): string {
  return name
    .split(/[\s.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}
