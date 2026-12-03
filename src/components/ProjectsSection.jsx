import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ExternalLink, X, Filter, ArrowUpRight, Smartphone, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react'
import { FaGithub as Github } from 'react-icons/fa'
import { fetchProjects, trackEvent } from '../api'
import TiltCard from './ui/TiltCard'

const CATEGORIES = [
  { key: 'all', label: 'All Projects' },
  { key: 'saas', label: 'SaaS & Production' },
  { key: 'fullstack', label: 'Full Stack' },
  { key: 'web', label: 'Web Dev' },
  { key: 'mobile', label: 'Mobile' },
  { key: 'backend', label: 'Backend' },
  { key: 'ui', label: 'UI/UX' },
  { key: 'other', label: 'Other' },
]

const fallbackProjects = [
  {
    id: 1,
    title: 'TokenX: Clinic Token & Live Queue Platform',
    role_label: 'Lead QA & Full Stack Intern · Onsys Infotech',
    description: 'Live SaaS clinic token and real-time queue platform for web and Android (Google Play) with background notification queuing.',
    highlights: [
      'Coordinated testing of the background notification queue rollout so clinic staff never wait on message sends',
      'Organized end-to-end intern test passes across Host app, User app, and API',
      'Verified retries, failure logs, and Notification Queue UI in staging before production rollout',
    ],
    tech_tags: ['ASP.NET Core (.NET 10)', 'EF Core', 'SQL Server', 'FCM', 'Python Automation', 'Capacitor'],
    category: 'saas',
    live_url: 'https://tokenx.in',
    play_store_url: 'https://play.google.com/store/search?q=TokenX&c=apps',
    github_url: '',
    is_featured: true,
  },
  {
    id: 2,
    title: 'MasjidLocator: Deen Companion',
    role_label: 'Full Stack & Mobile QA Intern · Onsys Infotech',
    description: 'Location-based Mosque Locator, Prayer Timings, Hijri Calendar, and offline-first Android companion on web and Google Play.',
    highlights: [
      'Built Mosque Locator with map view (Leaflet, OpenStreetMap) and nearest-first results',
      'Built Prayer Timings and Hijri Calendar features with next-jama\'ah tracking',
      'Ran Playwright UI checks via MCP and tested Android offline sync before every Play Store release',
    ],
    tech_tags: ['ASP.NET Core (.NET 10)', 'JWT', 'SQL Server', 'Leaflet / OpenStreetMap', 'Capacitor', 'Playwright MCP'],
    category: 'saas',
    live_url: 'https://masjidlocator.in',
    play_store_url: 'https://play.google.com/store/search?q=MasjidLocator&c=apps',
    github_url: '',
    is_featured: true,
  },
  {
    id: 3,
    title: 'Dreamy Delight: Homemade Cake Platform',
    role_label: 'Personal Full Stack Project',
    description: 'Responsive bakery storefront presenting 20+ cake categories powered by React.js, Python, Django REST Framework, and JWT.',
    highlights: [
      'Built responsive bakery storefront presenting 20+ cake categories with dynamic listings',
      'Developed React.js frontend and Django REST backend serving product/category JSON',
    ],
    tech_tags: ['React.js', 'Python', 'Django', 'Django ORM', 'REST APIs', 'JWT'],
    category: 'fullstack',
    live_url: 'https://mydreamydelight.in',
    play_store_url: '',
    github_url: 'https://github.com/mohammedfuzaila/DREAMY-DELIGHT',
    is_featured: true,
  },
]

const gradients = [
  'from-sky-500/30 via-primary-500/20 to-violet-500/30',
  'from-emerald-500/30 via-teal-500/20 to-cyan-500/30',
  'from-indigo-500/30 via-purple-500/20 to-pink-500/30',
]

