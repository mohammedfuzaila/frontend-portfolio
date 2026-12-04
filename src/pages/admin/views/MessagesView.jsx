import { useEffect, useState } from 'react'
import { Mail, Trash2, CheckCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import {
  fetchAllMessages,
  markMessageRead,
  markAllMessagesRead,
  bulkDeleteMessages,
  deleteMessage,
} from '../../../api'
import { AdminSearchInput } from './AdminTableShell'

export default function MessagesView({ onStatsRefresh }) {
  const [messages, setMessages] = useState([])
  const [unreadOnly, setUnreadOnly] = useState(false)
  const [search, setSearch] = useState('')
  const [selectedIds, setSelectedIds] = useState([])

  useEffect(() => {
    fetchAllMessages()
      .then(({ data }) => setMessages(data?.results || data || []))
      .catch(() => {})
  }, [])

  const handleRead = async (id) => {
    try {
      await markMessageRead(id)
      setMessages((m) => m.map((msg) => (msg.id === id ? { ...msg, is_read: true } : msg)))
      onStatsRefresh?.()
      toast.success('Message marked as read')
    } catch {
      toast.error('Failed')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this message permanently?')) return
    try {
      await deleteMessage(id)
      setMessages((m) => m.filter((msg) => msg.id !== id))
      setSelectedIds((prev) => prev.filter((sid) => sid !== id))
      onStatsRefresh?.()
      toast.success('Message deleted')
    } catch {
      toast.error('Failed to delete message')
    }
  }

  const handleMarkAllRead = async () => {
    try {
      await markAllMessagesRead()
      setMessages((m) => m.map((msg) => ({ ...msg, is_read: true })))
      onStatsRefresh?.()
      toast.success('All messages marked as read')
    } catch {
      toast.error('Failed to mark all read')
    }
  }

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return
    if (!confirm(`Delete ${selectedIds.length} selected message(s) permanently?`)) return
    try {
      await bulkDeleteMessages(selectedIds)
      const idSet = new Set(selectedIds)
      setMessages((m) => m.filter((msg) => !idSet.has(msg.id)))
      setSelectedIds([])
      onStatsRefresh?.()
      toast.success('Selected messages deleted')
    } catch {
      toast.error('Failed to delete selected messages')
    }
  }

  const toggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const unreadCount = messages.filter((m) => !m.is_read).length

  const displayed = messages.filter((m) => {
    if (unreadOnly && m.is_read) return false
    if (!search) return true
    const q = search.toLowerCase()
    return (
      String(m.name || '').toLowerCase().includes(q) ||
      String(m.email || '').toLowerCase().includes(q) ||
      String(m.subject || '').toLowerCase().includes(q) ||
      String(m.message || '').toLowerCase().includes(q)
    )
  })

  return (
    <div>
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold text-white">Contact Messages</h2>
          {unreadCount > 0 && (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/20 border border-rose-500/30 text-rose-300">
              {unreadCount} unread
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <AdminSearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search sender, subject, text..."
          />
          <button
            type="button"
            onClick={() => setUnreadOnly((u) => !u)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-colors ${
              unreadOnly
                ? 'bg-primary-600 border-primary-500 text-white'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            {unreadOnly ? 'Showing Unread Only' : 'Filter: Unread Only'}
          </button>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/25 transition-colors"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              Mark All Read
            </button>
          )}
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={handleBulkDelete}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-500/15 border border-rose-500/30 text-rose-300 hover:bg-rose-500/25 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete Selected ({selectedIds.length})
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {displayed.map((msg) => (
          <div
            key={msg.id}
            className={`admin-card rounded-xl border border-slate-700/60 ${
              !msg.is_read ? 'border-primary-500/30' : ''
            }`}
          >
            <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <input
                  type="checkbox"
                  aria-label={`Select message from ${msg.name}`}
                  checked={selectedIds.includes(msg.id)}
                  onChange={() => toggleSelect(msg.id)}
                  className="mt-1 w-4 h-4 rounded border-slate-700 bg-slate-800 text-primary-600 flex-shrink-0 cursor-pointer"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-white">{msg.name}</span>
                    {!msg.is_read && <span className="w-2 h-2 rounded-full bg-primary-500 animate-pulse" />}
                  </div>
                  <div className="text-slate-400 text-xs mb-2">
                    {msg.email} · {new Date(msg.created_at).toLocaleDateString()}
                  </div>
                  <div className="font-medium text-slate-300 text-sm mb-1">{msg.subject}</div>
                  <p className="text-slate-400 text-sm leading-relaxed break-words">{msg.message}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <a
                  href={`mailto:${msg.email}?subject=${encodeURIComponent(
                    `Re: ${msg.subject || 'Your Portfolio Inquiry'}`
                  )}`}
                  className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 px-2.5 py-1.5 bg-emerald-500/10 rounded-lg hover:bg-emerald-500/20 transition-all font-medium"
                >
                  <Mail className="w-3.5 h-3.5" /> Reply
                </a>
                {!msg.is_read && (
                  <button
                    type="button"
                    onClick={() => handleRead(msg.id)}
                    className="text-xs text-primary-400 hover:text-primary-300 px-2.5 py-1.5 bg-primary-500/10 rounded-lg hover:bg-primary-500/20 transition-all font-medium"
                  >
                    Mark Read
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(msg.id)}
                  className="text-slate-400 hover:text-red-400 transition-colors p-1.5 rounded-lg hover:bg-red-500/10"
                  title="Delete message"
                  aria-label="Delete message"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {displayed.length === 0 && (
          <p className="text-slate-500 text-center py-8">
            {search || unreadOnly ? 'No messages match your filters.' : 'No messages found.'}
          </p>
        )}
      </div>
    </div>
  )
}
