import { useState, useEffect, useCallback, useRef } from 'react'
import toast from 'react-hot-toast'

export async function swapItemOrder(list, setList, index, direction, updateFn, useFormData = false) {
  const targetIdx = index + direction
  if (targetIdx < 0 || targetIdx >= list.length) return

  const next = [...list]
  const currentItem = next[index]
  next[index] = next[targetIdx]
  next[targetIdx] = currentItem

  const updated = next.map((item, idx) => ({ ...item, order: idx + 1 }))
  setList(updated)

  const buildPayload = (ord) => {
    if (!useFormData) return { order: ord }
    const fd = new FormData()
    fd.append('order', String(ord))
    return fd
  }

  try {
    await Promise.all([
      updateFn(updated[index].id, buildPayload(updated[index].order)),
      updateFn(updated[targetIdx].id, buildPayload(updated[targetIdx].order)),
    ])
    toast.success('Order updated')
  } catch {
    setList(list)
    toast.error('Failed to reorder')
  }
}

export async function toggleCollectionFlag(setList, item, field, updateFn) {
  const nextVal = !(item?.[field] !== false)
  setList((prev) => prev.map((row) => (row.id === item.id ? { ...row, [field]: nextVal } : row)))
  try {
    await updateFn(item.id, { [field]: nextVal })
    toast.success(nextVal ? 'Visible on site' : 'Hidden from site')
  } catch {
    setList((prev) => prev.map((row) => (row.id === item.id ? { ...row, [field]: !nextVal } : row)))
    toast.error('Failed to update status')
  }
}

export function useAdminCollection(fetchFn, deleteFn, options = {}) {
  const {
    transformList,
    deleteConfirm = 'Delete this item?',
    deleteSuccess = 'Deleted successfully',
    deleteError = 'Failed to delete',
  } = options

  const [items, setItems] = useState([])
  const [selected, setSelected] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [search, setSearch] = useState('')

  const fetchRef = useRef(fetchFn)
  const transformRef = useRef(transformList)
  useEffect(() => {
    fetchRef.current = fetchFn
    transformRef.current = transformList
  })

  const loadData = useCallback(() => {
    Promise.resolve(fetchRef.current())
      .then(({ data }) => {
        const list = data?.results || data || []
        const normalized = Array.isArray(list) ? list : []
        setItems(transformRef.current ? transformRef.current(normalized) : normalized)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const openCreate = useCallback(() => {
    setSelected(null)
    setIsModalOpen(true)
  }, [])

  const openEdit = useCallback((item) => {
    setSelected(item)
    setIsModalOpen(true)
  }, [])

  const closeModal = useCallback(() => {
    setIsModalOpen(false)
  }, [])

  const handleDelete = useCallback(
    async (id) => {
      if (!confirm(deleteConfirm)) return
      try {
        await deleteFn(id)
        setItems((prev) => prev.filter((item) => item.id !== id))
        toast.success(deleteSuccess)
      } catch {
        toast.error(deleteError)
      }
    },
    [deleteFn, deleteConfirm, deleteSuccess, deleteError]
  )

  return {
    items,
    setItems,
    selected,
    isModalOpen,
    search,
    setSearch,
    loadData,
    openCreate,
    openEdit,
    closeModal,
    handleDelete,
  }
}
