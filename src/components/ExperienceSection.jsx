import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Briefcase, MapPin, Calendar, CheckCircle2 } from 'lucide-react'
import { fetchExperience } from '../api'
import { GradientTitleText } from './ui/SectionTitle'
import { getSectionCopy } from '../utils/catalogConfig'

const fallbackWork = [
  {
    id: 1, type: 'work', role: 'Software Engineer Lead Intern',
    company: 'Onsys Infotech', duration: 'Aug 2026 – Nov 2026',
    location: 'Bengaluru, India',
    description: 'Led a team of 4 interns through 2-week Scrum sprints to build, test, and ship two live SaaS products (TokenX & MasjidLocator) across web and Android.',
    achievements: [
      'Led a team of 4 interns in 2-week Scrum sprints: ran daily stand-ups, triaged GitHub Issues, and reviewed PRs before staging',
      'Planned and led end-to-end testing of TokenX, including the background notification queue rollout',
      'Set up Playwright UI automation run by AI agents over MCP so any sprint task could be tested asynchronously',
      'Brought GitHub MCP and custom agent skills into the team workflow for issue pickup, bug fixes, reviews, and task updates',
    ],
  },
  {
    id: 2, type: 'work', role: 'React.js Developer Intern',
    company: 'Colan InfoTech', duration: 'Mar 2026 – Jun 2026',
    location: 'Chennai, India',
    description: 'Built modular React.js component libraries and responsive web interfaces integrated with RESTful APIs in an Agile engineering team.',
    achievements: [
      'Developed reusable, modular React.js components with React Hooks, keeping UI consistent across screens',
      'Built responsive interfaces with JavaScript, HTML5, and CSS3 for desktop and mobile',
      'Integrated RESTful APIs to fetch, process, and display application data',
      'Took part in code reviews and sprint planning with senior developers in an Agile team',
    ],
  },
  {
    id: 3, type: 'work', role: 'Full Stack Python Developer & Agentic AI Intern',
    company: 'AspiraSys', duration: 'Aug 2025 – Feb 2026',
    location: 'Pernambut, India',
    description: 'Designed and integrated Django REST Framework APIs with React.js frontends and deployed production builds across Netlify, Vercel, and Render.',
    achievements: [
      'Designed and integrated 10+ REST API endpoints with Django REST Framework for frontend-backend communication',
      'Optimized application performance for a reported 35% reduction in loading time',
      'Connected React.js frontends to Django backends and deployed builds to Netlify, Vercel, and Render',
    ],
  },
]

export default function ExperienceSection({ backendOnline, loaded, settings, initialExperience }) {
  const [fetchedItems, setFetchedItems] = useState(null)

  useEffect(() => {
    if (loaded !== undefined) return
    fetchExperience({ type: 'work' }).then(({ data }) => {
      const d = data?.results || data
      if (Array.isArray(d)) setFetchedItems(d)
    }).catch(() => { setFetchedItems([]) })
  }, [loaded])

  const allItems = (initialExperience && initialExperience.length > 0)
    ? initialExperience
    : fetchedItems

  const workItems = allItems
    ? allItems.filter((item) => item.type === 'work')
    : (loaded && !backendOnline ? fallbackWork : null)

  if (!workItems || workItems.length === 0) return null
  const copy = getSectionCopy(settings, 'experience')

  return (
    <section id="experience" className="section bg-transparent relative overflow-hidden">
      <div className="section-container relative">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="section-eyebrow">{copy.eyebrow}</span>
          <h2 className="section-title">
            <GradientTitleText text={copy.title} />
          </h2>
          <p className="section-subtitle mx-auto text-center">
            {copy.subtitle}
          </p>
        </motion.div>

        <div className="max-w-4xl mx-auto relative pt-6 pb-6">
          <div className="absolute left-4 md:left-1/2 -translate-x-1/2 top-0 bottom-0 w-[2px] rounded-full z-0 overflow-hidden bg-[var(--border)]/30">
            <motion.div
              animate={{ top: ['-20%', '120%'] }}
              transition={{ duration: 4, ease: 'linear', repeat: Infinity }}
              className="absolute left-0 right-0 h-1/4 bg-gradient-to-b from-transparent via-[var(--primary)] to-transparent shadow-[0_0_20px_rgba(56,189,248,1)] opacity-80"
            />
          </div>

          <div className="space-y-10">
            {workItems.map((item, i) => {
              const isLeft = i % 2 === 0

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.08 }}
                  className={`relative flex items-start pl-12 pr-2 md:pl-0 md:pr-0 md:gap-8 ${
                    isLeft ? 'md:flex-row' : 'md:flex-row-reverse'
                  }`}
                >
                  <div className="flex-1 min-w-0 relative">
                    <motion.div
                      whileHover={{ y: -3 }}
                      className="bg-[var(--bg-secondary)] border border-[var(--border)] p-6 sm:p-8 rounded-[2rem] hover:border-[var(--primary)]/50 hover:shadow-[0_10px_36px_rgba(56,189,248,0.12)] transition-all duration-500 relative group overflow-hidden"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start gap-4 mb-5 relative z-10">
                        <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 bg-[var(--bg-primary)] border border-[var(--border)] text-[var(--primary)]">
                          <Briefcase className="w-5 h-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-display font-bold text-[var(--text-primary)] text-lg sm:text-xl leading-snug mb-1 break-words group-hover:text-[var(--primary)] transition-colors">
                            {item.role}
                          </h3>
                          <p className="font-semibold text-[var(--text-secondary)] text-sm sm:text-base break-words">
                            {item.company}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2.5 text-xs text-[var(--text-muted)] mb-4 relative z-10">
                        <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-primary)] border border-[var(--border)] font-mono">
                          <Calendar className="w-3.5 h-3.5 text-[var(--primary)] flex-shrink-0" />
                          <span>{item.duration}</span>
                        </span>
                        {item.location && (
                          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-primary)] border border-[var(--border)] font-medium">
                            <MapPin className="w-3.5 h-3.5 text-[var(--primary)] flex-shrink-0" />
                            <span>{item.location}</span>
                          </span>
                        )}
                      </div>

                      <p className="text-[var(--text-secondary)] text-sm leading-relaxed mb-5 break-words relative z-10">
                        {item.description}
                      </p>

                      {item.achievements && item.achievements.length > 0 && (
                        <ul className="space-y-2 relative z-10">
                          {item.achievements.map((a, j) => (
                            <li key={j} className="flex items-start gap-2.5 text-xs sm:text-sm text-[var(--text-secondary)]">
                              <CheckCircle2 className="w-4 h-4 text-[var(--primary)] flex-shrink-0 mt-0.5" />
                              <span className="break-words">{a}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </motion.div>
                  </div>

                  <div className="absolute left-4 md:left-1/2 -translate-x-1/2 mt-8 z-10 flex items-center justify-center">
                    <div className="w-4 h-4 rounded-full bg-[var(--bg-primary)] border-[3px] border-[var(--primary)] shadow-[0_0_12px_rgba(56,189,248,0.8)]" />
                  </div>

                  <div className="hidden md:block flex-1" />
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
