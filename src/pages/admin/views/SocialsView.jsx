import { Edit3, Globe, Trash2 } from 'lucide-react'
import { fetchSocialLinks, updateSocialLink, deleteSocialLink } from '../../../api'
import SocialFormModal from '../components/SocialFormModal'
import { CrudTableShell, ReorderButtons } from './AdminTableShell'
import { swapItemOrder, useAdminCollection } from './useAdminCollection'

export default function SocialsView() {
  const {
    items: socials,
    setItems: setSocials,
    selected,
    isModalOpen,
    search,
    setSearch,
    loadData,
    openCreate,
    openEdit,
    closeModal,
    handleDelete,
  } = useAdminCollection(fetchSocialLinks, deleteSocialLink, {
    deleteConfirm: 'Delete this social link?',
    deleteSuccess: 'Social link deleted',
    deleteError: 'Failed to delete social link',
  })

  const filtered = socials.filter((s) => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      String(s.platform || '').toLowerCase().includes(q) ||
      String(s.url || '').toLowerCase().includes(q)
    )
  })

  return (
    <>
      <CrudTableShell
        title="Social Links"
        count={socials.length}
        addLabel="Add Social Link"
        onAdd={openCreate}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search platform or URL..."
        headers={[
          { label: 'Platform', className: 'text-left py-3 px-4' },
          { label: 'URL / Handle', className: 'text-left py-3 px-4 hidden md:table-cell' },
          { label: 'Order', className: 'text-left py-3 px-4 hidden lg:table-cell' },
          { label: 'Actions', className: 'text-right py-3 px-4' },
        ]}
        isEmpty={filtered.length === 0}
        emptyMessage={search ? 'No links match your search.' : 'No social links configured yet.'}
      >
        {filtered.map((s) => {
          const origIdx = socials.findIndex((item) => item.id === s.id)
          const isPhone = s.platform?.toLowerCase().includes('phone')
          const displayUrl =
            isPhone && s.url?.startsWith('https://phone.local/')
              ? decodeURIComponent(s.url.replace('https://phone.local/', ''))
              : s.url

          return (
            <tr key={s.id || s.platform} className="hover:bg-slate-700/30 transition-colors">
              <td className="py-3 px-4 font-medium text-white">
                <div className="flex items-center gap-2 flex-wrap">
                  <span>{s.platform}</span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      s.is_active !== false
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}
                  >
                    {s.is_active !== false ? 'Active' : 'Hidden'}
                  </span>
                </div>
                <div className="text-slate-400 text-xs font-mono truncate max-w-[200px] md:hidden mt-0.5">
                  {displayUrl}
                </div>
              </td>
              <td className="py-3 px-4 hidden md:table-cell text-slate-400 font-mono truncate max-w-xs">
                {displayUrl}
              </td>
              <td className="py-3 px-4 hidden lg:table-cell text-slate-400">{s.order}</td>
              <td className="py-3 px-4">
                <div className="flex items-center gap-2 justify-end">
                  <ReorderButtons
                    index={origIdx}
                    total={socials.length}
                    onUp={() => swapItemOrder(socials, setSocials, origIdx, -1, updateSocialLink)}
                    onDown={() => swapItemOrder(socials, setSocials, origIdx, 1, updateSocialLink)}
                  />
                  {s.url && !isPhone && (
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${s.platform}`}
                      className="text-slate-400 hover:text-accent-400 transition-colors"
                    >
                      <Globe className="w-4 h-4" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => openEdit(s)}
                    aria-label={`Edit ${s.platform}`}
                    className="text-slate-400 hover:text-primary-400 transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(s.id)}
                    aria-label={`Delete ${s.platform}`}
                    className="text-slate-400 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          )
        })}
      </CrudTableShell>

      <SocialFormModal
        isOpen={isModalOpen}
        onClose={closeModal}
        social={selected}
        onSuccess={loadData}
      />
    </>
  )
}
