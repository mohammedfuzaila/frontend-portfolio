import { useState } from 'react'
import { Edit3, Trash2 } from 'lucide-react'
import { fetchBlogs, deleteBlog, updateBlog, renameBlogCategory } from '../../../api'
import BlogFormModal from '../components/BlogFormModal'
import AdminCategoryBar from '../components/AdminCategoryBar'
import { CrudTableShell } from './AdminTableShell'
import { StatusPill } from './CatalogViews'
import { useAdminCollection } from './useAdminCollection'
import toast from 'react-hot-toast'

export default function BlogsView() {
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const {
    items: blogs,
    setItems: setBlogs,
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
    if (selectedCategory !== 'all' && b.category !== selectedCategory) return false
    if (!search) return true
    const q = search.toLowerCase()
    return (
      String(b.title || '').toLowerCase().includes(q) ||
      String(b.category || '').toLowerCase().includes(q)
    )
  })

  const togglePublish = async (post) => {
    const nextVal = !post.is_published
    setBlogs((prev) => prev.map((row) => (row.id === post.id ? { ...row, is_published: nextVal } : row)))
    try {
      await updateBlog(post.id, { is_published: nextVal })
      toast.success(nextVal ? 'Post published' : 'Moved to draft')
    } catch {
      setBlogs((prev) => prev.map((row) => (row.id === post.id ? { ...row, is_published: !nextVal } : row)))
      toast.error('Failed to update post status')
    }
  }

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
        belowHeader={
          <AdminCategoryBar
            items={blogs}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            maxLength={100}
            onRenameCategory={async (payload) => {
              const res = await renameBlogCategory(payload)
              loadData()
              return res
            }}
          />
        }
        headers={[
          { label: 'Title', className: 'text-left py-3 px-4' },
          { label: 'Category', className: 'text-left py-3 px-4 hidden md:table-cell' },
          { label: 'Status', className: 'text-left py-3 px-4 hidden md:table-cell' },
          { label: 'Actions', className: 'text-right py-3 px-4' },
        ]}
        isEmpty={filtered.length === 0}
        emptyMessage={search || statusFilter !== 'all' || selectedCategory !== 'all' ? 'No posts match your filters.' : 'No blog posts yet.'}
      >
        {filtered.map((b) => (
          <tr key={b.id} className="hover:bg-slate-700/30 transition-colors">
            <td className="py-3 px-4">
              <div className="flex items-center gap-3">
                {b.cover_image_url && (
                  <img
                    src={b.cover_image_url}
                    alt={b.title}
                    className="w-10 h-10 rounded-lg object-cover border border-slate-700 flex-shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <div className="font-medium text-white">{b.title}</div>
                  <div className="text-slate-400 text-xs">{b.read_time} min read</div>
                </div>
              </div>
            </td>
            <td className="py-3 px-4 hidden md:table-cell text-slate-400 text-xs">{b.category}</td>
            <td className="py-3 px-4 hidden md:table-cell">
              <StatusPill
                active={Boolean(b.is_published)}
                activeLabel="Published"
                inactiveLabel="Draft"
                onClick={() => togglePublish(b)}
              />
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
        existingItems={blogs}
        onSuccess={loadData}
      />
    </>
  )
}
