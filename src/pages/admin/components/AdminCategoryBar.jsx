import { useState } from 'react'
import { Edit2, Check, X, ArrowLeft, ArrowRight, ArrowLeftRight } from 'lucide-react'
import toast from 'react-hot-toast'
import { fetchSettings, updateSiteSettings } from '../../../api'
import { buildPublicCategories } from '../../../utils/catalogConfig'

export default function AdminCategoryBar({
  items = [],
  selectedCategory,
  onSelectCategory,
  formatLabel,
  onRenameCategory,
  orderSettingKey,
  presets = [],
  maxLength = 50,
}) {
  const [renaming, setRenaming] = useState(false)
  const [reordering, setReordering] = useState(false)
  const [oldCat, setOldCat] = useState('')
  const [newCat, setNewCat] = useState('')
  const [orderedKeys, setOrderedKeys] = useState([])
  const [savedSectionContent, setSavedSectionContent] = useState({})
  const [saving, setSaving] = useState(false)

  const counts = new Map()
  items.forEach((item) => {
    const key = String(item?.category || '').trim()
    if (!key) return
    counts.set(key, (counts.get(key) || 0) + 1)
  })
  const categories = Array.from(counts.entries())

  if (categories.length === 0) return null

  const openRename = () => {
    const initialOld = selectedCategory !== 'all' && counts.has(selectedCategory)
      ? selectedCategory
      : categories[0][0]
    setOldCat(initialOld)
    setNewCat(formatLabel ? formatLabel(initialOld) : initialOld)
    setReordering(false)
    setRenaming(true)
  }

  const openReorder = async () => {
    setRenaming(false)
    try {
      const { data } = await fetchSettings()
      const sc = data?.section_content || {}
      setSavedSectionContent(sc)
      const ordered = buildPublicCategories(presets, items, null, sc[orderSettingKey || ''])
      setOrderedKeys(ordered.map((c) => c.key))
    } catch {
      setSavedSectionContent({})
      setOrderedKeys(categories.map(([cat]) => cat))
    }
    setReordering(true)
  }

  const moveOrder = (idx, dir) => {
    const nextIdx = idx + dir
    if (nextIdx < 0 || nextIdx >= orderedKeys.length) return
    setOrderedKeys((prev) => {
      const copy = [...prev]
      const [picked] = copy.splice(idx, 1)
      copy.splice(nextIdx, 0, picked)
      return copy
    })
  }

  const saveCategoryOrder = async () => {
    if (!orderSettingKey) return
    setSaving(true)
    try {
      await updateSiteSettings({
        section_content: {
          ...savedSectionContent,
          [orderSettingKey]: orderedKeys.join(', '),
        },
      })
      toast.success('Category display order saved')
      setReordering(false)
    } catch {
      toast.error('Failed to save category order')
    } finally {
      setSaving(false)
    }
  }

  const handleRenameSubmit = async (e) => {
    e.preventDefault()
    const cleanNew = newCat.trim()
    if (!oldCat || !cleanNew) {
      toast.error('Enter a new category name')
      return
    }
    if (oldCat === cleanNew) {
      setRenaming(false)
      return
    }
    setSaving(true)
    try {
      const { data } = await onRenameCategory({ old_category: oldCat, new_category: cleanNew })
      toast.success(`Updated ${data?.updated_count ?? ''} item(s) to "${cleanNew}"`)
      if (selectedCategory === oldCat) onSelectCategory(cleanNew)
      setRenaming(false)
    } catch (err) {
      toast.error(err?.response?.data?.category?.[0] || 'Failed to rename category')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mb-4 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              selectedCategory === 'all'
                ? 'bg-primary-600 border-primary-500 text-white'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            All ({items.length})
          </button>
          {categories.map(([cat, count]) => (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                selectedCategory === cat
                  ? 'bg-primary-600 border-primary-500 text-white'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {formatLabel ? formatLabel(cat) : cat} ({count})
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {orderSettingKey && categories.length > 1 && !reordering && (
            <button
              type="button"
              onClick={openReorder}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-primary-400" />
              Order Tabs
            </button>
          )}
          {onRenameCategory && !renaming && (
            <button
              type="button"
              onClick={openRename}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
            >
              <Edit2 className="w-3.5 h-3.5 text-primary-400" />
              Rename / Edit Category
            </button>
          )}
        </div>
      </div>

      {renaming && (
        <form
          onSubmit={handleRenameSubmit}
          className="p-3 rounded-xl bg-slate-900/90 border border-slate-700 flex flex-col sm:flex-row sm:items-center gap-2.5"
        >
          <span className="text-xs font-semibold text-slate-300 whitespace-nowrap">Rename Category:</span>
          <select
            className="input-field text-xs bg-slate-950 text-white py-2 sm:w-48"
            value={oldCat}
            onChange={(e) => {
              const chosen = e.target.value
              setOldCat(chosen)
              setNewCat(formatLabel ? formatLabel(chosen) : chosen)
            }}
          >
            {categories.map(([cat, count]) => (
              <option key={cat} value={cat}>
                {formatLabel ? formatLabel(cat) : cat} [{cat}] ({count})
              </option>
            ))}
          </select>
          <span className="hidden sm:inline text-slate-500 text-xs">→</span>
          <input
            type="text"
            maxLength={maxLength}
            className="input-field text-xs py-2 flex-1"
            placeholder="New category name..."
            value={newCat}
            onChange={(e) => setNewCat(e.target.value)}
            required
          />
          <div className="flex items-center gap-2 justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary-600 hover:bg-primary-700 text-white disabled:opacity-50"
            >
              <Check className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Apply'}
            </button>
            <button
              type="button"
              onClick={() => setRenaming(false)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 text-slate-300 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
              Cancel
            </button>
          </div>
        </form>
      )}

      {reordering && (
        <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-700 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-300">
              Reorder Public Category Display Order:
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={saveCategoryOrder}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary-600 hover:bg-primary-700 text-white disabled:opacity-50"
              >
                <Check className="w-3.5 h-3.5" />
                {saving ? 'Saving...' : 'Save Order'}
              </button>
              <button
                type="button"
                onClick={() => setReordering(false)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 text-slate-300 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
                Cancel
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {orderedKeys.map((cat, idx) => (
              <div
                key={cat}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-200"
              >
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveOrder(idx, -1)}
                  aria-label={`Move ${cat} earlier`}
                  className="text-slate-400 hover:text-white disabled:opacity-30"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <span className="font-medium">{formatLabel ? formatLabel(cat) : cat}</span>
                <button
                  type="button"
                  disabled={idx === orderedKeys.length - 1}
                  onClick={() => moveOrder(idx, 1)}
                  aria-label={`Move ${cat} later`}
                  className="text-slate-400 hover:text-white disabled:opacity-30"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
