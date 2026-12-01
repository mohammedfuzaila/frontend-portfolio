import { useState, useEffect } from 'react'
import {
  fetchSettings, updateSiteSettings,
  fetchHero, updateHero,
  fetchAbout, updateAbout,
  fetchSeo, updateSeo,
  fetchServices, updateService, deleteService,
  changePassword
} from '../../../api'
import ServiceFormModal from './ServiceFormModal'
import { ToggleLeft, ToggleRight, PlusCircle, Edit3, Trash2, ArrowUp, ArrowDown, ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'

const DEFAULT_IMPACT_METRICS = [
  { value: '3', label: 'Tech Internships' },
  { value: '2', label: 'Live SaaS & Play Store Apps' },
  { value: '35%', label: 'Faster Load Times' },
  { value: '4-Intern', label: 'Scrum Team Lead' },
]

const DEFAULT_DIFFERENTIATORS = [
  { icon: 'code', title: 'Python & React Full Stack', desc: 'End-to-end APIs & UIs with Django, DRF, FastAPI, SQLAlchemy & React Hooks' },
  { icon: 'cpu', title: 'AI QA & Playwright MCP', desc: 'Browser automation driven by AI agents over MCP, GitHub MCP & Python scripts' },
  { icon: 'users', title: 'Scrum Lead & Hybrid Mobile', desc: 'Led 4-intern 2-week Scrum sprints shipping Capacitor Android & SaaS releases' },
]

const DEFAULT_STATS = [
  { value: '3', suffix: '', label: 'Internships' },
  { value: '2', suffix: '', label: 'Live SaaS Apps' },
  { value: '35', suffix: '%', label: 'Faster Load' },
  { value: '8.6', suffix: '/10', label: 'B.Sc GPA' },
]

export default function SettingsPanel() {
  const [activeTab, setActiveTab] = useState('toggles')

  // 1. Site Toggles & Contact Info state
  const [siteSettings, setSiteSettings] = useState({
    show_hero: true, show_about: true, show_skills: true, show_projects: true,
    show_experience: true, show_education: true, show_services: true, show_certificates: true,
    show_testimonials: true, show_blog: true, show_contact: true, maintenance_mode: false,
    contact_email: 'anaikarmohammedfuzail57@gmail.com',
    contact_phone: '+91 8870539407',
    contact_location: 'Bengaluru, India',
    availability_text: 'Open for Software Engineer & Python Full Stack roles',
    footer_bio: 'Software Engineer & Python Full Stack Developer building scalable web, mobile, and AI-automated systems.',
  })

  // 2. Hero Section state
  const [heroForm, setHeroForm] = useState({
    name: '', tagline: '', subtitle: '',
    badge_text: 'Software Engineer · Open to Full-Time Roles',
    location: 'Bengaluru, India',
    impact_metrics: DEFAULT_IMPACT_METRICS,
    cta_primary_text: 'Explore Projects', cta_secondary_text: 'Download Resume',
    show_open_to_work: true, is_active: true,
  })
  const [heroImage, setHeroImage] = useState(null)
  const [resumeFile, setResumeFile] = useState(null)
  const [videoFile, setVideoFile] = useState(null)
  const [currentHeroImg, setCurrentHeroImg] = useState('')
  const [currentResumeUrl, setCurrentResumeUrl] = useState('')
  const [currentVideoUrl, setCurrentVideoUrl] = useState('')

  // 3. About Section state
  const [aboutForm, setAboutForm] = useState({
    bio_1: '', bio_2: '', bio_3: '',
    headline_role: 'Software Engineer | Python Full Stack Developer',
    location: 'Bengaluru, India',
    highlight_tags: 'Python, Django / DRF, FastAPI, React.js, Playwright MCP, Capacitor',
    skills_tagline: 'Python · Django · FastAPI · React.js · Playwright MCP · Capacitor',
    differentiators: DEFAULT_DIFFERENTIATORS,
    stats: DEFAULT_STATS,
    achievements: '',
    languages: 'English, Tamil, Urdu, Hindi',
    projects_count: 3, clients_count: 2, years_experience: 2, satisfaction_rate: 35,
    show_open_to_work: true,
    is_active: true,
  })
  const [aboutImage, setAboutImage] = useState(null)
  const [currentAboutImg, setCurrentAboutImg] = useState('')

  // 4. Services state
  const [services, setServices] = useState([])
  const [selectedService, setSelectedService] = useState(null)
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false)

  // 5. SEO Settings state
  const [seoForm, setSeoForm] = useState({
    meta_title: '', meta_description: '', keywords: '',
  })
  const [seoImage, setSeoImage] = useState(null)
  const [currentSeoImg, setCurrentSeoImg] = useState('')

  // 6. Password change state
  const [pwForm, setPwForm] = useState({ current_password: '', new_password: '', confirm_password: '' })

  const [loading, setLoading] = useState(false)

  const loadServices = () => {
    fetchServices().then(({ data }) => setServices(data?.results || data || [])).catch(() => {})
  }

  useEffect(() => {
    if (activeTab === 'toggles') {
      fetchSettings().then(({ data }) => { if (data && Object.keys(data).length > 0) setSiteSettings(data) }).catch(() => {})
    } else if (activeTab === 'hero') {
      fetchHero().then(({ data }) => {
        if (data) {
          setHeroForm({
            name: data.name || '',
            tagline: data.tagline || '',
            subtitle: data.subtitle || '',
            badge_text: data.badge_text || 'Software Engineer · Open to Full-Time Roles',
            location: data.location || 'Bengaluru, India',
            impact_metrics: Array.isArray(data.impact_metrics) && data.impact_metrics.length > 0
              ? data.impact_metrics
              : DEFAULT_IMPACT_METRICS,
            cta_primary_text: data.cta_primary_text || 'Explore Projects',
            cta_secondary_text: data.cta_secondary_text || 'Download Resume',
            show_open_to_work: data.show_open_to_work !== false,
            is_active: data.is_active !== false,
          })
          setCurrentHeroImg(data.profile_image_url || '')
          setCurrentResumeUrl(data.resume_file_url || '')
          setCurrentVideoUrl(data.video_file_url || '')
        }
      }).catch(() => {})
    } else if (activeTab === 'about') {
      fetchAbout().then(({ data }) => {
        if (data) {
          setAboutForm({
            bio_1: data.bio_1 || '',
            bio_2: data.bio_2 || '',
            bio_3: data.bio_3 || '',
            headline_role: data.headline_role || 'Software Engineer | Python Full Stack Developer',
            location: data.location || 'Bengaluru, India',
            highlight_tags: Array.isArray(data.highlight_tags) && data.highlight_tags.length > 0
              ? data.highlight_tags.join(', ')
              : 'Python, Django / DRF, FastAPI, React.js, Playwright MCP, Capacitor',
            skills_tagline: data.skills_tagline || 'Python · Django · FastAPI · React.js · Playwright MCP · Capacitor',
            differentiators: Array.isArray(data.differentiators) && data.differentiators.length > 0
              ? data.differentiators
              : DEFAULT_DIFFERENTIATORS,
            stats: Array.isArray(data.stats) && data.stats.length > 0
              ? data.stats
              : DEFAULT_STATS,
            achievements: Array.isArray(data.achievements) ? data.achievements.join('\n') : '',
            languages: Array.isArray(data.languages) && data.languages.length > 0
              ? data.languages.join(', ')
              : 'English, Tamil, Urdu, Hindi',
            projects_count: data.projects_count ?? 3,
            clients_count: data.clients_count ?? 2,
            years_experience: data.years_experience ?? 2,
            satisfaction_rate: data.satisfaction_rate ?? 35,
            show_open_to_work: data.show_open_to_work !== false,
            is_active: data.is_active !== false,
          })
          setCurrentAboutImg(data.profile_image_url || '')
        }
      }).catch(() => {})
    } else if (activeTab === 'services') {
      loadServices()
    } else if (activeTab === 'seo') {
      fetchSeo().then(({ data }) => {
        if (data) {
          setSeoForm({
            meta_title: data.meta_title || '',
            meta_description: data.meta_description || '',
            keywords: data.keywords || '',
          })
          setCurrentSeoImg(data.og_image_url || '')
        }
      }).catch(() => {})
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
      })
      toast.success('Contact & footer info updated')
    } catch {
      toast.error('Failed to update contact info')
    } finally {
      setLoading(false)
    }
  }

  const handleHeroSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    const data = new FormData()
    Object.entries(heroForm).forEach(([k, v]) => {
      if (k === 'impact_metrics') {
        data.append(k, JSON.stringify(v))
      } else {
        data.append(k, typeof v === 'boolean' ? String(v) : v)
      }
    })
    if (heroImage) data.append('profile_image', heroImage)
    if (resumeFile) data.append('resume_file', resumeFile)
    if (videoFile) data.append('video_file', videoFile)

    try {
      const res = await updateHero(data)
      toast.success('Hero section updated')
      if (res.data?.profile_image_url) setCurrentHeroImg(res.data.profile_image_url)
      if (res.data?.resume_file_url) setCurrentResumeUrl(res.data.resume_file_url)
      if (res.data?.video_file_url) setCurrentVideoUrl(res.data.video_file_url)
      setHeroImage(null)
      setResumeFile(null)
      setVideoFile(null)
    } catch {
      toast.error('Failed to save Hero details')
    } finally {
      setLoading(false)
    }
  }

  const handleAboutSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    const data = new FormData()
    Object.entries(aboutForm).forEach(([k, v]) => {
      if (k === 'highlight_tags' || k === 'languages') {
        const arr = String(v).split(',').map((t) => t.trim()).filter(Boolean)
        data.append(k, JSON.stringify(arr))
      } else if (k === 'achievements') {
        const arr = String(v).split('\n').map((t) => t.trim()).filter(Boolean)
        data.append(k, JSON.stringify(arr))
      } else if (k === 'differentiators' || k === 'stats') {
        data.append(k, JSON.stringify(v))
      } else {
        data.append(k, typeof v === 'boolean' ? String(v) : v)
      }
    })
    if (aboutImage) data.append('profile_image', aboutImage)

    try {
      const res = await updateAbout(data)
      toast.success('About section updated')
      if (res.data?.profile_image_url) setCurrentAboutImg(res.data.profile_image_url)
    } catch {
      toast.error('Failed to save About details')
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

    try {
      const res = await updateSeo(data)
      toast.success('SEO settings updated')
      if (res.data?.og_image_url) setCurrentSeoImg(res.data.og_image_url)
    } catch {
      toast.error('Failed to save SEO settings')
    } finally {
      setLoading(false)
    }
  }

  const handleServiceDelete = async (id) => {
    if (!confirm('Delete this service?')) return
    try {
      await deleteService(id)
      toast.success('Service deleted')
      loadServices()
    } catch {
      toast.error('Failed to delete service')
    }
  }

  const moveService = async (idx, dir) => {
    const target = idx + dir
    if (target < 0 || target >= services.length) return
    const next = [...services]
    const tmp = next[idx]
    next[idx] = next[target]
    next[target] = tmp
    const reordered = next.map((item, i) => ({ ...item, order: i + 1 }))
    setServices(reordered)
    try {
      await Promise.all([
        updateService(reordered[idx].id, { order: reordered[idx].order }),
        updateService(reordered[target].id, { order: reordered[target].order }),
      ])
      toast.success('Order updated')
    } catch {
      setServices(services)
      toast.error('Failed to reorder')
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

  const updateHeroMetric = (index, field, val) => {
    setHeroForm((prev) => {
      const next = [...prev.impact_metrics]
      next[index] = { ...next[index], [field]: val }
      return { ...prev, impact_metrics: next }
    })
  }

  const updateDifferentiator = (index, field, val) => {
    setAboutForm((prev) => {
      const next = [...prev.differentiators]
      next[index] = { ...next[index], [field]: val }
      return { ...prev, differentiators: next }
    })
  }

  const updateStat = (index, field, val) => {
    setAboutForm((prev) => {
      const next = [...prev.stats]
      next[index] = { ...next[index], [field]: val }
      return { ...prev, stats: next }
    })
  }

  return (
    <div className="space-y-6">
      {/* Sub-tabs header */}
      <div
        className="flex border-b border-slate-800 overflow-x-auto gap-2"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {[
          { key: 'toggles', label: 'Site Toggles & Contact' },
          { key: 'hero', label: 'Hero & Metrics' },
          { key: 'about', label: 'About & Highlights' },
          { key: 'services', label: 'Capabilities / Services' },
          { key: 'seo', label: 'SEO Settings' },
          { key: 'security', label: 'Security' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`py-3 px-4 text-sm font-semibold whitespace-nowrap border-b-2 transition-all ${
              activeTab === tab.key
                ? 'border-primary-500 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ─── Site Toggles & Contact ─── */}
      {activeTab === 'toggles' && (
        <div className="space-y-6">
          <div className="admin-card space-y-4">
            <h3 className="text-white font-bold text-lg mb-4">Display Toggles</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(siteSettings).map(([key, val]) => {
                if (typeof val !== 'boolean') return null
                const label = key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
                return (
                  <div key={key} className="flex items-center justify-between p-4 bg-slate-900/50 border border-slate-800 rounded-xl">
                    <span className="text-slate-300 text-sm font-medium">{label}</span>
                    <button
                      onClick={() => toggleSetting(key)}
                      className={`flex items-center gap-1.5 text-sm transition-colors ${val ? 'text-green-400' : 'text-slate-500'}`}
                    >
                      {val ? <ToggleRight className="w-6 h-6 flex-shrink-0" /> : <ToggleLeft className="w-6 h-6 flex-shrink-0" />}
                      <span className="text-xs font-semibold">{val ? 'ON' : 'OFF'}</span>
                    </button>
                  </div>
                )
              })}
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

      {/* ─── Hero Section Form ─── */}
      {activeTab === 'hero' && (
        <form onSubmit={handleHeroSubmit} className="admin-card space-y-4">
          <h3 className="text-white font-bold text-lg mb-4">Edit Hero Section</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Full Name</label>
              <input
                type="text"
                className="input-field text-sm"
                value={heroForm.name}
                onChange={(e) => setHeroForm({ ...heroForm, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Rotating Roles (separate with &amp;)</label>
              <input
                type="text"
                className="input-field text-sm"
                value={heroForm.tagline}
                onChange={(e) => setHeroForm({ ...heroForm, tagline: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Status Badge Text</label>
              <input
                type="text"
                className="input-field text-sm"
                value={heroForm.badge_text}
                onChange={(e) => setHeroForm({ ...heroForm, badge_text: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Location Pill</label>
              <input
                type="text"
                className="input-field text-sm"
                value={heroForm.location}
                onChange={(e) => setHeroForm({ ...heroForm, location: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Hero Subtitle</label>
            <textarea
              className="input-field text-sm h-24 resize-none"
              value={heroForm.subtitle}
              onChange={(e) => setHeroForm({ ...heroForm, subtitle: e.target.value })}
              required
            />
          </div>

          {/* Hero Impact Metrics */}
          <div className="space-y-3 pt-2">
            <label className="block text-sm font-semibold text-slate-300">Hero Impact Metrics Bar (4 Cards)</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {heroForm.impact_metrics.map((metric, idx) => (
                <div key={idx} className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-900/50 border border-slate-800">
                  <input
                    type="text"
                    className="input-field text-sm"
                    placeholder="Value (e.g. 35%)"
                    value={metric.value}
                    onChange={(e) => updateHeroMetric(idx, 'value', e.target.value)}
                  />
                  <input
                    type="text"
                    className="input-field text-sm col-span-2"
                    placeholder="Label"
                    value={metric.label}
                    onChange={(e) => updateHeroMetric(idx, 'label', e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Resume (PDF)</label>
              {currentResumeUrl && (
                <div className="mb-2 text-xs text-slate-400">
                  Current resume uploaded. <a href={currentResumeUrl} target="_blank" rel="noreferrer" className="text-primary-400 underline">View PDF</a>
                </div>
              )}
              <input
                type="file"
                accept=".pdf"
                className="w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-slate-800 file:text-white hover:file:bg-slate-700 cursor-pointer"
                onChange={(e) => setResumeFile(e.target.files[0])}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Profile Image</label>
              {currentHeroImg && (
                <div className="mb-2 text-xs text-slate-400">
                  Current image exists. <a href={currentHeroImg} target="_blank" rel="noreferrer" className="text-primary-400 underline">View image</a>
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                className="w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-slate-800 file:text-white hover:file:bg-slate-700 cursor-pointer"
                onChange={(e) => setHeroImage(e.target.files[0])}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Intro Video (MP4/WEBM)</label>
              {currentVideoUrl && (
                <div className="mb-2 text-xs text-slate-400">
                  Current video uploaded. <a href={currentVideoUrl} target="_blank" rel="noreferrer" className="text-primary-400 underline">View Video</a>
                </div>
              )}
              <input
                type="file"
                accept="video/mp4,video/webm"
                className="w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-slate-800 file:text-white hover:file:bg-slate-700 cursor-pointer"
                onChange={(e) => setVideoFile(e.target.files[0])}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Primary CTA Text</label>
              <input
                type="text"
                className="input-field text-sm"
                value={heroForm.cta_primary_text}
                onChange={(e) => setHeroForm({ ...heroForm, cta_primary_text: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Secondary CTA Text</label>
              <input
                type="text"
                className="input-field text-sm"
                value={heroForm.cta_secondary_text}
                onChange={(e) => setHeroForm({ ...heroForm, cta_secondary_text: e.target.value })}
              />
            </div>
          </div>

          <div className="p-4 rounded-xl border border-green-500/20 bg-green-500/5 flex items-center justify-between gap-4">
            <div>
              <p className="text-white font-semibold text-sm">"Open to Work" Badge</p>
              <p className="text-slate-400 text-xs mt-0.5">Show the glowing green badge on the Hero section</p>
            </div>
            <button
              type="button"
              onClick={async () => {
                const newVal = !heroForm.show_open_to_work
                setHeroForm((f) => ({ ...f, show_open_to_work: newVal }))
                try {
                  const fd = new FormData()
                  fd.append('show_open_to_work', String(newVal))
                  await updateHero(fd)
                  toast.success(newVal ? 'Badge shown on Hero' : 'Badge hidden on Hero')
                } catch {
                  setHeroForm((f) => ({ ...f, show_open_to_work: !newVal }))
                  toast.error('Failed to update badge visibility')
                }
              }}
              className={`flex items-center gap-1.5 text-sm transition-colors flex-shrink-0 ${heroForm.show_open_to_work ? 'text-green-400' : 'text-slate-500'}`}
            >
              {heroForm.show_open_to_work ? <ToggleRight className="w-7 h-7" /> : <ToggleLeft className="w-7 h-7" />}
              <span className="text-xs font-bold">{heroForm.show_open_to_work ? 'SHOW' : 'HIDDEN'}</span>
            </button>
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm text-slate-300 font-medium cursor-pointer">
              <input
                type="checkbox"
                className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-primary-600 focus:ring-primary-500 focus:ring-offset-slate-900"
                checked={heroForm.is_active}
                onChange={(e) => setHeroForm({ ...heroForm, is_active: e.target.checked })}
              />
              Section Active
            </label>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Hero Details'}
            </button>
          </div>
        </form>
      )}

      {/* ─── About Section Form ─── */}
      {activeTab === 'about' && (
        <form onSubmit={handleAboutSubmit} className="admin-card space-y-5">
          <h3 className="text-white font-bold text-lg mb-2">Edit About Section</h3>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Bio Paragraph 1 *</label>
            <textarea
              className="input-field text-sm h-24 resize-none"
              value={aboutForm.bio_1}
              onChange={(e) => setAboutForm({ ...aboutForm, bio_1: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Bio Paragraph 2</label>
            <textarea
              className="input-field text-sm h-24 resize-none"
              value={aboutForm.bio_2}
              onChange={(e) => setAboutForm({ ...aboutForm, bio_2: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Bio Paragraph 3</label>
            <textarea
              className="input-field text-sm h-24 resize-none"
              value={aboutForm.bio_3}
              onChange={(e) => setAboutForm({ ...aboutForm, bio_3: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Headline Role</label>
              <input
                type="text"
                className="input-field text-sm"
                value={aboutForm.headline_role || ''}
                onChange={(e) => setAboutForm({ ...aboutForm, headline_role: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Location</label>
              <input
                type="text"
                className="input-field text-sm"
                value={aboutForm.location || ''}
                onChange={(e) => setAboutForm({ ...aboutForm, location: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Highlight Tech Tags (comma separated)</label>
              <input
                type="text"
                className="input-field text-sm"
                value={aboutForm.highlight_tags || ''}
                onChange={(e) => setAboutForm({ ...aboutForm, highlight_tags: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Skills Core Stack Tagline</label>
              <input
                type="text"
                className="input-field text-sm"
                value={aboutForm.skills_tagline || ''}
                onChange={(e) => setAboutForm({ ...aboutForm, skills_tagline: e.target.value })}
              />
            </div>
          </div>

          {/* 3 Differentiators */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-slate-300">Engineering Differentiator Cards (3 Cards)</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {aboutForm.differentiators.map((d, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 space-y-2">
                  <select
                    className="input-field text-xs bg-slate-900 text-white py-2"
                    value={d.icon || 'code'}
                    onChange={(e) => updateDifferentiator(idx, 'icon', e.target.value)}
                  >
                    <option value="code">Icon: Code</option>
                    <option value="cpu">Icon: CPU / AI</option>
                    <option value="users">Icon: Users / Team</option>
                    <option value="globe">Icon: Globe</option>
                    <option value="lightbulb">Icon: Lightbulb</option>
                    <option value="shield">Icon: Shield</option>
                  </select>
                  <input
                    type="text"
                    className="input-field text-sm"
                    placeholder="Title"
                    value={d.title}
                    onChange={(e) => updateDifferentiator(idx, 'title', e.target.value)}
                  />
                  <textarea
                    className="input-field text-xs h-16 resize-none"
                    placeholder="Description"
                    value={d.desc}
                    onChange={(e) => updateDifferentiator(idx, 'desc', e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 4 Stats */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-slate-300">About Stat Cards (4 Items)</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {aboutForm.stats.map((st, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      className="input-field text-sm"
                      placeholder="Value"
                      value={st.value}
                      onChange={(e) => updateStat(idx, 'value', e.target.value)}
                    />
                    <input
                      type="text"
                      className="input-field text-sm"
                      placeholder="Suffix"
                      value={st.suffix}
                      onChange={(e) => updateStat(idx, 'suffix', e.target.value)}
                    />
                  </div>
                  <input
                    type="text"
                    className="input-field text-xs"
                    placeholder="Label"
                    value={st.label}
                    onChange={(e) => updateStat(idx, 'label', e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Achievements (One per line)</label>
              <textarea
                className="input-field text-sm h-28 resize-none font-mono"
                value={aboutForm.achievements}
                onChange={(e) => setAboutForm({ ...aboutForm, achievements: e.target.value })}
              />
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Languages (comma separated)</label>
                <input
                  type="text"
                  className="input-field text-sm"
                  value={aboutForm.languages}
                  onChange={(e) => setAboutForm({ ...aboutForm, languages: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Profile Image</label>
                {currentAboutImg && (
                  <div className="text-xs text-slate-400 mb-2">
                    Current image: <a href={currentAboutImg} target="_blank" rel="noreferrer" className="text-primary-400 underline">View image</a>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="input-field text-sm"
                  onChange={(e) => setAboutImage(e.target.files[0])}
                />
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-green-500/20 bg-green-500/5 flex items-center justify-between gap-4">
            <div>
              <p className="text-white font-semibold text-sm">"Open to Work" Badge</p>
              <p className="text-slate-400 text-xs mt-0.5">Show the floating green badge on the About section card</p>
            </div>
            <button
              type="button"
              onClick={async () => {
                const newVal = !aboutForm.show_open_to_work
                setAboutForm((f) => ({ ...f, show_open_to_work: newVal }))
                try {
                  const fd = new FormData()
                  fd.append('show_open_to_work', String(newVal))
                  await updateAbout(fd)
                  toast.success(newVal ? 'Badge shown on About' : 'Badge hidden on About')
                } catch {
                  setAboutForm((f) => ({ ...f, show_open_to_work: !newVal }))
                  toast.error('Failed to update badge visibility')
                }
              }}
              className={`flex items-center gap-1.5 text-sm transition-colors flex-shrink-0 ${aboutForm.show_open_to_work ? 'text-green-400' : 'text-slate-500'}`}
            >
              {aboutForm.show_open_to_work ? <ToggleRight className="w-7 h-7" /> : <ToggleLeft className="w-7 h-7" />}
              <span className="text-xs font-bold">{aboutForm.show_open_to_work ? 'SHOW' : 'HIDDEN'}</span>
            </button>
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm text-slate-300 font-medium cursor-pointer">
              <input
                type="checkbox"
                className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-primary-600 focus:ring-primary-500 focus:ring-offset-slate-900"
                checked={aboutForm.is_active}
                onChange={(e) => setAboutForm({ ...aboutForm, is_active: e.target.checked })}
              />
              Section Active
            </label>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save About Details'}
            </button>
          </div>
        </form>
      )}

      {/* ─── Services CRUD ─── */}
      {activeTab === 'services' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h3 className="text-white font-bold text-lg">Manage Engineering Capabilities / Services</h3>
            <button
              onClick={() => { setSelectedService(null); setIsServiceModalOpen(true) }}
              className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-primary-700 transition-colors"
            >
              <PlusCircle className="w-4 h-4" /> Add Capability
            </button>
          </div>
          <div className="admin-card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700 text-slate-400">
                  <th className="text-left py-3 px-4">Title</th>
                  <th className="text-left py-3 px-4 hidden md:table-cell">Icon</th>
                  <th className="text-left py-3 px-4 hidden lg:table-cell">Order</th>
                  <th className="text-right py-3 px-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {services.map((s, idx) => (
                  <tr key={s.id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-medium text-white">{s.title}</div>
                      <div className="text-slate-400 text-xs line-clamp-1">{s.description}</div>
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell text-slate-300 font-mono">{s.icon}</td>
                    <td className="py-3 px-4 hidden lg:table-cell text-slate-400">{s.order}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2 justify-end">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveService(idx, -1)}
                          className="p-1 text-slate-500 hover:text-white disabled:opacity-25"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === services.length - 1}
                          onClick={() => moveService(idx, 1)}
                          className="p-1 text-slate-500 hover:text-white disabled:opacity-25 mr-1"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => { setSelectedService(s); setIsServiceModalOpen(true) }}
                          className="text-slate-400 hover:text-primary-400 transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleServiceDelete(s.id)}
                          className="text-slate-400 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {services.length === 0 && <p className="text-slate-500 text-sm text-center py-8">No capabilities found.</p>}
          </div>

          <ServiceFormModal
            isOpen={isServiceModalOpen}
            onClose={() => setIsServiceModalOpen(false)}
            service={selectedService}
            onSuccess={loadServices}
          />
        </div>
      )}

      {/* ─── SEO Settings Form ─── */}
      {activeTab === 'seo' && (
        <form onSubmit={handleSeoSubmit} className="admin-card space-y-4">
          <h3 className="text-white font-bold text-lg mb-4">Edit SEO Metadata</h3>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Meta Title</label>
            <input
              type="text"
              className="input-field text-sm"
              value={seoForm.meta_title}
              onChange={(e) => setSeoForm({ ...seoForm, meta_title: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Meta Description</label>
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
            <label className="block text-sm font-medium text-slate-400 mb-1 font-semibold">OG (Open Graph) Share Image</label>
            {currentSeoImg && (
              <div className="mb-2 text-xs text-slate-400">
                Current OG Image: <a href={currentSeoImg} target="_blank" rel="noreferrer" className="text-primary-400 underline">View current</a>
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              className="w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-slate-800 file:text-white hover:file:bg-slate-700 cursor-pointer"
              onChange={(e) => setSeoImage(e.target.files[0])}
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

      {/* ─── Security / Password Form ─── */}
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
