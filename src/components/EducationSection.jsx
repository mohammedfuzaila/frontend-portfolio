import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { GraduationCap, MapPin, Calendar, CheckCircle2 } from 'lucide-react'
import { fetchExperience } from '../api'
import { GradientTitleText } from './ui/SectionTitle'
import { getSectionCopy } from '../utils/catalogConfig'

const fallbackEducation = [
  {
    id: 101,
    type: 'education',
    role: 'Master of Computer Applications (MCA)',
    company: 'University of Madras, IDE',
    duration: '2026 – Present',
    location: 'Chennai, India',
    description: 'Pursuing postgraduate studies in computer applications, distributed systems, and advanced software engineering.',
    achievements: ['Advanced Software Engineering & Distributed Systems'],
  },
  {
    id: 102,
    type: 'education',
    role: 'B.Sc. Computer Science (GPA 8.6 / 10)',
    company: 'Islamiah College (Autonomous)',
    duration: '2023 – 2026',
    location: 'Vaniyambadi, Tamil Nadu',
    description: 'Graduated with 8.6 / 10 GPA with strong foundation in programming, databases, and web technologies.',
    achievements: [
      'Coursework: Data Structures, Database Management, Object-Oriented Programming, Web Technologies, Software Engineering',
      'Academic proficiency awards in 2024, 2025, and 2026',
      'Department Secretary, coordinating students and departmental activities',
    ],
  },
]

export default function EducationSection({ backendOnline, loaded, settings, initialEducation }) {
  const [fetchedItems, setFetchedItems] = useState(null)

  useEffect(() => {
    if (loaded !== undefined) return
    fetchExperience({ type: 'education' }).then(({ data }) => {
      const d = data?.results || data
      if (Array.isArray(d)) setFetchedItems(d)
    }).catch(() => { setFetchedItems([]) })
  }, [loaded])

  const allItems = (initialEducation && initialEducation.length > 0)
    ? initialEducation
    : fetchedItems

  const eduItems = allItems
    ? allItems.filter((item) => item.type === 'education')
    : (loaded && !backendOnline ? fallbackEducation : null)

  if (!eduItems || eduItems.length === 0) return null
  const copy = getSectionCopy(settings, 'education')

  return (
    <section id="education" className="section bg-transparent relative overflow-hidden">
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

        <div className={`grid gap-6 max-w-5xl mx-auto ${eduItems.length === 1 ? 'grid-cols-1 max-w-2xl' : 'md:grid-cols-2'}`}>
          {eduItems.map((item, i) => (
            <motion.div
              key={item.id || i}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.1 }}
              className="glass-card p-6 sm:p-8 rounded-3xl flex flex-col gap-5 backdrop-blur-none"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[var(--primary)]/10 border border-[var(--primary)]/25 flex items-center justify-center text-[var(--primary)] flex-shrink-0">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display font-bold text-xl text-[var(--text-primary)] leading-snug mb-1">
                    {item.role}
                  </h3>
                  <p className="font-semibold text-[var(--primary)] text-sm sm:text-base">
                    {item.company}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 text-xs text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-primary)] border border-[var(--border)] font-mono">
                  <Calendar className="w-3.5 h-3.5 text-[var(--primary)]" />
                  {item.duration}
                </span>
                {item.location && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-primary)] border border-[var(--border)]">
                    <MapPin className="w-3.5 h-3.5 text-[var(--primary)]" />
                    {item.location}
                  </span>
                )}
              </div>

              {item.description && (
                <p className="text-[var(--text-secondary)] text-sm leading-relaxed">
                  {item.description}
                </p>
              )}

              {item.achievements && item.achievements.length > 0 && (
                <ul className="space-y-2 mt-auto pt-3 border-t border-[var(--border)]">
                  {item.achievements.map((a, j) => (
                    <li key={j} className="flex items-start gap-2.5 text-xs sm:text-sm text-[var(--text-secondary)]">
                      <CheckCircle2 className="w-4 h-4 text-[var(--primary)] flex-shrink-0 mt-0.5" />
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
