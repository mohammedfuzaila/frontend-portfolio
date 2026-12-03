import { useState } from 'react'
import { Edit3, Trash2 } from 'lucide-react'
import { fetchBlogs, deleteBlog } from '../../../api'
import BlogFormModal from '../components/BlogFormModal'
import { CrudTableShell } from './AdminTableShell'
import { useAdminCollection } from './useAdminCollection'

export default function BlogsView() {
  const [statusFilter, setStatusFilter] = useState('all')
  const {
    items: blogs,
    selected,
    isModalOpen,
    search,
    setSearch,
    loadData,
    openCreate,
    openEdit,
    closeModal,
    handleDelete,
  } = useAdminCollection(fetchBlogs, deleteBlog, {
    deleteConfirm: 'Delete this post?',
    deleteSuccess: 'Post deleted',
    deleteError: 'Failed',
  })

  const filtered = blogs.filter((b) => {
    if (statusFilter === 'published' && !b.is_published) return false
    if (statusFilter === 'draft' && b.is_published) return false
    if (!search) return true
    const q = search.toLowerCase()
    return (
      String(b.title || '').toLowerCase().includes(q) ||
      String(b.category || '').toLowerCase().includes(q)
    )
  })

  return (
    <>
      <CrudTableShell
        title="Blog Posts"
        count={blogs.length}
        addLabel="New Post"
        onAdd={openCreate}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search posts..."
        extraControls={
          <div className="flex items-center rounded-xl bg-slate-900 border border-slate-700 p-0.5 text-xs">
            {[
              { key: 'all', label: 'All' },
              { key: 'published', label: 'Published' },
              { key: 'draft', label: 'Draft' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  statusFilter === tab.key
                    ? 'bg-primary-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        }
        headers={[
          { label: 'Title', className: 'text-left py-3 px-4' },
          { label: 'Category', className: 'text-left py-3 px-4 hidden md:table-cell' },
          { label: 'Status', className: 'text-left py-3 px-4 hidden md:table-cell' },
          { label: 'Actions', className: 'text-right py-3 px-4' },
        ]}
        isEmpty={filtered.length === 0}
        emptyMessage={search || statusFilter !== 'all' ? 'No posts match your filters.' : 'No blog posts yet.'}
      >
        {filtered.map((b) => (
          <tr key={b.id} className="hover:bg-slate-700/30 transition-colors">
            <td className="py-3 px-4">
              <div className="font-medium text-white">{b.title}</div>
              <div className="text-slate-400 text-xs">{b.read_time} min read</div>
            </td>
            <td className="py-3 px-4 hidden md:table-cell text-slate-400 text-xs">{b.category}</td>
            <td className="py-3 px-4 hidden md:table-cell">
              <span
                className={`text-xs px-2 py-1 rounded-full ${
                  b.is_published ? 'bg-green-500/20 text-green-300' : 'bg-slate-700 text-slate-400'
                }`}
              >
                {b.is_published ? 'Published' : 'Draft'}
              </span>
            </td>
            <td className="py-3 px-4">
              <div className="flex items-center gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => openEdit(b)}
                  aria-label="Edit blog post"
                  className="text-slate-400 hover:text-primary-400 transition-colors"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(b.id)}
                  aria-label="Delete blog post"
                  className="text-slate-400 hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </td>
          </tr>
        ))}
      </CrudTableShell>

      <BlogFormModal
        isOpen={isModalOpen}
        onClose={closeModal}
        blog={selected}
        onSuccess={loadData}
      />
    </>
  )
}