function ProjectCard({ project, index, onClick, isSpotlight = false }) {
  const gradient = gradients[index % gradients.length]
  const highlights = Array.isArray(project.highlights) ? project.highlights : []
  const tags = Array.isArray(project.tech_tags) ? project.tech_tags : []
  const extraTagCount = Math.max(0, tags.length - 4)
  let previewHost = ''
  if (project.live_url) {
    try {
      previewHost = new URL(project.live_url).hostname
    } catch {
      previewHost = project.live_url
    }
  }

  return (
    <TiltCard className={isSpotlight ? 'lg:col-span-2' : ''}>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: (index % 6) * 0.07 }}
        className={`glass-card rounded-2xl overflow-hidden cursor-pointer group transition-all duration-300 h-full hover:border-[var(--primary)]/50 ${
          isSpotlight ? 'grid md:grid-cols-12' : 'flex flex-col'
        } relative`}
        onClick={() => onClick(project)}
      >
        <div
          className={`relative overflow-hidden bg-slate-900 ${
            isSpotlight
              ? 'md:col-span-6 min-h-[220px] md:min-h-full border-b md:border-b-0 md:border-r border-[var(--border)]'
              : 'h-48 border-b border-[var(--border)]'
          }`}
        >
          {project.image_url ? (
            <img
              src={project.image_url}
              alt={project.title}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className={`w-full h-full bg-gradient-to-br ${gradient} flex flex-col justify-between p-5`}>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/35 border border-white/10 backdrop-blur-md w-fit max-w-full">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-rose-400/70" />
                  <span className="w-2 h-2 rounded-full bg-amber-400/70" />
                  <span className="w-2 h-2 rounded-full bg-emerald-400/70" />
                </span>
                <span className="text-[11px] font-mono text-white/75 truncate">
                  {previewHost || 'production-app'}
                </span>
              </div>
              <div className="my-auto py-4 text-center">
                <span className="font-display font-black text-white/85 text-2xl sm:text-3xl tracking-tight block">
                  {project.title.split(':')[0]}
                </span>
                {project.category && (
                  <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-white/60 mt-1 block">
                    {project.category} architecture
                  </span>
                )}
              </div>
              <div className="h-1" />
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-secondary)]/85 via-transparent to-transparent opacity-80 pointer-events-none" />

          <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 z-10">
            {project.is_featured ? (
              <span className="bg-[var(--primary)] text-white text-[10px] uppercase tracking-widest font-bold px-3 py-1 rounded-full shadow flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                Featured
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-md text-white/90 text-[10px] uppercase tracking-wider font-semibold">
                {project.category}
              </span>
            )}
            {project.play_store_url && (
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/90 text-white text-[10px] uppercase tracking-wider font-bold">
                Google Play
              </span>
            )}
          </div>
        </div>

        <div className={`p-6 ${isSpotlight ? 'md:col-span-6 md:p-7 justify-center' : 'flex-1'} flex flex-col relative z-10`}>
          {project.role_label && (
            <div className="text-[11px] font-mono font-semibold text-[var(--primary)] mb-1.5 uppercase tracking-wide">
              {project.role_label}
            </div>
          )}

          <h3 className={`font-display font-bold text-[var(--text-primary)] ${isSpotlight ? 'text-2xl' : 'text-xl'} mb-2.5 group-hover:text-[var(--primary)] transition-colors leading-snug`}>
            {project.title}
          </h3>

          <p className={`text-[var(--text-secondary)] text-sm mb-4 leading-relaxed ${isSpotlight ? 'line-clamp-3' : 'line-clamp-2'}`}>
            {project.description}
          </p>

          {highlights.length > 0 && (
            <ul className="space-y-1.5 mb-5">
              {highlights.slice(0, isSpotlight ? 3 : 2).map((h, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-[var(--text-muted)]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--primary)] flex-shrink-0 mt-0.5" />
                  <span className="line-clamp-1">{h}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-wrap gap-1.5 mt-auto mb-4">
            {tags.slice(0, 4).map((tag) => (
              <span key={tag} className="px-2.5 py-1 rounded-md bg-[var(--bg-primary)] border border-[var(--border)] text-[var(--text-muted)] text-[11px] font-mono">
                {tag}
              </span>
            ))}
            {extraTagCount > 0 && (
              <span className="px-2.5 py-1 rounded-md bg-[var(--primary)]/10 border border-[var(--primary)]/20 text-[var(--primary)] text-[11px] font-mono">
                +{extraTagCount}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 pt-3 border-t border-[var(--border)]">
            {project.live_url && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  e.stopPropagation()
                  trackEvent('project_live_click', project.title, project.id)
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--primary)] hover:underline"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Live Web
              </a>
            )}
            {project.play_store_url && (
              <a
                href={project.play_store_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  e.stopPropagation()
                  trackEvent('project_play_click', project.title, project.id)
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:underline ml-2"
              >
                <Smartphone className="w-3.5 h-3.5" />
                Play Store
              </a>
            )}
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  e.stopPropagation()
                  trackEvent('project_github_click', project.title, project.id)
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--primary)] ml-auto"
              >
                <Github className="w-3.5 h-3.5" />
                GitHub
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </TiltCard>
  )
}

