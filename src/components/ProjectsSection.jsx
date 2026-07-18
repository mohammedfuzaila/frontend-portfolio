import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ExternalLink, X, Filter } from 'lucide-react'
import { FaGithub as Github } from 'react-icons/fa'
import { fetchProjects, updateProject, deleteProject } from '../api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import TiltCard from './ui/TiltCard'

const CATEGORIES = [
  { key: 'all', label: 'All Projects' },
  { key: 'web', label: 'Web Dev' },
  { key: 'fullstack', label: 'Full Stack' },
  { key: 'backend', label: 'Backend' },
  { key: 'ui', label: 'UI/UX' },
]

const fallbackProjects = [
  { id: 1, title: 'Anaikar Infotech', description: 'IT solutions company website with modern design.', tech_tags: ['HTML', 'CSS', 'JavaScript'], category: 'web', live_url: 'https://anaikarinfotech-fuzail.netlify.app/', github_url: 'https://github.com/mohammedfuzaila/ANAIKAR-INFOTECH', is_featured: true },
  { id: 2, title: 'Take a Break — Tourism', description: 'Tourism website with destination discovery features.', tech_tags: ['Bootstrap', 'HTML', 'CSS'], category: 'web', live_url: 'https://bootstrap-fuzailproject.netlify.app/', github_url: 'https://github.com/mohammedfuzaila/BOOTSTRAP-PROJECT', is_featured: true },
  { id: 3, title: 'PartyPulse Events', description: 'Professional event management company website.', tech_tags: ['WordPress', 'CSS'], category: 'web', live_url: 'https://partypulse-fuzailwordpress.netlify.app/', github_url: '', is_featured: true },
  { id: 4, title: 'ModWalk Footwears', description: 'Responsive footwear showcase with smooth navigation.', tech_tags: ['HTML', 'CSS', 'JavaScript'], category: 'web', live_url: 'https://modwalkfootwears.netlify.app/', github_url: 'https://github.com/mohammedfuzaila/mold-walk-footwear', is_featured: false },
  { id: 5, title: 'Pernambut Times', description: 'Local news and community information portal.', tech_tags: ['HTML', 'CSS', 'JavaScript'], category: 'web', live_url: 'https://pernambuttimes57.netlify.app/', github_url: 'https://github.com/mohammedfuzaila/pbt-time-single-file', is_featured: false },
  { id: 6, title: 'Dreamy Delight', description: 'Cake shop ordering platform with visual appeal.', tech_tags: ['HTML', 'CSS', 'JavaScript'], category: 'web', live_url: 'https://dreamydelight.netlify.app/', github_url: 'https://github.com/mohammedfuzaila/DREAMY-DELIGHT', is_featured: false },
]

const gradients = [
  'from-purple-400 via-primary-400 to-accent-400',
  'from-rose-400 via-pink-400 to-fuchsia-400',
  'from-emerald-400 via-teal-400 to-cyan-400',
  'from-amber-400 via-orange-400 to-red-400',
  'from-indigo-400 via-blue-400 to-primary-400',
  'from-violet-400 via-purple-400 to-fuchsia-400',
]

