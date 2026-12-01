import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { fetchSkills } from '../api'
import { Code2, Server, Layout, Database, Bot, Smartphone, Wrench } from 'lucide-react'

const CATEGORIES = [
  { key: 'all', label: 'All Capabilities', icon: Code2, accent: 'from-sky-400 to-blue-500' },
  { key: 'backend', label: 'Backend & APIs', icon: Server, accent: 'from-emerald-400 to-teal-500' },
  { key: 'frontend', label: 'Frontend', icon: Layout, accent: 'from-blue-400 to-indigo-500' },
  { key: 'ai_qa', label: 'Testing & AI', icon: Bot, accent: 'from-violet-400 to-purple-500' },
  { key: 'mobile', label: 'Mobile', icon: Smartphone, accent: 'from-cyan-400 to-sky-500' },
  { key: 'database', label: 'Databases', icon: Database, accent: 'from-amber-400 to-orange-500' },
  { key: 'languages', label: 'Languages', icon: Code2, accent: 'from-pink-400 to-rose-500' },
  { key: 'tools', label: 'Tools & Cloud', icon: Wrench, accent: 'from-slate-400 to-zinc-500' },
  { key: 'devops', label: 'DevOps', icon: Wrench, accent: 'from-red-400 to-rose-500' },
  { key: 'uiux', label: 'UI/UX', icon: Layout, accent: 'from-fuchsia-400 to-pink-500' },
]

const fallbackSkills = [
  { id: 1, name: 'Python', category: 'languages' },
  { id: 2, name: 'JavaScript', category: 'languages' },
  { id: 3, name: 'SQL', category: 'languages' },
  { id: 4, name: 'Django', category: 'backend' },
  { id: 5, name: 'Django REST Framework', category: 'backend' },
  { id: 6, name: 'FastAPI', category: 'backend' },
  { id: 7, name: 'Pydantic', category: 'backend' },
  { id: 8, name: 'SQLAlchemy', category: 'backend' },
  { id: 9, name: 'React.js', category: 'frontend' },
  { id: 10, name: 'React Hooks', category: 'frontend' },
  { id: 11, name: 'Tailwind CSS', category: 'frontend' },
  { id: 12, name: 'Playwright', category: 'ai_qa' },
  { id: 13, name: 'MCP', category: 'ai_qa' },
  { id: 14, name: 'GitHub MCP', category: 'ai_qa' },
  { id: 15, name: 'Custom Agent Skills', category: 'ai_qa' },
  { id: 16, name: 'Capacitor', category: 'mobile' },
  { id: 17, name: 'Firebase Cloud Messaging', category: 'mobile' },
  { id: 18, name: 'PostgreSQL', category: 'database' },
  { id: 19, name: 'SQL Server', category: 'database' },
  { id: 20, name: 'MySQL', category: 'database' },
]

function CapabilityGroupCard({ category, items, index }) {
  const Icon = category.icon || Code2

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45, delay: index * 0.06 }}
      className="glass-card rounded-3xl p-6 flex flex-col gap-4 backdrop-blur-none"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${category.accent} flex items-center justify-center text-white shadow-md`}>
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-[var(--text-primary)] text-lg leading-tight">
              {category.label}
            </h3>
            <span className="text-[11px] font-mono text-[var(--text-muted)]">
              {items.length} {items.length === 1 ? 'skill' : 'skills'}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 pt-1">
        {items.map((skill) => {
          const isImageUrl = skill.icon && (skill.icon.startsWith('http') || skill.icon.startsWith('/'))
          return (
            <span
              key={skill.id || skill.name}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--bg-primary)] border border-[var(--border)] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--primary)]/50 transition-colors"
            >
              {isImageUrl ? (
                <img src={skill.icon} alt={skill.name} className="w-4 h-4 object-contain" loading="lazy" />
              ) : (
                <span
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: skill.color || 'var(--primary)' }}
                />
              )}
              <span>{skill.name}</span>
            </span>
          )
        })}
      </div>
    </motion.div>
  )
}

export default function SkillsSection({ backendOnline, loaded, initialSkills, initialAbout }) {
  const [fetchedSkills, setFetchedSkills] = useState(null)
  const [activeCategory, setActiveCategory] = useState('all')

  useEffect(() => {
    if (loaded !== undefined) return
    fetchSkills().then(({ data }) => {
      const items = data?.results || data
      if (Array.isArray(items)) setFetchedSkills(items)
    }).catch(() => { setFetchedSkills([]) })
  }, [loaded])

  const skills = (initialSkills && initialSkills.length > 0)
    ? initialSkills
    : (fetchedSkills && fetchedSkills.length > 0
      ? fetchedSkills
      : (loaded && !backendOnline ? fallbackSkills : null))

  if (!skills || skills.length === 0) return null

  const availableCategories = CATEGORIES.filter(
    (c) => c.key === 'all' || skills.some((s) => s.category === c.key)
  )

  const groupedCategories = availableCategories
    .filter((c) => c.key !== 'all')
    .filter((c) => activeCategory === 'all' || c.key === activeCategory)
    .map((c) => ({
      ...c,
      items: skills.filter((s) => s.category === c.key),
    }))
    .filter((c) => c.items.length > 0)

  const tagline = initialAbout?.skills_tagline || 'Python · Django · FastAPI · React.js · Playwright MCP · Capacitor'

  return (
    <section id="skills" className="section bg-transparent relative overflow-hidden">
      <div className="section-container relative">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="tech-badge mb-4 inline-block">Technical Stack</span>
          <h2 className="section-title">
            Engineering <span className="gradient-text">Capabilities</span>
          </h2>
          <p className="section-subtitle mx-auto text-center">
            Production technologies across backend APIs, React frontends, AI QA automation, and hybrid mobile
          </p>
        </motion.div>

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
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-300 ${
                activeCategory === cat.key
                  ? 'bg-[var(--primary)] text-white shadow-[0_0_20px_rgba(56,189,248,0.35)]'
                  : 'bg-[var(--bg-secondary)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--primary)] hover:border-[var(--primary)]/30'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </motion.div>

        <div className={`grid gap-6 ${groupedCategories.length === 1 ? 'max-w-3xl mx-auto grid-cols-1' : 'md:grid-cols-2 lg:grid-cols-3'}`}>
          {groupedCategories.map((cat, idx) => (
            <CapabilityGroupCard key={cat.key} category={cat} items={cat.items} index={idx} />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-12 text-center"
        >
          <p className="text-[var(--text-secondary)] text-sm font-mono">
            Core Stack:{' '}
            <span className="gradient-text font-semibold">{tagline}</span>
          </p>
        </motion.div>
      </div>
    </section>
  )
}
