import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PageMeta } from "@/lib/api";

export function Pagination({ meta, onPage }: { meta?: PageMeta; onPage: (p: number) => void }) {
  if (!meta || meta.total_pages <= 1) return null;
  const { page, total_pages, total } = meta;
  return (
    <div className="mt-4 flex items-center justify-between text-sm">
      <span className="text-muted">
        {total} data · halaman {page}/{total_pages}
      </span>
      <div className="flex gap-2">
        <button className="pill btn-ghost !py-1.5" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          <ChevronLeft size={16} /> Sebelumnya
        </button>
        <button className="pill btn-ghost !py-1.5" disabled={page >= total_pages} onClick={() => onPage(page + 1)}>
          Berikutnya <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
