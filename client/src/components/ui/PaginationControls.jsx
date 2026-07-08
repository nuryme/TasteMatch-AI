const PAGE_SIZES = [10, 15, 20]

/** "Show 10/15/20 per page" — render at the top of the list so it's visible on landing. */
export function PageSizeSelect({ pageSize, setPageSize, total }) {
  if (total <= PAGE_SIZES[0]) return null

  return (
    <label className="flex items-center gap-2 text-sm text-cream/60">
      Show
      <select
        value={pageSize}
        onChange={(e) => setPageSize(Number(e.target.value))}
        aria-label="Items per page"
        className="rounded-lg border border-cream/20 bg-ink px-2 py-1.5 text-cream"
      >
        {PAGE_SIZES.map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </select>
      per page
    </label>
  )
}

/** Prev/Next pager — render at the bottom of the list. */
export default function PaginationControls({ page, setPage, totalPages, total }) {
  if (total <= PAGE_SIZES[0]) return null

  return (
    <div className="mt-8 flex items-center justify-between gap-4 border-t border-cream/10 pt-6 text-sm">
      <button
        onClick={() => setPage(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
        className="rounded-full border border-cream/20 px-4 py-1.5 text-cream/80 transition-colors hover:border-saffron disabled:opacity-30 disabled:hover:border-cream/20"
      >
        ← Prev
      </button>
      <span className="text-cream/60">
        Page <span className="text-saffron">{page}</span> of {totalPages}
      </span>
      <button
        onClick={() => setPage(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
        className="rounded-full border border-cream/20 px-4 py-1.5 text-cream/80 transition-colors hover:border-saffron disabled:opacity-30 disabled:hover:border-cream/20"
      >
        Next →
      </button>
    </div>
  )
}
