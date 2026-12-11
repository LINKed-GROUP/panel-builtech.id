import {
  Building2,
  CalendarDays,
  CreditCard,
  Languages,
  LayoutDashboard,
  LogOut,
  MapPin,
  Megaphone,
  Moon,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Ticket,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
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
  { to: "/admin/monitoring", key: "nav.monitoring", icon: MapPin },
  { to: "/admin/events", key: "nav.events", icon: CalendarDays },
  // Hidden for now: Kuisioner, Sertifikat, Website (routes kept, menu removed).
  { to: "/admin/announcements", key: "nav.announcements", icon: Megaphone },
  { to: "/admin/account", key: "nav.account", icon: UserCog },
];

const COLLAPSE_KEY = "builtech.sidebar";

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
  // Collapsed keeps the icon rail visible (the reference behaviour).
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === "1");

  useEffect(() => {
    localStorage.setItem(COLLAPSE_KEY, collapsed ? "1" : "0");
  }, [collapsed]);

  async function onLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  const toggleLabel = collapsed ? t("common.showSidebar") : t("common.hideSidebar");

  return (
    <div className="flex min-h-screen">
      <aside
        className={`glass-sidebar sidebar-rail sticky top-4 mb-4 ml-4 hidden h-[calc(100vh-2rem)] shrink-0 flex-col p-4 md:flex ${
          collapsed ? "w-[80px]" : "w-[270px]"
        }`}
        data-collapsed={collapsed}
        aria-label={t("nav.section.main")}
      >
        <div className={`mb-6 px-1 py-1 ${collapsed ? "flex justify-center" : ""}`}>
          {/* Expanded: horizontal wordmark. Collapsed: vertical lockup. The source PNGs are
              navy, so dark mode inverts them to white; light mode uses them as-is. */}
          <img
            key={collapsed ? "vertical" : "horizontal"}
            src={collapsed ? "/img/Veritical-Tr.png" : "/img/Logo.png"}
            alt={t("app.name")}
            className={`logo-brand logo-swap w-auto object-contain ${collapsed ? "h-12" : "h-8"}`}
            width={collapsed ? 40 : 160}
            height={collapsed ? 48 : 32}
          />
        </div>

        <nav className="sidebar-nav flex-1 space-y-1.5 overflow-y-auto">
          {NAV.map(({ to, key, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/admin"}
              title={collapsed ? t(key) : undefined}
              aria-label={collapsed ? t(key) : undefined}
              className={({ isActive }) =>
                `glass-item ${collapsed ? "justify-center !gap-0 !px-0" : ""} ${
                  isActive ? "glass-item-active" : ""
                }`
              }
            >
              <Icon size={18} className="shrink-0" aria-hidden />
              <span className="sidebar-label truncate" aria-hidden={collapsed || undefined}>
                {t(key)}
              </span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-4 border-t pt-4" style={{ borderColor: "var(--sidebar-border)" }}>
          <div className={`mb-3 flex items-center gap-3 px-1 ${collapsed ? "justify-center" : ""}`}>
            <span
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-navy text-xs font-bold text-white"
              title={collapsed ? (user?.name ?? user?.username) : undefined}
            >
              {initials(user?.name ?? null, user?.username ?? "?")}
            </span>
            <div className="sidebar-label min-w-0" aria-hidden={collapsed || undefined}>
              <p className="truncate text-sm font-medium">{user?.name ?? user?.username}</p>
              <p className="truncate text-[11px] text-muted">{user?.level ?? "-"}</p>
            </div>
          </div>
          <button
            className={`pill btn-ghost w-full ${collapsed ? "justify-center !px-0" : "justify-start"}`}
            onClick={onLogout}
            title={collapsed ? t("common.logout") : undefined}
            aria-label={t("common.logout")}
          >
            <LogOut size={16} className="shrink-0" />
            <span className="sidebar-label truncate" aria-hidden={collapsed || undefined}>
              {t("common.logout")}
            </span>
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className="flex items-center justify-between gap-4 px-4 py-3 md:px-8"
          style={{ borderColor: "var(--border)" }}
        >
          <div className="flex items-center gap-3">
            <button
              className="pill btn-ghost !px-3 hidden md:inline-flex"
              onClick={() => setCollapsed((v) => !v)}
              aria-label={toggleLabel}
              aria-expanded={!collapsed}
              title={toggleLabel}
            >
              {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
            </button>
            <div className="flex items-center gap-2 md:hidden">
              <img src="/img/Logo.png" alt={t("app.name")} className="logo-brand h-7 w-auto" width={140} height={28} />
            </div>
          </div>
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
