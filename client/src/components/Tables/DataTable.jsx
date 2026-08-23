import { useMemo, useState } from "react";
import { formatCurrency, formatDate, humanizeKey, statusClasses } from "../../utils/format.js";

const CURRENCY_KEYS = /amount|price|revenue|spent|total|value/i;
const DATE_KEYS = /date|createdat|updatedat|paidat/i;
const STATUS_KEYS = /status$/i;

function inferColumns(rows) {
  if (!rows.length) return [];
  const sample = rows[0];
  return Object.keys(sample)
    .filter((k) => !["_id", "__v", "isDeleted", "id"].includes(k))
    .filter((k) => typeof sample[k] !== "object" || sample[k] === null)
    .slice(0, 7);
}

function CellValue({ column, value }) {
  if (value === null || value === undefined || value === "") return <span className="text-text-dim">—</span>;
  if (STATUS_KEYS.test(column)) {
    return (
      <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium capitalize ${statusClasses(value)}`}>
        {String(value).replace(/_/g, " ")}
      </span>
    );
  }
  if (CURRENCY_KEYS.test(column) && typeof value === "number") {
    return <span className="mono tabular-nums">{formatCurrency(value)}</span>;
  }
  if (DATE_KEYS.test(column)) {
    return <span className="text-text-muted">{formatDate(value)}</span>;
  }
  if (typeof value === "number") {
    return <span className="mono tabular-nums">{value.toLocaleString("en-IN")}</span>;
  }
  return <span>{String(value)}</span>;
}

export default function DataTable({ rows = [], title }) {
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState("asc");
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const columns = useMemo(() => inferColumns(rows), [rows]);

  const filtered = useMemo(() => {
    if (!search.trim()) return rows;
    const q = search.toLowerCase();
    return rows.filter((r) => columns.some((c) => String(r[c] ?? "").toLowerCase().includes(q)));
  }, [rows, search, columns]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    return [...filtered].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === "number" && typeof bv === "number") return sortDir === "asc" ? av - bv : bv - av;
      return sortDir === "asc"
        ? String(av ?? "").localeCompare(String(bv ?? ""))
        : String(bv ?? "").localeCompare(String(av ?? ""));
    });
  }, [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const paged = sorted.slice((page - 1) * pageSize, page * pageSize);

  function toggleSort(col) {
    if (sortKey === col) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(col);
      setSortDir("asc");
    }
  }

  if (!rows.length) {
    return (
      <div className="rounded-xl border border-border-soft bg-surface-2 px-4 py-6 text-center text-sm text-text-muted">
        No records found for this query.
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden rounded-xl border border-border-soft bg-surface-2">
      <div className="flex items-center justify-between gap-3 border-b border-border-soft px-3 py-2.5">
        <span className="text-xs font-medium text-text-muted">{title || `${rows.length} results`}</span>
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search table..."
          className="w-40 rounded-md border border-border bg-surface px-2.5 py-1 text-xs text-text placeholder:text-text-dim focus:border-accent focus:outline-none"
        />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border-soft text-left text-xs uppercase tracking-wide text-text-dim">
              {columns.map((c) => (
                <th
                  key={c}
                  onClick={() => toggleSort(c)}
                  className="cursor-pointer select-none whitespace-nowrap px-3 py-2 font-medium hover:text-text-muted"
                >
                  {humanizeKey(c)}
                  {sortKey === c && <span className="ml-1 text-accent">{sortDir === "asc" ? "↑" : "↓"}</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.map((row, i) => (
              <tr key={i} className="border-b border-border-soft/60 last:border-0 hover:bg-surface-3/40">
                {columns.map((c) => (
                  <td key={c} className="whitespace-nowrap px-3 py-2">
                    <CellValue column={c} value={row[c]} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-border-soft px-3 py-2 text-xs text-text-muted">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="rounded-md border border-border px-2 py-1 disabled:opacity-30"
            >
              Prev
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="rounded-md border border-border px-2 py-1 disabled:opacity-30"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
