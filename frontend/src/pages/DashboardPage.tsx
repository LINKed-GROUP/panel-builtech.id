import { useQuery } from "@tanstack/react-query";
import { Building2, CalendarDays, CreditCard, Ticket, Users } from "lucide-react";
import { get } from "@/lib/api";
import { ErrorState, Spinner } from "@/components/Feedback";

interface DashboardData {
  total_company: number;
  total_company_all: number;
  total_user: number;
  total_event: number;
  total_ticket_open: number;
  pending_payment: number;
}

function Stat({
  label,
  value,
  icon: Icon,
  hint,
}: {
  label: string;
  value: number | string;
  icon: typeof Building2;
  hint?: string;
}) {
  return (
    <div className="card animate-rise">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-muted">{label}</span>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-surface-2">
          <Icon size={16} className="text-brand-amber" aria-hidden />
        </span>
      </div>
      <p className="text-3xl font-bold tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function DashboardPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => get<DashboardData>("/admin/dashboard"),
  });

  if (isLoading) return <Spinner />;
  if (error || !data) return <ErrorState message={error instanceof Error ? error.message : "Gagal memuat dashboard."} />;

  const d = data.data;
  return (
    <section>
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Ringkasan Operasional</h1>
        <p className="mt-1 text-sm text-muted">Kondisi tenant, langganan, dan dukungan hari ini.</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Stat label="Tenant Aktif" value={d.total_company} icon={Building2} hint={`${d.total_company_all} total terdaftar`} />
        <Stat label="Pengguna Panel" value={d.total_user} icon={Users} hint="Internal, tanpa akun admin IT" />
        <Stat label="Event" value={d.total_event} icon={CalendarDays} />
        <Stat label="Tiket Terbuka" value={d.total_ticket_open} icon={Ticket} hint="Menunggu respons tim" />
        <Stat label="Pembayaran Menunggu" value={d.pending_payment} icon={CreditCard} hint="Perlu verifikasi finance" />
      </div>
    </section>
  );
}
