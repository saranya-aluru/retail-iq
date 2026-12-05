import { useMemo, useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, Search } from 'lucide-react'

export default function DataTable({ columns, rows, searchKeys = [], pageSize = 6, empty = 'No matching records.', searchPlaceholder = 'Search this table' }) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState({ key: '', direction: 1 })
  const [page, setPage] = useState(0)
  const filtered = useMemo(() => {
    const result = rows.filter((row) => !query || searchKeys.some((key) => String(row[key] ?? '').toLowerCase().includes(query.toLowerCase())))
    if (sort.key) result.sort((a, b) => String(a[sort.key] ?? '').localeCompare(String(b[sort.key] ?? ''), undefined, { numeric: true }) * sort.direction)
    return result
  }, [rows, query, searchKeys, sort])
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const visible = filtered.slice(page * pageSize, (page + 1) * pageSize)
  const toggleSort = (key) => { setSort((value) => ({ key, direction: value.key === key ? -value.direction : 1 })); setPage(0) }
  return <div className="data-table-wrap">
    <div className="table-tools"><label className="table-search"><Search size={16}/><input aria-label="Search table" placeholder={searchPlaceholder} value={query} onChange={(event) => { setQuery(event.target.value); setPage(0) }}/></label><span className="table-result-count">{filtered.length} records</span></div>
    <div className="table-scroll"><table className="data-table"><thead><tr>{columns.map((column) => <th key={column.key}><button type="button" className="sort-button" onClick={() => toggleSort(column.key)}>{column.label}<ChevronDown size={13} className={sort.key === column.key ? 'sort-active' : ''}/></button></th>)}</tr></thead><tbody>
      {visible.length ? visible.map((row, index) => <tr key={row.id || `${page}-${index}`}>{columns.map((column) => <td key={column.key}>{column.render ? column.render(row[column.key], row) : row[column.key]}</td>)}</tr>) : <tr><td colSpan={columns.length} className="table-empty">{empty}</td></tr>}
    </tbody></table></div>
    <div className="table-pagination"><span>Showing {filtered.length ? page * pageSize + 1 : 0}–{Math.min((page + 1) * pageSize, filtered.length)} of {filtered.length}</span><div><button type="button" aria-label="Previous page" disabled={page === 0} onClick={() => setPage((value) => Math.max(0, value - 1))}><ChevronLeft size={16}/></button><span>{page + 1} / {pages}</span><button type="button" aria-label="Next page" disabled={page + 1 >= pages} onClick={() => setPage((value) => Math.min(pages - 1, value + 1))}><ChevronRight size={16}/></button></div></div>
  </div>
}