function ProjectModal({ project, onClose, showDetailLink, onPrev, onNext, currentIndex = 0, totalCount = 1 }) {
  const scrollBodyRef = useRef(null)

  useEffect(() => {
    if (!project) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handler = (e) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowLeft' && totalCount > 1) {
        e.preventDefault()
        onPrev?.()
      } else if (e.key === 'ArrowRight' && totalCount > 1) {
        e.preventDefault()
        onNext?.()
      }
    }
    window.addEventListener('keydown', handler)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handler)
    }
  }, [project, onClose, onPrev, onNext, totalCount])

  useEffect(() => {
    scrollBodyRef.current?.scrollTo({ top: 0, behavior: 'auto' })
  }, [project?.id])

  if (!project) return null
  const highlights = Array.isArray(project.highlights) ? project.highlights : []

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/65 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
    >
      <motion.div
        initial={{ y: '100%', opacity: 0, scale: 0.96 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: '100%', opacity: 0, scale: 0.96 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="bg-[var(--bg-secondary)] border border-[var(--border)] w-full sm:max-w-3xl rounded-t-[2rem] sm:rounded-[2rem] overflow-hidden shadow-2xl max-h-[92dvh] flex flex-col relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 flex items-center gap-2">
          {totalCount > 1 && (
            <div className="flex items-center gap-1 rounded-full bg-[var(--bg-primary)]/85 backdrop-blur-md border border-[var(--border)] p-1 shadow-md">
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous project"
                title="Previous project (←)"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 text-[11px] font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                {currentIndex + 1} / {totalCount}
              </span>
              <button
                type="button"
                onClick={onNext}
                aria-label="Next project"
                title="Next project (→)"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project modal"
            title="Close (Esc)"
            className="w-10 h-10 rounded-full bg-[var(--bg-primary)]/85 backdrop-blur-md border border-[var(--border)] flex items-center justify-center text-[var(--text-primary)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-all duration-300 shadow-md"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div ref={scrollBodyRef} className="overflow-y-auto flex-1 hide-scrollbar">
          <div className="h-52 sm:h-64 overflow-hidden bg-slate-950 relative flex-shrink-0">
            {project.image_url ? (
              <img src={project.image_url} alt={project.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[var(--primary)]/40 to-[var(--accent-violet)]/40 flex items-center justify-center p-6">
                <span className="font-display font-black text-white/30 text-4xl sm:text-5xl text-center">
                  {project.title.split(':')[0]}
                </span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-secondary)] via-transparent to-transparent opacity-90" />
          </div>

          <div className="p-6 sm:p-10 -mt-14 relative z-10">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="px-3 py-1 bg-[var(--primary)]/10 border border-[var(--primary)]/20 text-[var(--primary)] text-xs font-bold uppercase tracking-wider rounded-md">
                {project.category}
              </span>
              {project.role_label && (
                <span className="px-3 py-1 bg-[var(--bg-primary)] border border-[var(--border)] text-[var(--text-secondary)] text-xs font-mono rounded-md">
                  {project.role_label}
                </span>
              )}
            </div>

            <h2 className="font-display text-2xl sm:text-4xl font-black text-[var(--text-primary)] mb-4 break-words leading-tight">
              {project.title}
            </h2>

            <p className="text-[var(--text-secondary)] text-base sm:text-lg mb-6 leading-relaxed break-words">
              {project.long_description || project.description}
            </p>

            {highlights.length > 0 && (
              <div className="mb-8">
                <h4 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider mb-3">
                  Key Contributions &amp; Impact
                </h4>
                <ul className="space-y-2.5">
                  {highlights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]">
                      <CheckCircle2 className="w-4 h-4 text-[var(--primary)] flex-shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mb-8">
              <h4 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider mb-3">Technologies Used</h4>
              <div className="flex flex-wrap gap-2">
                {(project.tech_tags || []).map((tag) => (
                  <span key={tag} className="px-3 py-1.5 rounded-lg bg-[var(--bg-primary)] border border-[var(--border)] text-[var(--text-secondary)] text-xs font-mono">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-6 border-t border-[var(--border)]">
              {project.live_url && (
                <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="btn-primary flex-1 sm:flex-none">
                  <ExternalLink className="w-4 h-4" /> <span>Live Web App</span>
                </a>
              )}
              {project.play_store_url && (
                <a href={project.play_store_url} target="_blank" rel="noopener noreferrer" className="btn-secondary flex-1 sm:flex-none">
                  <Smartphone className="w-4 h-4" /> <span>Google Play</span>
                </a>
              )}
              {project.github_url && (
                <a href={project.github_url} target="_blank" rel="noopener noreferrer" className="btn-secondary flex-1 sm:flex-none">
                  <Github className="w-4 h-4" /> <span>Source Code</span>
                </a>
              )}
              {showDetailLink && (
                <Link to={`/projects/${project.id}`} onClick={onClose} className="btn-ghost sm:ml-auto">
                  <span>Full Case Study</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function ProjectsSection({ backendOnline, loaded, initialProjects }) {
  const [fetchedProjects, setFetchedProjects] = useState(null)
  const [activeCategory, setActiveCategory] = useState('all')
  const [selectedProject, setSelectedProject] = useState(null)

  useEffect(() => {
    if (loaded !== undefined) return
    fetchProjects().then(({ data }) => {
      const items = data?.results || data
      if (Array.isArray(items)) setFetchedProjects(items)
    }).catch(() => { setFetchedProjects([]) })
  }, [loaded])

  const projects = (initialProjects && initialProjects.length > 0)
    ? initialProjects
    : (fetchedProjects && fetchedProjects.length > 0
      ? fetchedProjects
      : (loaded && !backendOnline ? fallbackProjects : null))

  if (!projects || projects.length === 0) return null

  const availableCategories = CATEGORIES.filter(
    (c) => c.key === 'all' || projects.some((p) => p.category === c.key)
  )

  const filtered = activeCategory === 'all'
    ? projects
    : projects.filter((p) => p.category === activeCategory)

  const selectedIndex = selectedProject
    ? filtered.findIndex((p) => p.id === selectedProject.id)
    : -1

  const cycleProject = (delta) => {
    if (filtered.length <= 1 || selectedIndex < 0) return
    const nextIdx = (selectedIndex + delta + filtered.length) % filtered.length
    const nextProj = filtered[nextIdx]
    trackEvent('project_open', nextProj.title, nextProj.id)
    setSelectedProject(nextProj)
  }

  return (
    <section id="projects" className="section bg-transparent relative overflow-hidden">
      <div className="section-container">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="section-eyebrow">03 // Case Studies &amp; Production</span>
          <h2 className="section-title">
            Featured <span className="gradient-text">Projects</span>
          </h2>
          <p className="section-subtitle mx-auto text-center">
            Live SaaS releases, Google Play apps, and full-stack platforms I built and tested
          </p>
        </motion.div>

        {availableCategories.length > 2 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-wrap justify-center gap-2 mb-10"
          >
            {availableCategories.map((cat) => (
              <button
                key={cat.key}
                onClick={() => setActiveCategory(cat.key)}
                className={`flex items-center gap-1.5 px-5 py-2 rounded-full text-sm font-semibold transition-all duration-300 ${
                  activeCategory === cat.key
                    ? 'bg-[var(--primary)] text-white shadow-[0_0_20px_rgba(56,189,248,0.35)]'
                    : 'bg-[var(--bg-secondary)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--primary)] hover:border-[var(--primary)]/30'
                }`}
              >
                {cat.key === 'all' && <Filter className="w-3.5 h-3.5" />}
                {cat.label}
              </button>
            ))}
          </motion.div>
        )}

        <motion.div layout className={`grid gap-6 ${filtered.length === 1 ? 'grid-cols-1 max-w-2xl mx-auto' : 'md:grid-cols-2'}`}>
          <AnimatePresence mode="popLayout">
            {filtered.map((project, i) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={i}
                isSpotlight={filtered.length >= 3 && filtered.length % 2 === 1 && i === 0 && Boolean(project.is_featured)}
                onClick={(proj) => {
                  trackEvent('project_open', proj.title, proj.id)
                  setSelectedProject(proj)
                }}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      <AnimatePresence>
        {selectedProject && (
          <ProjectModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
            showDetailLink={backendOnline}
            currentIndex={Math.max(selectedIndex, 0)}
            totalCount={filtered.length}
            onPrev={() => cycleProject(-1)}
            onNext={() => cycleProject(1)}
          />
        )}
      </AnimatePresence>
    </section>
  )
}
