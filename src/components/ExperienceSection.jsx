import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Briefcase, GraduationCap, MapPin, Calendar, CheckCircle2 } from 'lucide-react'
import { fetchExperience } from '../api'

const fallback = [
  {
    id: 1, type: 'work', role: 'Full Stack Developer Trainee',
    company: 'Aspirasys IT Foundation', duration: '2024 – Present',
    location: 'Tamil Nadu, India',
    description: 'Leading development of scalable web applications using modern JavaScript frameworks. Mentoring junior developers and implementing best practices for code quality and performance optimization.',
    achievements: ['Delivered 7+ projects with 99% client satisfaction', 'Implemented scalable React + Django architecture', 'Mentored junior developers in best practices', 'Reduced page load times by 40%'],
  },
  {
    id: 2, type: 'education', role: 'B.Sc Computer Science',
    company: 'Islamiah College (Autonomous)', duration: '2021 – 2024',
    location: 'Vaniyambadi, Tamil Nadu',
    description: 'Graduated with strong knowledge in programming, web development, and computer science fundamentals. Developed practical skills through academic projects and teamwork.',
    achievements: ['Strong foundation in Data Structures & Algorithms', 'Web development academic projects', 'Collaborative teamwork experience'],
  },
]

export default function ExperienceSection({ backendOnline }) {
  const [items, setItems] = useState(null)

  useEffect(() => {
    fetchExperience().then(({ data }) => {
      const d = data?.results || data
      if (Array.isArray(d)) setItems(d)
    }).catch(() => { setItems([]) })
  }, [])

  if (!backendOnline) {
    return (
      <section id="experience" className="section bg-transparent relative overflow-hidden">
        <div className="section-container relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <span className="tech-badge mb-4 inline-block">Journey</span>
            <h2 className="section-title">
              Experience & <span className="gradient-text">Education</span>
            </h2>
            <p className="section-subtitle mx-auto text-center">
              My professional journey and academic background
            </p>
          </motion.div>
        </div>
      </section>
    )
  }

  if (!items || items.length === 0) return null;

  return (
    <section id="experience" className="section bg-transparent relative overflow-hidden">
      <div className="section-container relative">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <span className="tech-badge mb-4 inline-block">Journey</span>
          <h2 className="section-title">
            Experience &amp; <span className="gradient-text">Education</span>
          </h2>
          <p className="section-subtitle mx-auto text-center">
            My professional journey and academic background
          </p>
        </motion.div>

        {/* Timeline */}
        <div className="max-w-4xl mx-auto relative pt-10 pb-10">
          
          {/* Animated Laser Beam Timeline Line */}
          <div className="absolute left-4 md:left-1/2 -translate-x-1/2 top-0 bottom-0 w-[2px] rounded-full z-0 overflow-hidden bg-[var(--border)]/30">
            <motion.div
              animate={{
                top: ['-20%', '120%'],
              }}
              transition={{
                duration: 4,
                ease: "linear",
                repeat: Infinity,
              }}
              className="absolute left-0 right-0 h-1/4 bg-gradient-to-b from-transparent via-[var(--primary)] to-transparent shadow-[0_0_20px_rgba(56,189,248,1)] opacity-80"
            />
          </div>

          <div className="space-y-12">
            {items.map((item, i) => {
              const isWork = item.type === 'work'
              const isLeft = i % 2 === 0

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: i * 0.1 }}
                  className={`relative flex items-start
                    pl-12 pr-2
                    md:pl-0 md:pr-0 md:gap-8
                    ${isLeft ? 'md:flex-row' : 'md:flex-row-reverse'}
                  `}
                >
                  {/* Card */}
                  <div className="flex-1 min-w-0 relative">
                    <motion.div
                      whileHover={{ y: -4, scale: 1.02 }}
                      className="bg-[var(--bg-secondary)] border border-[var(--border)] p-6 sm:p-8 rounded-[2rem] hover:border-[var(--primary)]/50 hover:shadow-[0_10px_40px_rgba(56,189,248,0.15)] transition-all duration-500 relative group overflow-hidden"
                    >
                      {/* Ambient hover glow */}
                      <div className="absolute inset-0 bg-gradient-to-br from-[var(--primary)]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                      {/* Header */}
                      <div className="flex flex-col sm:flex-row sm:items-start gap-4 mb-6 relative z-10">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] transition-transform duration-500 group-hover:scale-110 ${
                          isWork ? 'bg-[var(--bg-primary)] border border-[var(--border)] text-[var(--primary)]' : 'bg-[var(--bg-primary)] border border-[var(--border)] text-[var(--accent-teal)]'
                        }`}>
                          {isWork ? <Briefcase className="w-5 h-5 sm:w-6 sm:h-6" /> : <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6" />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-display font-black text-[var(--text-primary)] text-lg sm:text-2xl leading-snug mb-1 break-words group-hover:text-[var(--primary)] transition-colors">{item.role}</h3>
                          <p className="font-bold text-[var(--text-secondary)] text-sm sm:text-base break-words tracking-wide">{item.company}</p>
                        </div>
                      </div>

                      {/* Meta */}
                      <div className="flex flex-wrap gap-3 sm:gap-5 text-xs sm:text-sm text-[var(--text-muted)] mb-5 relative z-10">
                        <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-primary)] border border-[var(--border)] font-medium">
                          <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--primary)] flex-shrink-0" />
                          <span className="break-words">{item.duration}</span>
                        </span>
                        {item.location && (
                          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-primary)] border border-[var(--border)] font-medium">
                            <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--primary)] flex-shrink-0" />
                            <span className="break-words">{item.location}</span>
                          </span>
                        )}
                      </div>

                      <p className="text-[var(--text-secondary)] text-sm sm:text-base leading-relaxed mb-6 break-words relative z-10 font-light">{item.description}</p>

                      {/* Achievements */}
                      {item.achievements && item.achievements.length > 0 && (
                        <ul className="space-y-2.5 relative z-10">
                          {item.achievements.map((a, j) => (
                            <li key={j} className="flex items-start gap-3 text-sm text-[var(--text-secondary)]">
                              <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--primary)] flex-shrink-0 mt-0.5 opacity-80 group-hover:opacity-100 transition-opacity" />
                              <span className="break-words font-medium">{a}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </motion.div>
                  </div>

                  {/* Timeline dot */}
                  <div className="absolute left-4 md:left-1/2 -translate-x-1/2 mt-8 z-10 flex items-center justify-center">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.4, delay: i * 0.1 + 0.2 }}
                      className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[var(--bg-primary)] border-[3px] border-[var(--primary)] shadow-[0_0_15px_rgba(56,189,248,0.8)] relative flex items-center justify-center"
                    >
                      <span className="absolute inset-0 rounded-full bg-[var(--primary)] animate-ping opacity-50" />
                    </motion.div>
                  </div>

                  {/* Spacer for opposite side on desktop */}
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
