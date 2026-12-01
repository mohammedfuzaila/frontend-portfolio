import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Code2, Monitor, Server, Globe, PenTool, TrendingUp, CheckCircle2 } from 'lucide-react'
import { fetchServices } from '../api'
import TiltCard from './ui/TiltCard'

const iconMap = {
  code: Code2, monitor: Monitor, server: Server,
  globe: Globe, 'pen-tool': PenTool, 'trending-up': TrendingUp,
}

const gradients = [
  'from-primary-400 to-violet-500',
  'from-blue-400 to-primary-500',
  'from-emerald-400 to-teal-500',
  'from-amber-400 to-orange-500',
  'from-rose-400 to-pink-500',
  'from-cyan-400 to-accent-500',
]

const fallbackServices = [
  { id: 1, title: 'Python & Django / FastAPI Backends', description: 'Scalable RESTful APIs with Django REST Framework, FastAPI, Pydantic, SQLAlchemy, and JWT authentication.', icon: 'server', features: ['Django & DRF', 'FastAPI & Pydantic', 'SQLAlchemy / ORM', 'JWT Security'] },
  { id: 2, title: 'React.js & Modern Frontend Systems', description: 'Reusable React Hooks component architectures, responsive layouts, and performance-tuned web interfaces.', icon: 'monitor', features: ['React.js & Hooks', 'Tailwind / Bootstrap', 'REST Integration', '35% Faster Loads'] },
  { id: 3, title: 'AI QA & Playwright MCP Automation', description: 'End-to-end browser automation powered by AI agents over MCP, GitHub MCP workflows, and Python scripts.', icon: 'code', features: ['Playwright over MCP', 'GitHub MCP & Skills', 'Python Automation', 'Manual & Regression QA'] },
  { id: 4, title: 'Hybrid Mobile Apps (Capacitor & FCM)', description: 'Cross-platform Android apps built with Capacitor, offline caching/sync, and Firebase Cloud Messaging.', icon: 'globe', features: ['Capacitor Android', 'Offline Mode & Sync', 'FCM Notifications', 'Google Play Releases'] },
  { id: 5, title: 'Database Architecture & Tuning', description: 'Reliable relational modeling, migrations, and query optimization across PostgreSQL, SQL Server, and MySQL.', icon: 'trending-up', features: ['PostgreSQL', 'SQL Server', 'MySQL', 'Query Optimization'] },
  { id: 6, title: 'Agile Scrum & Team Leadership', description: '2-week sprint planning, daily stand-ups, GitHub Issues triage, and pull request reviews across repositories.', icon: 'pen-tool', features: ['2-Week Scrum Sprints', 'GitHub Projects & PRs', 'Defect Triage', 'Multi-Repo Releases'] },
]

function ServiceCard({ service, index }) {
  const Icon = iconMap[service.icon] || Code2
  const gradient = gradients[index % gradients.length]

  return (
    <TiltCard>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.45, delay: index * 0.06 }}
        className="glass-card p-6 rounded-2xl cursor-default group shadow-card hover:shadow-card-hover transition-all duration-300 h-full flex flex-col"
      >
        <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-5 shadow-md group-hover:scale-110 transition-transform duration-300`}>
          <Icon className="w-6 h-6 text-white" />
        </div>

        <h3 className="font-display font-bold text-[var(--text-primary)] text-xl mb-3 group-hover:text-[var(--primary)] transition-colors">
          {service.title}
        </h3>
        <p className="text-[var(--text-secondary)] text-sm leading-relaxed mb-5 flex-grow">{service.description}</p>

        <ul className="space-y-1.5">
          {(service.features || []).map((f) => (
            <li key={f} className="flex items-center gap-2 text-xs sm:text-sm text-[var(--text-muted)]">
              <CheckCircle2 className="w-4 h-4 text-[var(--primary)] flex-shrink-0" />
              {f}
            </li>
          ))}
        </ul>

        <div className={`h-1 mt-5 rounded-full bg-gradient-to-r ${gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
      </motion.div>
    </TiltCard>
  )
}

export default function ServicesSection({ backendOnline, loaded, initialServices }) {
  const [fetchedServices, setFetchedServices] = useState(null)

  useEffect(() => {
    if (loaded !== undefined) return
    fetchServices().then(({ data }) => {
      const d = data?.results || data
      if (Array.isArray(d)) setFetchedServices(d)
    }).catch(() => { setFetchedServices([]) })
  }, [loaded])

  const services = (initialServices && initialServices.length > 0)
    ? initialServices
    : (fetchedServices && fetchedServices.length > 0
      ? fetchedServices
      : (loaded && !backendOnline ? fallbackServices : null))

  if (!services || services.length === 0) return null

  return (
    <section id="services" className="section bg-transparent relative overflow-hidden">
      <div className="section-container relative">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="tech-badge mb-4 inline-block">What I Bring</span>
          <h2 className="section-title">
            Engineering <span className="gradient-text">Deliverables</span>
          </h2>
          <p className="section-subtitle mx-auto text-center">
            End-to-end engineering capabilities for full-time teams and production SaaS builds
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((s, i) => <ServiceCard key={s.id} service={s} index={i} />)}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-14 text-center"
        >
          <p className="text-[var(--text-secondary)] mb-5">Looking for a Python Full Stack Engineer or project partner? Let's talk.</p>
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
            className="btn-primary"
          >
            Get In Touch
          </motion.button>
        </motion.div>
      </div>
    </section>
  )
}
