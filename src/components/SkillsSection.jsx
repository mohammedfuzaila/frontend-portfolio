import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { fetchSkills } from '../api'

const CATEGORIES = [
  { key: 'all', label: 'All' },
  { key: 'frontend', label: 'Frontend' },
  { key: 'backend', label: 'Backend' },
  { key: 'database', label: 'Database' },
  { key: 'devops', label: 'DevOps' },
  { key: 'tools', label: 'Tools' },
  { key: 'uiux', label: 'UI/UX' },
]

const categoryColors = {
  frontend: 'from-blue-400 to-primary-500',
  backend: 'from-green-400 to-emerald-600',
  database: 'from-orange-400 to-amber-600',
  devops: 'from-red-400 to-rose-600',
  tools: 'from-purple-400 to-violet-600',
  uiux: 'from-pink-400 to-fuchsia-600',
}

const fallbackSkills = [
  { id: 1, name: 'React.js', category: 'frontend', level: 90, color: '#61DAFB' },
  { id: 2, name: 'JavaScript', category: 'frontend', level: 88, color: '#F7DF1E' },
  { id: 3, name: 'Python', category: 'backend', level: 88, color: '#3776AB' },
  { id: 4, name: 'Django', category: 'backend', level: 85, color: '#092E20' },
  { id: 5, name: 'HTML5', category: 'frontend', level: 95, color: '#E34F26' },
  { id: 6, name: 'CSS3', category: 'frontend', level: 92, color: '#1572B6' },
  { id: 7, name: 'Tailwind CSS', category: 'frontend', level: 88, color: '#06B6D4' },
  { id: 8, name: 'PostgreSQL', category: 'database', level: 78, color: '#336791' },
  { id: 9, name: 'Git', category: 'devops', level: 88, color: '#F05032' },
  { id: 10, name: 'Figma', category: 'uiux', level: 78, color: '#F24E1E' },
  { id: 11, name: 'Next.js', category: 'frontend', level: 78, color: '#000000' },
  { id: 12, name: 'Bootstrap', category: 'frontend', level: 85, color: '#7952B3' },
]

function SkillCard({ skill, index }) {
  const catColor = categoryColors[skill.category] || 'from-primary-400 to-accent-400'
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -8, scale: 1.05 }}
      className="relative flex flex-col items-center justify-center p-6 rounded-[2rem] bg-[var(--bg-secondary)] border border-[var(--border)] group overflow-hidden cursor-default hover:shadow-[0_10px_40px_rgba(56,189,248,0.15)] hover:border-[var(--primary)]/50 transition-all duration-500"
    >
      {/* Background glow that activates on hover */}
      <div className={`absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-700 bg-gradient-to-br ${catColor} blur-2xl pointer-events-none`} />

      <div className="relative z-10 flex flex-col items-center gap-4 w-full">
        {/* Dynamic Letter Icon */}
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-[var(--bg-primary)] border border-[var(--border)] group-hover:border-[var(--primary)]/50 transition-all duration-500 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] group-hover:shadow-[0_0_20px_rgba(56,189,248,0.2)]">
          <span className="text-2xl font-black bg-gradient-to-br from-[var(--text-primary)] to-[var(--text-muted)] bg-clip-text text-transparent group-hover:to-[var(--primary)] transition-colors">
            {skill.name.charAt(0).toUpperCase()}
          </span>
        </div>
        
        {/* Text Container */}
        <div className="text-center w-full">
          <h3 className="font-bold text-[var(--text-primary)] text-base tracking-wide truncate px-1 group-hover:text-[var(--primary)] transition-colors duration-300">
            {skill.name}
          </h3>
          <span className="text-[10px] uppercase tracking-widest text-[var(--text-muted)] font-mono mt-1 block group-hover:text-[var(--text-secondary)] transition-colors duration-300">
            {skill.category}
          </span>
        </div>
      </div>
      
      {/* Sleek integrated level indicator */}
      <div className="absolute bottom-0 left-0 w-full h-1 bg-[var(--bg-primary)] overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${skill.level}%` }}
          transition={{ duration: 1, delay: index * 0.05 + 0.3, ease: 'easeOut' }}
          className="h-full bg-gradient-to-r from-[var(--primary)] to-[var(--accent-teal)] opacity-60 group-hover:opacity-100 transition-opacity duration-300 shadow-[0_0_10px_rgba(56,189,248,0.5)]"
        />
      </div>
    </motion.div>
  )
}

export default function SkillsSection({ backendOnline }) {
  const [skills, setSkills] = useState(null)
  const [activeCategory, setActiveCategory] = useState('all')

  useEffect(() => {
    fetchSkills().then(({ data }) => {
      const items = data?.results || data
      if (Array.isArray(items)) setSkills(items)
    }).catch(() => { setSkills([]) })
  }, [])

  if (!backendOnline) {
    return (
      <section id="skills" className="section bg-transparent relative overflow-hidden">
        <div className="section-container relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <span className="tech-badge mb-4 inline-block">Skills</span>
            <h2 className="section-title">
              Tech Stack & <span className="gradient-text">Expertise</span>
            </h2>
            <p className="section-subtitle mx-auto text-center">
              Technologies and tools I work with to build amazing products
            </p>
          </motion.div>
        </div>
      </section>
    )
  }

  if (!skills || skills.length === 0) return null;

  const filtered = activeCategory === 'all'
    ? skills
    : skills.filter((s) => s.category === activeCategory)

  return (
    <section id="skills" className="section bg-transparent relative overflow-hidden">
      <div className="section-container relative">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <span className="tech-badge mb-4 inline-block">Skills</span>
          <h2 className="section-title">
            Tech Stack &amp; <span className="gradient-text">Expertise</span>
          </h2>
          <p className="section-subtitle mx-auto text-center">
            Technologies and tools I work with to build amazing products
          </p>
        </motion.div>

        {/* Category Filter */}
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
              className={`px-6 py-2.5 rounded-full text-sm font-bold transition-all duration-300 ${
                activeCategory === cat.key
                  ? 'bg-[var(--primary)] text-white shadow-[0_0_20px_rgba(56,189,248,0.4)]'
                  : 'bg-[var(--bg-secondary)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--primary)] hover:border-[var(--primary)]/30'
              }`}
            >
              {cat.label}
            </motion.button>
          ))}
        </motion.div>

        {/* Skills Grid */}
        <motion.div
          layout
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6"
        >
          {filtered.map((skill, i) => (
            <SkillCard key={skill.id || skill.name} skill={skill} index={i} />
          ))}
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-12 text-center"
        >
          <p className="text-slate-300 text-sm">
            Always learning and expanding my tech repertoire.{' '}
            <span className="gradient-text font-semibold">Currently exploring TypeScript & Next.js</span>
          </p>
        </motion.div>
      </div>
    </section>
  )
}
