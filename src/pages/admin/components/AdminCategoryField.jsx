import { useState } from 'react'
import { Plus, ListFilter } from 'lucide-react'

export default function AdminCategoryField({
  label = 'Category *',
  value,
  onChange,
  options = [],
  placeholder = 'e.g. Cloud & AWS',
  maxLength = 50,
}) {
  const cleanValue = String(value || '').trim()
  const hasPresetMatch = options.some((opt) => opt.key === cleanValue)
  const [customMode, setCustomMode] = useState(() => Boolean(cleanValue && !hasPresetMatch))

  const handleSelectChange = (e) => {
    const selected = e.target.value
    if (selected === '__custom__') {
      setCustomMode(true)
      onChange('')
    } else {
      setCustomMode(false)
      onChange(selected)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-1">
        <label className="block text-sm font-medium text-slate-400">{label}</label>
        <button
          type="button"
          onClick={() => {
            if (customMode) {
              setCustomMode(false)
              if (!hasPresetMatch && options[0]?.key) {
                onChange(options[0].key)
              }
            } else {
              setCustomMode(true)
            }
          }}
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary-400 hover:text-primary-300"
        >
          {customMode ? (
            <>
              <ListFilter className="w-3 h-3" /> Choose Existing
            </>
          ) : (
            <>
              <Plus className="w-3 h-3" /> Add Custom
            </>
          )}
        </button>
      </div>

      {customMode ? (
        <input
          type="text"
          maxLength={maxLength}
          className="input-field text-sm"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required
        />
      ) : (
        <select
          className="input-field text-sm bg-slate-900 text-white"
          value={hasPresetMatch ? cleanValue : '__custom__'}
          onChange={handleSelectChange}
          required
        >
          {options.map((opt) => (
            <option key={opt.key} value={opt.key}>
              {opt.label}{opt.label.toLowerCase() !== opt.key.toLowerCase() ? ` (${opt.key})` : ''}
            </option>
          ))}
          <option value="__custom__">+ Type Custom Category...</option>
        </select>
      )}
    </div>
  )
}