function ProjectCard({ project, index, onClick }) {
  const gradient = gradients[index % gradients.length]

  return (
    <TiltCard>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: (index % 6) * 0.08 }}
        className="bg-[var(--bg-secondary)] border border-[var(--border)] rounded-[2rem] overflow-hidden cursor-pointer group transition-all duration-500 h-full hover:border-[var(--primary)]/50 hover:shadow-[0_8px_30px_rgba(56,189,248,0.15)] flex flex-col relative"
        onClick={() => onClick(project)}
      >
        {/* Glowing orb behind the card on hover */}
        <div className="absolute inset-0 bg-[var(--primary)]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

        {/* Project Image */}
        <div className="relative h-56 overflow-hidden bg-slate-900 border-b border-[var(--border)]">
          {project.image_url ? (
            <img 
              src={project.image_url} 
              alt={project.title} 
              className="w-full h-full object-cover transition-transform duration-[1.5s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110"
            />
          ) : (
            <div className={`w-full h-full bg-gradient-to-br ${gradient} flex items-center justify-center`}>
              <span className="font-display font-bold text-white text-3xl opacity-40 group-hover:opacity-60 transition-opacity">
                {project.title.slice(0, 2).toUpperCase()}
              </span>
            </div>
          )}
          
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-secondary)] via-transparent to-transparent opacity-80" />
          
          {project.is_featured && (
            <div className="absolute top-4 left-4 bg-[var(--primary)] text-white text-[10px] uppercase tracking-widest font-bold px-3 py-1.5 rounded-full shadow-[0_0_15px_rgba(56,189,248,0.5)] z-10 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              Featured
            </div>
          )}
          
          {/* Hover overlay actions */}
          <div className="absolute inset-0 bg-[var(--bg-primary)]/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-4">
            {project.live_url && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="w-12 h-12 rounded-full bg-white text-[var(--primary)] flex items-center justify-center hover:scale-110 transition-transform shadow-[0_0_20px_rgba(255,255,255,0.3)]"
              >
                <ExternalLink className="w-5 h-5" />
              </a>
            )}
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="w-12 h-12 rounded-full bg-[var(--bg-secondary)] border border-[var(--border)] text-[var(--text-primary)] flex items-center justify-center hover:scale-110 hover:bg-[var(--primary)] hover:border-[var(--primary)] hover:text-white transition-all duration-300"
              >
                <Github className="w-5 h-5" />
              </a>
            )}
          </div>
        </div>

        <div className="p-6 flex-1 flex flex-col relative z-10">
          <h3 className="font-display font-bold text-[var(--text-primary)] text-xl mb-3 group-hover:text-[var(--primary)] transition-colors">
            {project.title}
          </h3>
          <p className="text-[var(--text-secondary)] text-sm line-clamp-2 mb-5 leading-relaxed">
            {project.description}
          </p>
          <div className="flex flex-wrap gap-2 mt-auto">
            {(project.tech_tags || []).slice(0, 4).map((tag) => (
              <span key={tag} className="px-2.5 py-1 rounded-md bg-[var(--bg-primary)] border border-[var(--border)] text-[var(--text-muted)] text-[11px] font-medium tracking-wide uppercase">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </motion.div>
    </TiltCard>
  )
}

function ProjectModal({ project, onClose, isAdmin, onEdit }) {
  if (!project) return null
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: '100%', opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: '100%', opacity: 0, scale: 0.95 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="bg-[var(--bg-secondary)] border border-[var(--border)] w-full sm:max-w-3xl rounded-t-[2.5rem] sm:rounded-[2.5rem] overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.5)] max-h-[92dvh] flex flex-col relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Always-visible close button row */}
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20">
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white hover:bg-[var(--primary)] hover:scale-110 transition-all duration-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1 hide-scrollbar">
          {/* Image / gradient banner */}
          <div className="h-56 sm:h-72 overflow-hidden bg-slate-950 relative flex-shrink-0">
            {project.image_url ? (
              <img
                src={project.image_url}
                alt={project.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[var(--primary)] to-[var(--accent-violet)] flex items-center justify-center">
                <span className="font-display font-black text-white text-5xl opacity-30">
                  {project.title.slice(0, 2).toUpperCase()}
                </span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-secondary)] via-transparent to-transparent opacity-90" />
          </div>

          {/* Content */}
          <div className="p-6 sm:p-10 -mt-16 relative z-10">
            <div className="inline-block px-3 py-1 bg-[var(--primary)]/10 border border-[var(--primary)]/20 text-[var(--primary)] text-xs font-bold uppercase tracking-wider rounded-md mb-4">
              {project.category}
            </div>
            
            <h2 className="font-display text-3xl sm:text-4xl font-black text-[var(--text-primary)] mb-4 break-words leading-tight">{project.title}</h2>
            
            <p className="text-[var(--text-secondary)] text-base sm:text-lg mb-8 leading-relaxed break-words font-light">
              {project.long_description || project.description}
            </p>
            
            <div className="mb-10">
              <h4 className="text-sm font-semibold text-[var(--text-primary)] uppercase tracking-wider mb-4">Technologies Used</h4>
              <div className="flex flex-wrap gap-2">
                {(project.tech_tags || []).map((tag) => (
                  <span key={tag} className="px-3 py-1.5 rounded-lg bg-[var(--bg-primary)] border border-[var(--border)] text-[var(--text-secondary)] text-sm font-medium">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap gap-4 pt-6 border-t border-[var(--border)]">
              {project.live_url && (
                <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="btn-primary flex-1 sm:flex-none">
                  <ExternalLink className="w-5 h-5" /> <span>Live Preview</span>
                </a>
              )}
              {project.github_url && (
                <a href={project.github_url} target="_blank" rel="noopener noreferrer" className="btn-secondary flex-1 sm:flex-none">
                  <Github className="w-5 h-5" /> <span>Source Code</span>
                </a>
              )}
              
              {isAdmin && (
                <div className="flex items-center gap-3 sm:ml-auto w-full sm:w-auto mt-4 sm:mt-0">
                  <button onClick={() => onEdit(project)} className="text-sm px-5 py-3 rounded-full bg-[var(--bg-primary)] border border-[var(--border)] text-[var(--text-primary)] hover:bg-[var(--primary)] hover:text-white transition-colors flex-1 sm:flex-none font-bold">Edit</button>
                  <button onClick={() => { if (confirm('Delete this project?')) onEdit({ ...project, __delete: true }) }} className="text-sm px-5 py-3 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-500 hover:bg-rose-500 hover:text-white transition-colors flex-1 sm:flex-none font-bold">Delete</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

function ProjectEditModal({ project, onClose, onSubmit }) {
  const [form, setForm] = useState({
    title: project.title || '',
    description: project.description || '',
    long_description: project.long_description || '',
    live_url: project.live_url || '',
    github_url: project.github_url || '',
    category: project.category || '',
    is_featured: project.is_featured || false,
    tech_tags: (project.tech_tags || []).join(', '),
  })

  const handleSave = (e) => {
    e.preventDefault()
    const values = {
      title: form.title,
      description: form.description,
      long_description: form.long_description,
      live_url: form.live_url,
      github_url: form.github_url,
      category: form.category,
      is_featured: form.is_featured,
      tech_tags: form.tech_tags.split(',').map((s) => s.trim()).filter(Boolean),
    }
    onSubmit(project.id, values)
  }

  return (
    <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <motion.form onSubmit={handleSave} className="bg-slate-900 rounded-2xl p-6 w-full max-w-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Edit Project</h3>
          <button type="button" onClick={onClose} className="text-slate-400">Close</button>
        </div>

        <input className="w-full p-3 bg-slate-800 rounded-xl text-white" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" />
        <textarea className="w-full p-3 bg-slate-800 rounded-xl text-white" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Short description" />
        <textarea className="w-full p-3 bg-slate-800 rounded-xl text-white" value={form.long_description} onChange={(e) => setForm({ ...form, long_description: e.target.value })} placeholder="Long description" />
        <div className="grid grid-cols-2 gap-3">
          <input className="p-3 bg-slate-800 rounded-xl text-white" value={form.live_url} onChange={(e) => setForm({ ...form, live_url: e.target.value })} placeholder="Live URL" />
          <input className="p-3 bg-slate-800 rounded-xl text-white" value={form.github_url} onChange={(e) => setForm({ ...form, github_url: e.target.value })} placeholder="GitHub URL" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <input className="p-3 bg-slate-800 rounded-xl text-white" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Category" />
          <input className="p-3 bg-slate-800 rounded-xl text-white" value={form.tech_tags} onChange={(e) => setForm({ ...form, tech_tags: e.target.value })} placeholder="Tech tags (comma separated)" />
        </div>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} />
          <span className="text-sm text-slate-300">Featured</span>
        </label>

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl bg-slate-700 text-white">Cancel</button>
          <button type="submit" className="px-4 py-2 rounded-xl bg-primary-600 text-white">Save</button>
        </div>
      </motion.form>
    </motion.div>
  )
}

export default function ProjectsSection({ backendOnline }) {
  const [projects, setProjects] = useState(null)
  const [activeCategory, setActiveCategory] = useState('all')
  const [selectedProject, setSelectedProject] = useState(null)
  const [editing, setEditing] = useState(null)
  const { user } = useAuth()

  useEffect(() => {
    fetchProjects().then(({ data }) => {
      const items = data?.results || data
      if (Array.isArray(items)) setProjects(items)
    }).catch(() => { setProjects([]) })
  }, [])

  if (!backendOnline) {
    return (
      <section id="projects" className="section bg-transparent relative overflow-hidden">
        <div className="section-container">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <span className="tech-badge mb-4 inline-block">Portfolio</span>
            <h2 className="section-title">
              Featured <span className="gradient-text">Projects</span>
            </h2>
            <p className="section-subtitle mx-auto text-center">
              A showcase of my recent work and contributions
            </p>
          </motion.div>
        </div>
      </section>
    )
  }

  if (!projects || projects.length === 0) return null;

  const filtered = activeCategory === 'all'
    ? projects
    : projects.filter((p) => p.category === activeCategory)

  const isAdmin = false

  const handleDelete = async (id) => {
    try {
      await deleteProject(id)
      setProjects((p) => p.filter((x) => x.id !== id))
      toast.success('Project deleted')
    } catch (err) { toast.error('Delete failed') }
  }

  const handleUpdate = async (id, values) => {
    try {
      const fd = new FormData()
      Object.keys(values).forEach((k) => { if (values[k] !== undefined && values[k] !== null) fd.append(k, values[k]) })
      const { data } = await updateProject(id, fd)
      setProjects((list) => list.map((it) => it.id === id ? data : it))
      toast.success('Project updated')
      setEditing(null)
    } catch (err) { toast.error('Update failed') }
  }

  return (
    <section id="projects" className="section bg-transparent relative overflow-hidden">
      <div className="section-container">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <span className="tech-badge mb-4 inline-block">Portfolio</span>
          <h2 className="section-title">
            Featured <span className="gradient-text">Projects</span>
          </h2>
          <p className="section-subtitle mx-auto text-center">
            A showcase of my recent work and contributions
          </p>
        </motion.div>

        {/* Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap justify-center gap-2 mb-10"
        >
          {CATEGORIES.map((cat) => (
            <motion.button
              key={cat.key}
              onClick={() => setActiveCategory(cat.key)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              className={`flex items-center gap-1.5 px-6 py-2.5 rounded-full text-sm font-bold transition-all duration-300 ${
                activeCategory === cat.key
                  ? 'bg-[var(--primary)] text-white shadow-[0_0_20px_rgba(56,189,248,0.4)]'
                  : 'bg-[var(--bg-secondary)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--primary)] hover:border-[var(--primary)]/30'
              }`}
            >
              {cat.key === 'all' && <Filter className="w-4 h-4" />}
              {cat.label}
            </motion.button>
          ))}
        </motion.div>

        {/* Grid */}
        <motion.div layout className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filtered.map((project, i) => (
              <ProjectCard key={project.id} project={project} index={i} onClick={setSelectedProject} />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {selectedProject && (
          <ProjectModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
            isAdmin={isAdmin}
            onEdit={(proj) => {
              // If __delete flag set, delete
              if (proj.__delete) { handleDelete(proj.id); setSelectedProject(null); return }
              setEditing(proj); setSelectedProject(null)
            }}
          />
        )}

        {editing && (
          <ProjectEditModal project={editing} onClose={() => setEditing(null)} onSubmit={handleUpdate} />
        )}
      </AnimatePresence>
    </section>
  )
}
