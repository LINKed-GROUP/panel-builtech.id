import { useQuery } from "@tanstack/react-query";
import { get } from "@/lib/api";
import { Badge, EmptyState, ErrorState, Spinner } from "@/components/Feedback";

interface Questionnaire {
  id: number;
  title: string | null;
  title_event: string | null;
  status: string | null;
  tgl: string | null;
}

export function QuestionnairesPage() {
  const list = useQuery({ queryKey: ["questionnaires"], queryFn: () => get<Questionnaire[]>("/admin/questionnaires") });
  const rows = list.data?.data ?? [];

  return (
    <section>
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Kuesioner</h1>
        <p className="mt-1 text-sm text-muted">Formulir evaluasi pasca-event dan rekap responsnya.</p>
      </header>

      {list.isLoading && <Spinner />}
      {list.error && <ErrorState message={(list.error as Error).message} />}

      {!list.isLoading && !list.error && (
        <div className="card !p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-xs uppercase tracking-wide text-muted" style={{ borderColor: "var(--border)" }}>
                <th className="px-5 py-3 font-medium">Judul</th>
                <th className="px-5 py-3 font-medium">Event</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((q) => (
                <tr key={q.id} className="table-row border-b last:border-0" style={{ borderColor: "var(--border)" }}>
                  <td className="px-5 py-3 font-medium">{q.title ?? "—"}</td>
                  <td className="px-5 py-3 text-muted">{q.title_event ?? "—"}</td>
                  <td className="px-5 py-3">
                    {q.status === "1" ? <Badge tone="ok">Terbit</Badge> : <Badge tone="warn">Draft</Badge>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <EmptyState title="Belum ada kuesioner" />}
        </div>
      )}
    </section>
  );
}
