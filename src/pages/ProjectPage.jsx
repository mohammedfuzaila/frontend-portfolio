import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, ExternalLink, Smartphone, CheckCircle2 } from 'lucide-react'
import { FaGithub as Github } from 'react-icons/fa'
import { fetchProject } from '../api'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

export default function ProjectPage() {
  const { id } = useParams()
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProject(id).then(({ data }) => setProject(data)).catch(() => {}).finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)]">
        <div className="w-8 h-8 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }
  if (!project) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[var(--bg-primary)] text-[var(--text-secondary)]">
        <p>Project not found</p>
        <Link to="/" className="btn-secondary">Back to Portfolio</Link>
      </div>
    )
  }

  const highlights = Array.isArray(project.highlights) ? project.highlights : []

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] relative z-10">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-28 pb-20">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Link to="/" className="inline-flex items-center gap-2 text-[var(--text-muted)] hover:text-[var(--primary)] text-sm mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Portfolio
          </Link>

          <div className="h-72 sm:h-96 rounded-3xl overflow-hidden bg-gradient-to-br from-primary-400/30 to-accent-400/30 mb-8 flex items-center justify-center border border-[var(--border)]">
            {project.image_url ? (
              <img src={project.image_url} alt={project.title} className="w-full h-full object-cover" />
            ) : (
              <span className="font-display text-5xl sm:text-7xl font-black text-white/30 px-6 text-center">{project.title.split(':')[0]}</span>
            )}
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-2">
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="tech-badge uppercase">{project.category}</span>
                {project.role_label && <span className="tech-badge-accent font-mono">{project.role_label}</span>}
              </div>
              <h1 className="font-display text-4xl font-black text-[var(--text-primary)] mb-4">{project.title}</h1>
              <p className="text-[var(--text-secondary)] text-lg leading-relaxed mb-6">{project.long_description || project.description}</p>

              {highlights.length > 0 && (
                <div className="mb-8">
                  <h3 className="font-display font-bold text-sm uppercase tracking-wider text-[var(--text-primary)] mb-3">
                    Key Contributions &amp; Impact
                  </h3>
                  <ul className="space-y-2.5">
                    {highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]">
                        <CheckCircle2 className="w-4 h-4 text-[var(--primary)] flex-shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {(project.tech_tags || []).map((t) => <span key={t} className="tech-badge font-mono">{t}</span>)}
              </div>
            </div>
            <div className="glass-card p-6 rounded-2xl space-y-4 h-fit">
              <h3 className="font-semibold text-[var(--text-primary)]">Project Links</h3>
              {project.live_url && (
                <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="btn-primary w-full justify-center text-sm py-3">
                  <ExternalLink className="w-4 h-4" /> Live Web App
                </a>
              )}
              {project.play_store_url && (
                <a href={project.play_store_url} target="_blank" rel="noopener noreferrer" className="btn-secondary w-full justify-center text-sm py-3">
                  <Smartphone className="w-4 h-4" /> Google Play
                </a>
              )}
              {project.github_url && (
                <a href={project.github_url} target="_blank" rel="noopener noreferrer" className="btn-secondary w-full justify-center text-sm py-3">
                  <Github className="w-4 h-4" /> Source Code
                </a>
              )}
            </div>
          </div>
        </motion.div>
      </main>
      <Footer />
    </div>
  )
}
