export default function AdminIconPicker({
  label = 'Icon',
  value,
  onChange,
  options = [],
  placeholder = 'e.g. code, server, cloud',
  required = false,
}) {
  const current = String(value || '').trim().toLowerCase()

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-400">{label}</label>
      {options.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {options.map((opt) => {
            const Icon = opt.icon
            const selected = current === opt.key.toLowerCase()
            return (
              <button
                key={opt.key}
                type="button"
                title={opt.label}
                onClick={() => onChange(opt.key)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border transition-colors ${
                  selected
                    ? 'bg-primary-600/25 border-primary-500 text-white'
                    : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{opt.label}</span>
              </button>
            )
          })}
        </div>
      )}
      <input
        type="text"
        className="input-field text-sm font-mono"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
      />
    </div>
  )
}
