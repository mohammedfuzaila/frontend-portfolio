import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { fetchAbout, fetchHero } from '../api'
import { User, Code, Globe, Lightbulb, Cpu, Users, Shield, Award, Languages, MapPin } from 'lucide-react'
import TiltCard from './ui/TiltCard'

const diffIconMap = {
  code: Code,
  cpu: Cpu,
  users: Users,
  globe: Globe,
  lightbulb: Lightbulb,
  shield: Shield,
}

const fallback = {
  bio_1: "Python Full Stack Developer and intern team lead based in Bengaluru, India, with hands-on experience building, testing, and deploying production web and hybrid mobile applications.",
  bio_2: "Skilled in Python, Django, Django REST Framework (DRF), FastAPI, Pydantic, SQLAlchemy, and React.js, with database integration across SQL Server, PostgreSQL, and MySQL. At Onsys Infotech, I led a team of 4 interns through 2-week Scrum sprints to test and release two live SaaS products (TokenX and MasjidLocator) for web and Android.",
  bio_3: "Experienced in AI-driven Playwright MCP test automation, GitHub MCP workflows, Capacitor hybrid mobile development, and performance optimization—achieving a 35% reduction in application loading time.",
  headline_role: 'Software Engineer | Python Full Stack Developer',
  location: 'Bengaluru, India',
  highlight_tags: ['Python', 'Django / DRF', 'FastAPI', 'React.js', 'Playwright MCP', 'Capacitor'],
  differentiators: [
    { icon: 'code', title: 'Python & React Full Stack', desc: 'End-to-end APIs & UIs with Django, DRF, FastAPI, SQLAlchemy & React Hooks' },
    { icon: 'cpu', title: 'AI QA & Playwright MCP', desc: 'Browser automation driven by AI agents over MCP, GitHub MCP & Python scripts' },
    { icon: 'users', title: 'Scrum Lead & Hybrid Mobile', desc: 'Led 4-intern 2-week Scrum sprints shipping Capacitor Android & SaaS releases' },
  ],
  stats: [
    { value: '3', suffix: '', label: 'Internships' },
    { value: '2', suffix: '', label: 'Live SaaS Apps' },
    { value: '35', suffix: '%', label: 'Faster Load' },
    { value: '8.6', suffix: '/10', label: 'B.Sc GPA' },
  ],
  achievements: [
    'Academic proficiency awards in 2024, 2025, and 2026',
    'Department Secretary, coordinating students and departmental activities',
    'Led 4-intern Scrum team shipping TokenX & MasjidLocator to Google Play',
  ],
  languages: ['English', 'Tamil', 'Urdu', 'Hindi'],
  show_open_to_work: true,
}

