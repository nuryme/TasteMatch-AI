import { useState } from 'react'

/** Client-side pagination over an already-fetched list. */
export function usePagination(items) {
  const [pageSize, setPageSizeRaw] = useState(10)
  const [page, setPage] = useState(1)
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  const current = Math.min(page, totalPages) // clamp when filters shrink the list
  const pageItems = items.slice((current - 1) * pageSize, current * pageSize)
  const setPageSize = (n) => {
    setPageSizeRaw(n)
    setPage(1)
  }
  return { pageItems, page: current, setPage, pageSize, setPageSize, totalPages, total: items.length }
}
