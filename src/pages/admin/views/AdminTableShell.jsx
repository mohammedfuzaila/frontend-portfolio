import { ArrowUp, ArrowDown, PlusCircle, Search, X } from 'lucide-react'

export function ReorderButtons({ index, total, onUp, onDown }) {
  return (
    <div className="flex items-center gap-0.5 mr-1">
      <button
        type="button"
        disabled={index === 0}
        onClick={onUp}
        title="Move up"
        aria-label="Move item up"
        className="p-1 text-slate-500 hover:text-white disabled:opacity-25 disabled:pointer-events-none transition-colors"
      >
        <ArrowUp className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        disabled={index === total - 1}
        onClick={onDown}
        title="Move down"
        aria-label="Move item down"
        className="p-1 text-slate-500 hover:text-white disabled:opacity-25 disabled:pointer-events-none transition-colors"
      >
        <ArrowDown className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}

export function AdminSearchInput({ value, onChange, placeholder = 'Search...' }) {
  return (
    <div className="relative w-full sm:w-64">
      <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full pl-8 pr-8 py-2 rounded-xl bg-slate-900/80 border border-slate-700/80 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-primary-500/60"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  )
}

export function CrudTableShell({
  title,
  count,
  addLabel,
  onAdd,
  search,
  onSearchChange,
  searchPlaceholder,
  extraControls,
  belowHeader,
  headers,
  emptyMessage,
  isEmpty,
  children,
}) {
  return (
    <div>
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold text-white">{title}</h2>
          {typeof count === 'number' && (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-slate-800 border border-slate-700 text-slate-300">
              {count}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {onSearchChange && (
            <AdminSearchInput
              value={search}
              onChange={onSearchChange}
              placeholder={searchPlaceholder}
            />
          )}
          {extraControls}
          {addLabel && onAdd && (
            <button
              type="button"
              onClick={onAdd}
              className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-primary-700 transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              {addLabel}
            </button>
          )}
        </div>
      </div>

      {belowHeader}

      <div className="admin-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700 text-slate-400 font-semibold">
              {headers.map((col) => (
                <th key={col.label} className={col.className}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">{children}</tbody>
        </table>
        {isEmpty && (
          <p className="text-slate-500 text-sm text-center py-8">{emptyMessage}</p>
        )}
      </div>
    </div>
  )
}
