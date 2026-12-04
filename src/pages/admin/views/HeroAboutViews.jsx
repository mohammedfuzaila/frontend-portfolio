import { useEffect, useState } from 'react'
import { PlusCircle, Trash2, ToggleLeft, ToggleRight } from 'lucide-react'
import toast from 'react-hot-toast'
import { fetchHero, updateHero, fetchAbout, updateAbout } from '../../../api'
import { ENGINEERING_ICON_OPTIONS } from '../../../utils/catalogConfig'
import { EngineeringIcon } from '../../../components/ui/CatalogIcon'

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

function MediaUploadField({ label, accept, currentUrl, cleared, onClearToggle, onFileSelect }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-400 mb-1">{label}</label>
      {currentUrl && !cleared && (
        <div className="mb-2 flex items-center justify-between gap-2 text-xs text-slate-400">
          <a href={currentUrl} target="_blank" rel="noreferrer" className="text-primary-400 underline truncate">
            View current
          </a>
          <button
            type="button"
            onClick={() => onClearToggle(true)}
            className="text-rose-400 hover:text-rose-300 font-medium flex-shrink-0"
          >
            Remove
          </button>
        </div>
      )}
      {cleared && (
        <div className="mb-2 flex items-center justify-between gap-2 text-xs text-amber-300">
          <span>Will remove on Save</span>
          <button
            type="button"
            onClick={() => onClearToggle(false)}
            className="text-slate-300 hover:text-white underline"
          >
            Undo
          </button>
        </div>
      )}
      <input
        type="file"
        accept={accept}
        className="w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-slate-800 file:text-white hover:file:bg-slate-700 cursor-pointer"
        onChange={(e) => {
          onFileSelect(e.target.files[0] || null)
          if (e.target.files[0]) onClearToggle(false)
        }}
      />
    </div>
  )
}