export default function AboutSection({ backendOnline, loaded, initialAbout, initialHero }) {
  const [fetchedAbout, setFetchedAbout] = useState(null)
  const [fetchedHero, setFetchedHero] = useState(null)

  useEffect(() => {
    if (loaded !== undefined) return
    fetchAbout().then(({ data }) => {
      if (data && data.bio_1) setFetchedAbout(data)
    }).catch(() => {})

    fetchHero().then(({ data }) => {
      if (data) setFetchedHero(data)
    }).catch(() => {})
  }, [loaded])

  const about = (initialAbout && initialAbout.bio_1)
    ? initialAbout
    : (fetchedAbout || (loaded && !backendOnline ? fallback : null))

  if (!about) return null

  const hero = initialHero || fetchedHero
  const profileImg = about.profile_image_url || hero?.profile_image_url || ''
  const tags = Array.isArray(about.highlight_tags) && about.highlight_tags.length > 0
    ? about.highlight_tags
    : fallback.highlight_tags
  const differentiators = Array.isArray(about.differentiators) && about.differentiators.length > 0
    ? about.differentiators
    : fallback.differentiators
  const stats = Array.isArray(about.stats) && about.stats.length > 0
    ? about.stats
    : [
        { value: about.projects_count ?? 3, suffix: '', label: 'Internships' },
        { value: about.clients_count ?? 2, suffix: '', label: 'Live SaaS Apps' },
        { value: about.satisfaction_rate ?? 35, suffix: '%', label: 'Faster Load' },
        { value: about.years_experience ?? 2, suffix: '+', label: 'Years Coding' },
      ]
  const achievements = Array.isArray(about.achievements) && about.achievements.length > 0
    ? about.achievements
    : fallback.achievements
  const languages = Array.isArray(about.languages) && about.languages.length > 0
    ? about.languages
    : fallback.languages

  return (
    <section id="about" className="section bg-transparent relative overflow-hidden">
      <div className="section-container relative">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="section-eyebrow">01 // About Me</span>
          <h2 className="section-title">Engineering Craft &amp; <span className="gradient-text">Execution</span></h2>
          <p className="section-subtitle mx-auto text-center">
            From backend APIs and React frontends to AI-automated QA and Scrum leadership
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-12 gap-12 items-start">
          {/* Left — Profile Card */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-5 flex flex-col items-center"
          >
            <div className="relative w-full max-w-[360px]">
              <TiltCard className="w-full aspect-[4/5]">
                <div className="relative w-full h-full glass-card p-5 overflow-hidden rounded-3xl border border-[var(--border)] flex flex-col items-center justify-center backdrop-blur-none group/card">
                  <div className="relative z-10 w-full h-full rounded-2xl overflow-hidden bg-slate-950/40 border border-white/5 flex items-center justify-center shadow-inner">
                    {profileImg ? (
                      <img
                        src={profileImg}
                        alt={hero?.name || 'Anaikar Mohammed Fuzail'}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover/card:scale-105"
                      />
                    ) : (
                      <div className="relative z-10 w-32 h-32 rounded-3xl bg-gradient-primary flex items-center justify-center shadow-glow">
                        <User className="w-16 h-16 text-white/80" />
                      </div>
                    )}
                  </div>
                </div>
              </TiltCard>

              {about.show_open_to_work !== false && (
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -bottom-5 -right-3 glass-card px-4 py-3 rounded-2xl shadow-card z-20"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-green-400 animate-pulse" />
                    <span className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">Open to Work</span>
                  </div>
                </motion.div>
              )}
            </div>

            <div className="mt-10 text-center">
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mb-1">
                {hero?.name || 'Anaikar Mohammed Fuzail'}
              </h3>
              <p className="text-[var(--primary)] font-semibold text-sm sm:text-base mb-2">
                {about.headline_role || fallback.headline_role}
              </p>
              <p className="text-[var(--text-muted)] text-sm inline-flex items-center gap-1.5 justify-center">
                <MapPin className="w-3.5 h-3.5 text-[var(--primary)]" />
                {about.location || fallback.location}
              </p>

              <div className="flex gap-2 mt-4 flex-wrap justify-center">
                {tags.map((t) => (
                  <span key={t} className="tech-badge font-mono">{t}</span>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right — Bio, Differentiators, Stats, Achievements & Languages */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="space-y-4 max-w-[62ch]">
              {[about.bio_1, about.bio_2, about.bio_3].filter(Boolean).map((bio, i) => (
                <p key={i} className="text-[var(--text-secondary)] leading-relaxed text-base">{bio}</p>
              ))}
            </div>

            {/* 3 Engineering Differentiators */}
            <div className="grid sm:grid-cols-3 gap-4">
              {differentiators.map((item, idx) => {
                const Icon = diffIconMap[(item.icon || 'code').toLowerCase()] || Code
                return (
                  <motion.div
                    key={`${item.title}-${idx}`}
                    whileHover={{ y: -3 }}
                    className="glass-card p-5 rounded-2xl cursor-default backdrop-blur-none"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[var(--primary)]/10 border border-[var(--primary)]/20 flex items-center justify-center mb-3">
                      <Icon className="w-5 h-5 text-[var(--primary)]" />
                    </div>
                    <div className="text-sm font-bold text-[var(--text-primary)] mb-1">{item.title}</div>
                    <div className="text-xs text-[var(--text-secondary)] leading-relaxed">{item.desc}</div>
                  </motion.div>
                )
              })}
            </div>

            {/* Stats Bento */}
            <div className="glass-card p-6 rounded-2xl backdrop-blur-none">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
                {stats.map((st, idx) => (
                  <div key={`${st.label}-${idx}`}>
                    <div className="font-display text-3xl sm:text-4xl font-black gradient-text tabular-nums">
                      {st.value}{st.suffix || ''}
                    </div>
                    <div className="text-xs sm:text-sm text-[var(--text-secondary)] font-medium mt-1">{st.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Achievements & Languages */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="glass-card p-5 rounded-2xl backdrop-blur-none">
                <div className="flex items-center gap-2 mb-3">
                  <Award className="w-4 h-4 text-[var(--primary)]" />
                  <h4 className="font-display font-bold text-sm text-[var(--text-primary)] uppercase tracking-wider">Achievements</h4>
                </div>
                <ul className="space-y-2 text-xs sm:text-sm text-[var(--text-secondary)]">
                  {achievements.map((ach, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] mt-1.5 flex-shrink-0" />
                      <span>{ach}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="glass-card p-5 rounded-2xl backdrop-blur-none flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Languages className="w-4 h-4 text-[var(--primary)]" />
                    <h4 className="font-display font-bold text-sm text-[var(--text-primary)] uppercase tracking-wider">Languages</h4>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {languages.map((lang) => (
                      <span key={lang} className="px-3 py-1.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border)] text-xs font-semibold text-[var(--text-primary)]">
                        {lang}
                      </span>
                    ))}
                  </div>
                </div>
                <p className="text-xs text-[var(--text-muted)] mt-4">
                  Multilingual communication across engineering teams &amp; clients
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
