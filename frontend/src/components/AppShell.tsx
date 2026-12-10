import {
  Building2,
  CalendarDays,
  ClipboardList,
  CreditCard,
  FileBadge,
  Globe,
  Languages,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Moon,
  Package,
  ShieldCheck,
  Sun,
  Ticket,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";

interface NavItem {
  to: string;
  key: string;
  icon: LucideIcon;
}

const NAV: NavItem[] = [
  { to: "/admin", key: "nav.dashboard", icon: LayoutDashboard },
  { to: "/admin/companies", key: "nav.companies", icon: Building2 },
  { to: "/admin/users", key: "nav.users", icon: Users },
  { to: "/admin/packages", key: "nav.packages", icon: Package },
  { to: "/admin/payments", key: "nav.payments", icon: CreditCard },
  { to: "/admin/tickets", key: "nav.tickets", icon: Ticket },
  { to: "/admin/events", key: "nav.events", icon: CalendarDays },
  { to: "/admin/questionnaires", key: "nav.questionnaires", icon: ClipboardList },
  { to: "/admin/certificates", key: "nav.certificates", icon: FileBadge },
  { to: "/admin/announcements", key: "nav.announcements", icon: Megaphone },
  { to: "/admin/website", key: "nav.website", icon: Globe },
  { to: "/admin/account", key: "nav.account", icon: UserCog },
];

function initials(name: string | null, username: string) {
  const src = (name ?? username).trim();
  return src
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export function AppShell() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const { t, lang, setLang } = useI18n();
  const navigate = useNavigate();

  async function onLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="flex min-h-screen">
      <aside
        className="hidden w-64 shrink-0 flex-col border-r p-4 md:flex"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
        aria-label={t("nav.section.main")}
      >
        <div className="mb-6 flex items-center gap-2 px-2 py-1">
          <ShieldCheck className="text-brand-amber" size={22} />
          <div>
            <p className="text-sm font-bold leading-tight">{t("app.name")}</p>
            <p className="text-[11px] text-muted">{t("app.tag")}</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1">
          {NAV.map(({ to, key, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/admin"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-pill px-4 py-2 text-sm transition-colors ${
                  isActive ? "bg-brand-amber font-semibold text-[#1a1a1a]" : "hover:bg-surface-2"
                }`
              }
            >
              <Icon size={16} aria-hidden />
              {t(key)}
            </NavLink>
          ))}
        </nav>
        <div className="mt-4 border-t pt-4" style={{ borderColor: "var(--border)" }}>
          <div className="mb-3 flex items-center gap-3 px-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-navy text-xs font-bold text-white">
              {initials(user?.name ?? null, user?.username ?? "?")}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user?.name ?? user?.username}</p>
              <p className="truncate text-[11px] text-muted">{user?.level ?? "-"}</p>
            </div>
          </div>
          <button className="pill btn-ghost w-full justify-start" onClick={onLogout}>
            <LogOut size={16} /> {t("common.logout")}
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className="flex items-center justify-between gap-4 border-b px-4 py-3 md:px-8"
          style={{ borderColor: "var(--border)" }}
        >
          <div className="md:hidden flex items-center gap-2">
            <ShieldCheck className="text-brand-amber" size={20} />
            <span className="text-sm font-bold">{t("app.name")}</span>
          </div>
          <div className="hidden md:block" />
          <div className="flex items-center gap-2">
            <button
              className="pill btn-ghost"
              onClick={() => setLang(lang === "en" ? "id" : "en")}
              aria-label={t("common.language")}
              title={t("common.language")}
            >
              <Languages size={16} />
              {lang === "en" ? "EN" : "ID"}
            </button>
            <button className="pill btn-ghost" onClick={toggle} aria-label={t("common.theme")}>
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
              {theme === "dark" ? t("common.light") : t("common.dark")}
            </button>
          </div>
        </header>
        <main className="w-full flex-1 px-4 py-6 md:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