function useUnsavedGuard(dirty) {
  useEffect(() => {
    if (!dirty) return undefined
    const handleBeforeUnload = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [dirty])
}

export function HeroEditorView() {
  const [heroForm, setHeroForm] = useState({
    name: '',
    tagline: '',
    subtitle: '',
    badge_text: 'Software Engineer · Open to Full-Time Roles',
    location: 'Bengaluru, India',
    impact_metrics: DEFAULT_IMPACT_METRICS,
    cta_primary_text: 'Explore Projects',
    cta_secondary_text: 'Download Resume',
    external_resume_url: '',
    external_video_url: '',
    external_image_url: '',
    show_open_to_work: true,
    is_active: true,
  })
  const [heroImage, setHeroImage] = useState(null)
  const [resumeFile, setResumeFile] = useState(null)
  const [videoFile, setVideoFile] = useState(null)
  const [currentHeroImg, setCurrentHeroImg] = useState('')
  const [currentResumeUrl, setCurrentResumeUrl] = useState('')
  const [currentVideoUrl, setCurrentVideoUrl] = useState('')
  const [clearFlags, setClearFlags] = useState({ image: false, resume: false, video: false })
  const [dirty, setDirty] = useState(false)
  const [loading, setLoading] = useState(false)

  useUnsavedGuard(dirty)

  useEffect(() => {
    fetchHero()
      .then(({ data }) => {
        if (!data) return
        setHeroForm({
          name: data.name || '',
          tagline: data.tagline || '',
          subtitle: data.subtitle || '',
          badge_text: data.badge_text || 'Software Engineer · Open to Full-Time Roles',
          location: data.location || 'Bengaluru, India',
          impact_metrics:
            Array.isArray(data.impact_metrics) && data.impact_metrics.length > 0
              ? data.impact_metrics
              : DEFAULT_IMPACT_METRICS,
          cta_primary_text: data.cta_primary_text || 'Explore Projects',
          cta_secondary_text: data.cta_secondary_text || 'Download Resume',
          external_resume_url: data.external_resume_url || '',
          external_video_url: data.external_video_url || '',
          external_image_url: data.external_image_url || '',
          show_open_to_work: data.show_open_to_work !== false,
          is_active: data.is_active !== false,
        })
        setCurrentHeroImg(data.uploaded_profile_image_url || data.profile_image_url || '')
        setCurrentResumeUrl(data.uploaded_resume_file_url || data.resume_file_url || '')
        setCurrentVideoUrl(data.uploaded_video_file_url || data.video_file_url || '')
        setDirty(false)
      })
      .catch(() => {})
  }, [])

  const updateHeroMetric = (index, field, val) => {
    setHeroForm((prev) => {
      const next = [...prev.impact_metrics]
      next[index] = { ...next[index], [field]: val }
      return { ...prev, impact_metrics: next }
    })
  }

  const addHeroMetric = () => {
    setHeroForm((prev) => ({
      ...prev,
      impact_metrics: [...prev.impact_metrics, { value: '', label: '' }],
    }))
  }

  const removeHeroMetric = (index) => {
    setHeroForm((prev) => ({
      ...prev,
      impact_metrics: prev.impact_metrics.filter((_, i) => i !== index),
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    const data = new FormData()
    Object.entries(heroForm).forEach(([k, v]) => {
      if (k === 'impact_metrics') {
        const cleaned = v.filter((m) => (m.value || '').trim() || (m.label || '').trim())
        data.append(k, JSON.stringify(cleaned))
      } else {
        data.append(k, typeof v === 'boolean' ? String(v) : v)
      }
    })
    if (heroImage) data.append('profile_image', heroImage)
    else if (clearFlags.image) data.append('profile_image', '')

    if (resumeFile) data.append('resume_file', resumeFile)
    else if (clearFlags.resume) data.append('resume_file', '')

    if (videoFile) data.append('video_file', videoFile)
    else if (clearFlags.video) data.append('video_file', '')

    try {
      const res = await updateHero(data)
      toast.success('Hero section updated')
      setCurrentHeroImg(res.data?.uploaded_profile_image_url || res.data?.profile_image_url || '')
      setCurrentResumeUrl(res.data?.uploaded_resume_file_url || res.data?.resume_file_url || '')
      setCurrentVideoUrl(res.data?.uploaded_video_file_url || res.data?.video_file_url || '')
      setHeroImage(null)
      setResumeFile(null)
      setVideoFile(null)
      setClearFlags({ image: false, resume: false, video: false })
      setDirty(false)
    } catch (err) {
      const detail = err?.response?.data
      toast.error(typeof detail === 'object' ? Object.values(detail).flat().join(', ') : 'Failed to save Hero details')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} onChange={() => setDirty(true)} className="admin-card space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">Hero &amp; Intro Section</h2>
          <p className="text-slate-400 text-sm">Manage headline, rotating roles, impact metrics bar, resume PDF, and intro video.</p>
        </div>
        {dirty && (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 border border-amber-500/30 text-amber-300">
            Unsaved changes
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-1">Full Name *</label>
          <input
            type="text"
            className="input-field text-sm"
            value={heroForm.name}
            onChange={(e) => setHeroForm({ ...heroForm, name: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-1">Rotating Roles (separate with &amp;) *</label>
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
        <label className="block text-sm font-medium text-slate-400 mb-1">Hero Subtitle *</label>
        <textarea
          className="input-field text-sm h-24 resize-none"
          value={heroForm.subtitle}
          onChange={(e) => setHeroForm({ ...heroForm, subtitle: e.target.value })}
          required
        />
      </div>

      <div className="space-y-3 pt-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="block text-sm font-semibold text-slate-300">Hero Impact Metrics Bar</label>
          <button
            type="button"
            onClick={addHeroMetric}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-400 hover:text-primary-300"
          >
            <PlusCircle className="w-3.5 h-3.5" /> Add Metric
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {heroForm.impact_metrics.map((metric, idx) => (
            <div key={idx} className="flex items-center gap-2 p-3 rounded-xl bg-slate-900/50 border border-slate-800">
              <input
                type="text"
                className="input-field text-sm w-24"
                placeholder="Value"
                value={metric.value}
                onChange={(e) => updateHeroMetric(idx, 'value', e.target.value)}
              />
              <input
                type="text"
                className="input-field text-sm flex-1"
                placeholder="Label"
                value={metric.label}
                onChange={(e) => updateHeroMetric(idx, 'label', e.target.value)}
              />
              {heroForm.impact_metrics.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeHeroMetric(idx)}
                  aria-label="Remove metric"
                  className="text-slate-500 hover:text-red-400 p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
        <MediaUploadField
          label="Resume (PDF)"
          accept=".pdf"
          currentUrl={currentResumeUrl}
          cleared={clearFlags.resume}
          onClearToggle={(v) => setClearFlags((f) => ({ ...f, resume: v }))}
          onFileSelect={setResumeFile}
        />
        <MediaUploadField
          label="Profile / Poster Image"
          accept="image/*"
          currentUrl={currentHeroImg}
          cleared={clearFlags.image}
          onClearToggle={(v) => setClearFlags((f) => ({ ...f, image: v }))}
          onFileSelect={setHeroImage}
        />
        <MediaUploadField
          label="Intro Video (MP4/WEBM)"
          accept="video/mp4,video/webm"
          currentUrl={currentVideoUrl}
          cleared={clearFlags.video}
          onClearToggle={(v) => setClearFlags((f) => ({ ...f, video: v }))}
          onFileSelect={setVideoFile}
        />
      </div>

      <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-3">
        <div>
          <p className="text-slate-200 font-semibold text-sm">Optional External CDN URLs (Faster Load on Free Tier)</p>
          <p className="text-slate-400 text-xs mt-0.5">
            If set, external HTTPS URLs are used instead of PostgreSQL media streams to avoid backend wake-up latency.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">External Resume URL</label>
            <input
              type="text"
              className="input-field text-xs"
              placeholder="https://... or /resume.pdf"
              value={heroForm.external_resume_url}
              onChange={(e) => setHeroForm({ ...heroForm, external_resume_url: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">External Profile / Poster URL</label>
            <input
              type="text"
              className="input-field text-xs"
              placeholder="https://... image URL"
              value={heroForm.external_image_url}
              onChange={(e) => setHeroForm({ ...heroForm, external_image_url: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">External Intro Video URL</label>
            <input
              type="text"
              className="input-field text-xs"
              placeholder="https://... or /intro.mp4"
              value={heroForm.external_video_url}
              onChange={(e) => setHeroForm({ ...heroForm, external_video_url: e.target.value })}
            />
          </div>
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
          className={`flex items-center gap-1.5 text-sm transition-colors flex-shrink-0 ${
            heroForm.show_open_to_work ? 'text-green-400' : 'text-slate-500'
          }`}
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
  )
}

export function AboutEditorView() {
  const [aboutForm, setAboutForm] = useState({
    bio_1: '',
    bio_2: '',
    bio_3: '',
    headline_role: 'Software Engineer | Python Full Stack Developer',
    location: 'Bengaluru, India',
    highlight_tags: 'Python, Django / DRF, FastAPI, React.js, Playwright MCP, Capacitor',
    skills_tagline: 'Python · Django · FastAPI · React.js · Playwright MCP · Capacitor',
    differentiators: DEFAULT_DIFFERENTIATORS,
    stats: DEFAULT_STATS,
    achievements: '',
    languages: 'English, Tamil, Urdu, Hindi',
    projects_count: 3,
    clients_count: 2,
    years_experience: 2,
    satisfaction_rate: 35,
    show_open_to_work: true,
    is_active: true,
  })
  const [aboutImage, setAboutImage] = useState(null)
  const [currentAboutImg, setCurrentAboutImg] = useState('')
  const [clearImage, setClearImage] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [loading, setLoading] = useState(false)

  useUnsavedGuard(dirty)

  useEffect(() => {
    fetchAbout()
      .then(({ data }) => {
        if (!data) return
        setAboutForm({
          bio_1: data.bio_1 || '',
          bio_2: data.bio_2 || '',
          bio_3: data.bio_3 || '',
          headline_role: data.headline_role || 'Software Engineer | Python Full Stack Developer',
          location: data.location || 'Bengaluru, India',
          highlight_tags:
            Array.isArray(data.highlight_tags) && data.highlight_tags.length > 0
              ? data.highlight_tags.join(', ')
              : 'Python, Django / DRF, FastAPI, React.js, Playwright MCP, Capacitor',
          skills_tagline: data.skills_tagline || 'Python · Django · FastAPI · React.js · Playwright MCP · Capacitor',
          differentiators:
            Array.isArray(data.differentiators) && data.differentiators.length > 0
              ? data.differentiators
              : DEFAULT_DIFFERENTIATORS,
          stats:
            Array.isArray(data.stats) && data.stats.length > 0 ? data.stats : DEFAULT_STATS,
          achievements: Array.isArray(data.achievements) ? data.achievements.join('\n') : '',
          languages:
            Array.isArray(data.languages) && data.languages.length > 0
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
        setDirty(false)
      })
      .catch(() => {})
  }, [])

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

  const handleSubmit = async (e) => {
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
    else if (clearImage) data.append('profile_image', '')

    try {
      const res = await updateAbout(data)
      toast.success('About section updated')
      setCurrentAboutImg(res.data?.profile_image_url || '')
      setAboutImage(null)
      setClearImage(false)
      setDirty(false)
    } catch {
      toast.error('Failed to save About details')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} onChange={() => setDirty(true)} className="admin-card space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">About, Highlights &amp; Achievements</h2>
          <p className="text-slate-400 text-sm">Manage bio paragraphs, differentiator pillars, stats, honors, languages, and core stack tagline.</p>
        </div>
        {dirty && (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 border border-amber-500/30 text-amber-300">
            Unsaved changes
          </span>
        )}
      </div>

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

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="block text-sm font-semibold text-slate-300">Engineering Differentiator Cards</label>
          <button
            type="button"
            onClick={() =>
              setAboutForm((prev) => ({
                ...prev,
                differentiators: [...prev.differentiators, { icon: 'code', title: '', desc: '' }],
              }))
            }
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-400 hover:text-primary-300"
          >
            <PlusCircle className="w-3.5 h-3.5" /> Add Card
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {aboutForm.differentiators.map((d, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-8 h-8 rounded-lg bg-primary-500/15 border border-primary-500/30 flex items-center justify-center text-primary-400 flex-shrink-0">
                    <EngineeringIcon name={d.icon || 'code'} className="w-4 h-4" />
                  </div>
                  <select
                    className="input-field text-xs bg-slate-900 text-white py-2 flex-1"
                    value={d.icon || 'code'}
                    onChange={(e) => updateDifferentiator(idx, 'icon', e.target.value)}
                  >
                    {ENGINEERING_ICON_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  {aboutForm.differentiators.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setAboutForm((prev) => ({
                          ...prev,
                          differentiators: prev.differentiators.filter((_, i) => i !== idx),
                        }))
                      }
                      aria-label="Remove differentiator"
                      className="text-slate-500 hover:text-red-400 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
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

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="block text-sm font-semibold text-slate-300">About Stat Cards</label>
          <button
            type="button"
            onClick={() =>
              setAboutForm((prev) => ({
                ...prev,
                stats: [...prev.stats, { value: '', suffix: '', label: '' }],
              }))
            }
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-400 hover:text-primary-300"
          >
            <PlusCircle className="w-3.5 h-3.5" /> Add Stat
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {aboutForm.stats.map((st, idx) => (
            <div key={idx} className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 space-y-2">
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  className="input-field text-sm"
                  placeholder="Value"
                  value={st.value}
                  onChange={(e) => updateStat(idx, 'value', e.target.value)}
                />
                <input
                  type="text"
                  className="input-field text-sm w-16"
                  placeholder="Suffix"
                  value={st.suffix}
                  onChange={(e) => updateStat(idx, 'suffix', e.target.value)}
                />
                {aboutForm.stats.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setAboutForm((prev) => ({
                        ...prev,
                        stats: prev.stats.filter((_, i) => i !== idx),
                      }))
                    }
                    aria-label="Remove stat"
                    className="text-slate-500 hover:text-red-400 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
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
          <MediaUploadField
            label="Profile Image"
            accept="image/*"
            currentUrl={currentAboutImg}
            cleared={clearImage}
            onClearToggle={setClearImage}
            onFileSelect={setAboutImage}
          />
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
          className={`flex items-center gap-1.5 text-sm transition-colors flex-shrink-0 ${
            aboutForm.show_open_to_work ? 'text-green-400' : 'text-slate-500'
          }`}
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
  )
}
