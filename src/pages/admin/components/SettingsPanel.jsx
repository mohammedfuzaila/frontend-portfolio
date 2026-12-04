import { useState, useEffect } from 'react'
import { ToggleLeft, ToggleRight, ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import {
  fetchSettings,
  updateSiteSettings,
  fetchSeo,
  updateSeo,
  changePassword,
} from '../../../api'
import { SECTION_COPY_DEFAULTS } from '../../../utils/catalogConfig'

const EDITABLE_SECTION_META = [
  { key: 'about', label: 'About Section' },
  { key: 'skills', label: 'Skills Section' },
  { key: 'projects', label: 'Projects Section' },
  { key: 'experience', label: 'Experience Section' },
  { key: 'education', label: 'Education Section' },
  { key: 'services', label: 'Services Section' },
  { key: 'certificates', label: 'Certificates Section' },
  { key: 'testimonials', label: 'Testimonials Section' },
  { key: 'blog', label: 'Blog Section' },
  { key: 'contact', label: 'Contact Section' },
]

export default function SettingsPanel() {
  const [activeTab, setActiveTab] = useState('toggles')

  const [siteSettings, setSiteSettings] = useState({
    show_hero: true,
    show_about: true,
    show_skills: true,
    show_projects: true,
    show_experience: true,
    show_education: true,
    show_services: true,
    show_certificates: true,
    show_testimonials: true,
    show_blog: true,
    show_contact: true,
    maintenance_mode: false,
    contact_email: 'anaikarmohammedfuzail57@gmail.com',
    contact_phone: '+91 8870539407',
    contact_location: 'Bengaluru, India',
    availability_text: 'Open for Software Engineer & Python Full Stack roles',
    footer_bio: 'Software Engineer & Python Full Stack Developer building scalable web, mobile, and AI-automated systems.',
    footer_tech_stack: 'React · FastAPI · Tailwind CSS',
    section_content: {},
  })

  const [seoForm, setSeoForm] = useState({
    meta_title: '',
    meta_description: '',
    keywords: '',
  })
  const [seoImage, setSeoImage] = useState(null)
  const [currentSeoImg, setCurrentSeoImg] = useState('')
  const [clearSeoImg, setClearSeoImg] = useState(false)

  const [pwForm, setPwForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (activeTab === 'toggles' || activeTab === 'branding') {
      fetchSettings()
        .then(({ data }) => {
          if (data && Object.keys(data).length > 0) {
            setSiteSettings({ ...data, section_content: data.section_content || {} })
          }
        })
        .catch(() => {})
    } else if (activeTab === 'seo') {
      fetchSeo()
        .then(({ data }) => {
          if (!data) return
          setSeoForm({
            meta_title: data.meta_title || '',
            meta_description: data.meta_description || '',
            keywords: data.keywords || '',
          })
          setCurrentSeoImg(data.og_image_url || '')
        })
        .catch(() => {})
    }
  }, [activeTab])

  const toggleSetting = async (key) => {
    const newVal = !siteSettings[key]
    const updated = { ...siteSettings, [key]: newVal }
    setSiteSettings(updated)
    try {
      await updateSiteSettings({ [key]: newVal })
      toast.success('Setting updated')
    } catch {
      toast.error('Failed to update setting')
      setSiteSettings(siteSettings)
    }
  }

  const handleContactSettingsSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await updateSiteSettings({
        contact_email: siteSettings.contact_email,
        contact_phone: siteSettings.contact_phone,
        contact_location: siteSettings.contact_location,
        availability_text: siteSettings.availability_text,
        footer_bio: siteSettings.footer_bio,
        footer_tech_stack: siteSettings.footer_tech_stack,
      })
      toast.success('Contact & footer info updated')
    } catch {
      toast.error('Failed to update contact info')
    } finally {
      setLoading(false)
    }
  }

  const sectionContent = siteSettings.section_content || {}

  const updateSectionCopyField = (fieldKey, value) => {
    setSiteSettings((prev) => ({
      ...prev,
      section_content: { ...(prev.section_content || {}), [fieldKey]: value },
    }))
  }

  const handleBrandingSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await updateSiteSettings({
        section_content: siteSettings.section_content || {},
      })
      if (data) setSiteSettings((prev) => ({ ...prev, section_content: data.section_content || {} }))
      toast.success('Site copy & branding saved')
    } catch {
      toast.error('Failed to save site copy')
    } finally {
      setLoading(false)
    }
  }

  const handleSeoSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    const data = new FormData()
    Object.entries(seoForm).forEach(([k, v]) => data.append(k, v))
    if (seoImage) data.append('og_image', seoImage)
    else if (clearSeoImg) data.append('og_image', '')

    try {
      const res = await updateSeo(data)
      toast.success('SEO settings updated')
      setCurrentSeoImg(res.data?.og_image_url || '')
      setSeoImage(null)
      setClearSeoImg(false)
    } catch {
      toast.error('Failed to save SEO settings')
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    if (pwForm.new_password !== pwForm.confirm_password) {
      toast.error('New passwords do not match')
      return
    }
    setLoading(true)
    try {
      await changePassword({
        current_password: pwForm.current_password,
        new_password: pwForm.new_password,
      })
      toast.success('Admin password updated successfully')
      setPwForm({ current_password: '', new_password: '', confirm_password: '' })
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to update password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap border-b border-slate-800 gap-2">
        {[
          { key: 'toggles', label: 'Site Toggles & Contact' },
          { key: 'branding', label: 'Section Copy & Branding' },
          { key: 'seo', label: 'SEO & Social Card' },
          { key: 'security', label: 'Security' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`py-2.5 px-4 text-sm font-semibold whitespace-nowrap border-b-2 transition-all ${
              activeTab === tab.key
                ? 'border-primary-500 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'toggles' && (
        <div className="space-y-6">
          <div className="admin-card space-y-4">
            <h3 className="text-white font-bold text-lg mb-4">Display Toggles</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(siteSettings).map(([key, val]) => {
                if (typeof val !== 'boolean' || key === 'maintenance_mode') return null
                const label = key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
                return (
                  <div
                    key={key}
                    className="flex items-center justify-between p-4 bg-slate-900/50 border border-slate-800 rounded-xl"
                  >
                    <span className="text-slate-300 text-sm font-medium">{label}</span>
                    <button
                      type="button"
                      onClick={() => toggleSetting(key)}
                      className={`flex items-center gap-1.5 text-sm transition-colors ${
                        val ? 'text-green-400' : 'text-slate-500'
                      }`}
                    >
                      {val ? <ToggleRight className="w-6 h-6 flex-shrink-0" /> : <ToggleLeft className="w-6 h-6 flex-shrink-0" />}
                      <span className="text-xs font-semibold">{val ? 'ON' : 'OFF'}</span>
                    </button>
                  </div>
                )
              })}
            </div>

            <div
              className={`mt-4 p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                siteSettings.maintenance_mode
                  ? 'border-amber-500/40 bg-amber-500/10'
                  : 'border-slate-800 bg-slate-900/50'
              }`}
            >
              <div>
                <p className="text-white font-semibold text-sm">Maintenance Mode (Hides Public Site)</p>
                <p className="text-slate-400 text-xs mt-0.5">
                  When ON, public visitors see &ldquo;Under Maintenance&rdquo; while signed-in admins still preview the site.
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleSetting('maintenance_mode')}
                className={`flex items-center gap-1.5 text-sm font-semibold transition-colors flex-shrink-0 ${
                  siteSettings.maintenance_mode ? 'text-amber-400' : 'text-slate-500'
                }`}
              >
                {siteSettings.maintenance_mode ? (
                  <ToggleRight className="w-6 h-6 flex-shrink-0" />
                ) : (
                  <ToggleLeft className="w-6 h-6 flex-shrink-0" />
                )}
                <span className="text-xs font-bold">{siteSettings.maintenance_mode ? 'ON' : 'OFF'}</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleContactSettingsSubmit} className="admin-card space-y-4">
            <h3 className="text-white font-bold text-lg mb-2">Contact &amp; Footer Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Contact Email</label>
                <input
                  type="email"
                  className="input-field text-sm"
                  value={siteSettings.contact_email || ''}
                  onChange={(e) => setSiteSettings({ ...siteSettings, contact_email: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Contact Phone</label>
                <input
                  type="text"
                  className="input-field text-sm"
                  value={siteSettings.contact_phone || ''}
                  onChange={(e) => setSiteSettings({ ...siteSettings, contact_phone: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Location</label>
                <input
                  type="text"
                  className="input-field text-sm"
                  value={siteSettings.contact_location || ''}
                  onChange={(e) => setSiteSettings({ ...siteSettings, contact_location: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Availability Subtitle</label>
                <input
                  type="text"
                  className="input-field text-sm"
                  value={siteSettings.availability_text || ''}
                  onChange={(e) => setSiteSettings({ ...siteSettings, availability_text: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Footer Bio</label>
              <textarea
                className="input-field text-sm h-20 resize-none"
                value={siteSettings.footer_bio || ''}
                onChange={(e) => setSiteSettings({ ...siteSettings, footer_bio: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Footer Tech Stack Label</label>
              <input
                type="text"
                className="input-field text-sm"
                placeholder="React · FastAPI · Tailwind CSS"
                value={siteSettings.footer_tech_stack || ''}
                onChange={(e) => setSiteSettings({ ...siteSettings, footer_tech_stack: e.target.value })}
              />
            </div>
            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Save Contact & Footer Details'}
              </button>
            </div>
          </form>
        </div>
      )}

      {activeTab === 'branding' && (
        <form onSubmit={handleBrandingSubmit} className="space-y-6">
          <div className="admin-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-white font-bold text-lg">Brand Name &amp; Category Order</h3>
                <p className="text-slate-400 text-xs mt-0.5">
                  Customize the header/footer logo text and optional category tab order (leave blank for default).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSiteSettings((prev) => ({ ...prev, section_content: {} }))}
                className="text-xs font-semibold text-slate-300 hover:text-white px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700"
              >
                Reset to Defaults
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Brand Primary Text</label>
                <input
                  type="text"
                  className="input-field text-sm"
                  placeholder={SECTION_COPY_DEFAULTS.brand_name}
                  value={sectionContent.brand_name ?? ''}
                  onChange={(e) => updateSectionCopyField('brand_name', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Brand Tag / Suffix</label>
                <input
                  type="text"
                  className="input-field text-sm font-mono"
                  placeholder={SECTION_COPY_DEFAULTS.brand_suffix}
                  value={sectionContent.brand_suffix ?? ''}
                  onChange={(e) => updateSectionCopyField('brand_suffix', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Footer Author Name</label>
                <input
                  type="text"
                  className="input-field text-sm"
                  placeholder={SECTION_COPY_DEFAULTS.brand_owner}
                  value={sectionContent.brand_owner ?? ''}
                  onChange={(e) => updateSectionCopyField('brand_owner', e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Skills Category Order (comma separated keys)
                </label>
                <input
                  type="text"
                  className="input-field text-sm font-mono"
                  placeholder="languages, backend, frontend, ai_qa, mobile, database"
                  value={sectionContent.skills_category_order ?? ''}
                  onChange={(e) => updateSectionCopyField('skills_category_order', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Projects Category Order (comma separated keys)
                </label>
                <input
                  type="text"
                  className="input-field text-sm font-mono"
                  placeholder="saas, fullstack, web, mobile, backend, ui"
                  value={sectionContent.projects_category_order ?? ''}
                  onChange={(e) => updateSectionCopyField('projects_category_order', e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="admin-card space-y-5">
            <h3 className="text-white font-bold text-lg">Editable Section Headings &amp; Subtitles</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {EDITABLE_SECTION_META.map(({ key, label }) => (
                <div key={key} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-primary-400">{label}</div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Eyebrow Label</label>
                    <input
                      type="text"
                      className="input-field text-xs py-2"
                      placeholder={SECTION_COPY_DEFAULTS[`${key}_eyebrow`]}
                      value={sectionContent[`${key}_eyebrow`] ?? ''}
                      onChange={(e) => updateSectionCopyField(`${key}_eyebrow`, e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Heading Title</label>
                    <input
                      type="text"
                      className="input-field text-xs py-2"
                      placeholder={SECTION_COPY_DEFAULTS[`${key}_title`]}
                      value={sectionContent[`${key}_title`] ?? ''}
                      onChange={(e) => updateSectionCopyField(`${key}_title`, e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Subtitle</label>
                    <input
                      type="text"
                      className="input-field text-xs py-2"
                      placeholder={SECTION_COPY_DEFAULTS[`${key}_subtitle`]}
                      value={sectionContent[`${key}_subtitle`] ?? ''}
                      onChange={(e) => updateSectionCopyField(`${key}_subtitle`, e.target.value)}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Save Section Copy & Branding'}
              </button>
            </div>
          </div>
        </form>
      )}

      {activeTab === 'seo' && (
        <form onSubmit={handleSeoSubmit} className="admin-card space-y-4">
          <h3 className="text-white font-bold text-lg mb-4">Edit SEO Metadata</h3>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Meta Title *</label>
            <input
              type="text"
              className="input-field text-sm"
              value={seoForm.meta_title}
              onChange={(e) => setSeoForm({ ...seoForm, meta_title: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Meta Description *</label>
            <textarea
              className="input-field text-sm h-24 resize-none"
              value={seoForm.meta_description}
              onChange={(e) => setSeoForm({ ...seoForm, meta_description: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">SEO Keywords (comma separated)</label>
            <input
              type="text"
              className="input-field text-sm"
              placeholder="portfolio, fullstack, python, react"
              value={seoForm.keywords}
              onChange={(e) => setSeoForm({ ...seoForm, keywords: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1 font-semibold">
              OG (Open Graph) Share Image
            </label>
            {currentSeoImg && !clearSeoImg && (
              <div className="mb-2 flex items-center justify-between gap-2 text-xs text-slate-400">
                <a href={currentSeoImg} target="_blank" rel="noreferrer" className="text-primary-400 underline">
                  View current
                </a>
                <button
                  type="button"
                  onClick={() => setClearSeoImg(true)}
                  className="text-rose-400 hover:text-rose-300 font-medium"
                >
                  Remove
                </button>
              </div>
            )}
            {clearSeoImg && (
              <div className="mb-2 flex items-center justify-between gap-2 text-xs text-amber-300">
                <span>Will revert to default og-image.png on Save</span>
                <button
                  type="button"
                  onClick={() => setClearSeoImg(false)}
                  className="text-slate-300 hover:text-white underline"
                >
                  Undo
                </button>
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              className="w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-slate-800 file:text-white hover:file:bg-slate-700 cursor-pointer"
              onChange={(e) => {
                setSeoImage(e.target.files[0] || null)
                if (e.target.files[0]) setClearSeoImg(false)
              }}
            />
          </div>
          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save SEO settings'}
            </button>
          </div>
        </form>
      )}

      {activeTab === 'security' && (
        <form onSubmit={handlePasswordSubmit} className="admin-card space-y-4 max-w-xl">
          <div className="flex items-center gap-2.5 mb-2">
            <ShieldCheck className="w-5 h-5 text-primary-400" />
            <h3 className="text-white font-bold text-lg">Change Admin Password</h3>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Current Password *</label>
            <input
              type="password"
              className="input-field text-sm"
              value={pwForm.current_password}
              onChange={(e) => setPwForm({ ...pwForm, current_password: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">New Password *</label>
            <input
              type="password"
              className="input-field text-sm"
              minLength={8}
              value={pwForm.new_password}
              onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Confirm New Password *</label>
            <input
              type="password"
              className="input-field text-sm"
              minLength={8}
              value={pwForm.confirm_password}
              onChange={(e) => setPwForm({ ...pwForm, confirm_password: e.target.value })}
              required
            />
          </div>
          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-50"
            >
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
