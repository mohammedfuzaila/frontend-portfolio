import { useEffect, useState, useMemo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search, ArrowRight, Sun, Moon, Copy, Check, Download, Mail,
  Briefcase, GraduationCap, FolderGit2, User, Cpu, Layers, Award, BookOpen, X,
} from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import toast from 'react-hot-toast'

function CommandMenuDialog({ onClose, settings, hero, projects, skills, blogs }) {
  const [query, setQuery] = useState('')
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const jumpTo = useCallback((id) => {
    onClose()
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }, [onClose])

  const email = settings?.contact_email || 'anaikarmohammedfuzail57@gmail.com'
  const resumeHref = hero?.resume_file_url || '/resume.pdf'

  const items = useMemo(() => {
    const sections = [
      { id: 'home', label: 'Hero & Intro', group: 'Navigate', icon: User, show: settings?.show_hero !== false },
      { id: 'about', label: 'About Me', group: 'Navigate', icon: User, show: settings?.show_about !== false },
      { id: 'skills', label: 'Technical Capabilities', group: 'Navigate', icon: Cpu, show: settings?.show_skills !== false },
      { id: 'projects', label: 'Featured Projects', group: 'Navigate', icon: FolderGit2, show: settings?.show_projects !== false },
      { id: 'experience', label: 'Work Experience', group: 'Navigate', icon: Briefcase, show: settings?.show_experience !== false },
      { id: 'education', label: 'Education & Credentials', group: 'Navigate', icon: GraduationCap, show: settings?.show_education !== false },
      { id: 'services', label: 'Engineering Services', group: 'Navigate', icon: Layers, show: settings?.show_services !== false },
      { id: 'certificates', label: 'Certificates', group: 'Navigate', icon: Award, show: settings?.show_certificates !== false },
      { id: 'blog', label: 'Latest Blog Insights', group: 'Navigate', icon: BookOpen, show: settings?.show_blog !== false },
      { id: 'contact', label: 'Contact & Hire Me', group: 'Navigate', icon: Mail, show: settings?.show_contact !== false },
    ]
      .filter((s) => s.show)
      .map((s) => ({
        key: `sec-${s.id}`,
        title: s.label,
        subtitle: `#${s.id}`,
        group: s.group,
        icon: s.icon,
        action: () => jumpTo(s.id),
      }))

    const projectItems = (Array.isArray(projects) ? projects : []).map((p) => ({
      key: `proj-${p.id || p.title}`,
      title: p.title,
      subtitle: p.role_label || p.category || 'Project',
      group: 'Projects',
      icon: FolderGit2,
      action: () => {
        if (p.id) {
          onClose()
          navigate(`/projects/${p.id}`)
        } else {
          jumpTo('projects')
        }
      },
    }))

    const skillItems = (Array.isArray(skills) ? skills : []).map((s) => ({
      key: `skill-${s.id || s.name}`,
      title: s.name,
      subtitle: s.category || 'Skill',
      group: 'Skills',
      icon: Cpu,
      action: () => jumpTo('skills'),
    }))

    const blogItems = (Array.isArray(blogs) ? blogs : []).map((b) => ({
      key: `blog-${b.id || b.slug}`,
      title: b.title,
      subtitle: `${b.category || 'Blog'} · ${b.read_time || 5} min read`,
      group: 'Blog',
      icon: BookOpen,
      action: () => {
        onClose()
        if (b.slug) navigate(`/blog/${b.slug}`)
        else jumpTo('blog')
      },
    }))

    const actions = [
      {
        key: 'act-resume',
        title: 'Download Resume (PDF)',
        subtitle: 'Open / download latest CV',
        group: 'Quick Actions',
        icon: Download,
        action: () => {
          onClose()
          window.open(resumeHref, '_blank', 'noreferrer')
        },
      },
      {
        key: 'act-email',
        title: `Copy Email (${email})`,
        subtitle: 'Copy direct contact email',
        group: 'Quick Actions',
        icon: Copy,
        action: () => {
          navigator.clipboard?.writeText(email).then(() => {
            toast.success('Email copied to clipboard!')
          }).catch(() => {})
          onClose()
        },
      },
      {
        key: 'act-theme',
        title: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        subtitle: 'Toggle display theme',
        group: 'Quick Actions',
        icon: theme === 'dark' ? Sun : Moon,
        action: () => {
          toggleTheme()
          onClose()
        },
      },
    ]

    return [...actions, ...sections, ...projectItems, ...skillItems, ...blogItems]
  }, [settings, projects, skills, blogs, email, resumeHref, theme, toggleTheme, jumpTo, onClose, navigate])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    )
  }, [items, query])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-[80] flex items-start justify-center pt-[14vh] px-4 bg-black/65 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: -12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -12, scale: 0.98 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-xl rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Quick command menu"
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border)]">
          <Search className="w-4 h-4 text-[var(--primary)] flex-shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a section, project, resume, or action..."
            className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command menu"
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--glass-bg)] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[52vh] overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-[var(--text-muted)]">
              No matching sections or actions found.
            </div>
          ) : (
            filtered.map((item) => {
              const Icon = item.icon || Check
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={item.action}
                  className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left hover:bg-[var(--primary)]/10 group transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[var(--bg-primary)] border border-[var(--border)] flex items-center justify-center text-[var(--primary)] flex-shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--text-primary)] truncate group-hover:text-[var(--primary)] transition-colors">
                        {item.title}
                      </div>
                      <div className="text-xs text-[var(--text-muted)] truncate font-mono">
                        {item.group} · {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)] opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                </button>
              )
            })
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-[var(--border)] flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
          <span>Press Esc to close</span>
          <span>Quick Navigation · Ctrl+K</span>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function CommandMenu({ open, onClose, settings, hero, projects, skills, blogs }) {
  return (
    <AnimatePresence>
      {open && (
        <CommandMenuDialog
          onClose={onClose}
          settings={settings}
          hero={hero}
          projects={projects}
          skills={skills}
          blogs={blogs}
        />
      )}
    </AnimatePresence>
  )
}
