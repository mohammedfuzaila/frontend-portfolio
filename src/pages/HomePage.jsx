import { lazy, Suspense, useEffect, useState } from 'react'
import { Wrench, Loader2, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import HeroSection from '../components/HeroSection'
import AboutSection from '../components/AboutSection'
import BackToTop from '../components/ui/BackToTop'
import { fetchPortfolio } from '../api'
import { useAuth } from '../context/AuthContext'

const SkillsSection = lazy(() => import('../components/SkillsSection'))
const ProjectsSection = lazy(() => import('../components/ProjectsSection'))
const ExperienceSection = lazy(() => import('../components/ExperienceSection'))
const EducationSection = lazy(() => import('../components/EducationSection'))
const ServicesSection = lazy(() => import('../components/ServicesSection'))
const CertificatesSection = lazy(() => import('../components/CertificatesSection'))
const TestimonialsSection = lazy(() => import('../components/TestimonialsSection'))
const BlogSection = lazy(() => import('../components/BlogSection'))
const ContactSection = lazy(() => import('../components/ContactSection'))
const Footer = lazy(() => import('../components/Footer'))

const PORTFOLIO_CACHE_KEY = 'fuzail_portfolio_swr_v1'
const PORTFOLIO_CACHE_MAX_AGE_MS = 1000 * 60 * 60 * 24

function readCachedPortfolio() {
  try {
    const raw = localStorage.getItem(PORTFOLIO_CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || !parsed.data) return null
    if (parsed.ts && Date.now() - parsed.ts > PORTFOLIO_CACHE_MAX_AGE_MS) return null
    if (parsed.data?.settings?.maintenance_mode) return null
    return parsed.data
  } catch {
    return null
  }
}

function writeCachedPortfolio(data) {
  try {
    if (!data || typeof data !== 'object') return
    localStorage.setItem(PORTFOLIO_CACHE_KEY, JSON.stringify({ ts: Date.now(), data }))
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

const DEFAULT_SETTINGS = {
  show_hero: true,
  show_about: true,
  show_skills: true,
  show_services: true,
  show_projects: true,
  show_experience: true,
  show_education: true,
  show_certificates: true,
  show_testimonials: true,
  show_blog: true,
  show_contact: true,
  maintenance_mode: false,
}

export default function HomePage() {
  const [cachedInitial] = useState(() => readCachedPortfolio())
  const [portfolio, setPortfolio] = useState(cachedInitial)
  const [loaded, setLoaded] = useState(Boolean(cachedInitial))
  const [synced, setSynced] = useState(false)
  const [backendOnline, setBackendOnline] = useState(false)
  const [slowWakeup, setSlowWakeup] = useState(false)
  const [dismissedWakeup, setDismissedWakeup] = useState(false)
  const { user } = useAuth()

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }
    window.scrollTo(0, 0)

    const wakeupTimer = setTimeout(() => setSlowWakeup(true), 2000)

    fetchPortfolio()
      .then(({ data }) => {
        if (data) {
          setPortfolio(data)
          writeCachedPortfolio(data)
        }
        setBackendOnline(true)
      })
      .catch(() => {
        setBackendOnline(false)
      })
      .finally(() => {
        clearTimeout(wakeupTimer)
        setSynced(true)
        setLoaded(true)
      })

    return () => clearTimeout(wakeupTimer)
  }, [])

  const settings = { ...DEFAULT_SETTINGS, ...(portfolio?.settings || {}) }

  if (synced && settings.maintenance_mode && !user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center bg-[var(--bg-primary)] text-[var(--text-primary)] relative z-10">
        <div className="w-16 h-16 rounded-2xl bg-[var(--primary)]/10 border border-[var(--primary)]/30 flex items-center justify-center mb-6">
          <Wrench className="w-8 h-8 text-[var(--primary)]" />
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-black mb-4">
          Under <span className="gradient-text">Maintenance</span>
        </h1>
        <p className="text-[var(--text-secondary)] max-w-md mb-6">
          I'm currently updating the site with new work and improvements. Please check back shortly!
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          {settings.contact_email && (
            <a href={`mailto:${settings.contact_email}`} className="btn-secondary">
              {settings.contact_email}
            </a>
          )}
          <Link to="/admin" className="btn-ghost text-xs">
            Admin Login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      {!loaded && slowWakeup && !dismissedWakeup && (
        <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2.5 px-4 py-2 rounded-full bg-[var(--bg-secondary)]/95 border border-[var(--primary)]/30 text-xs font-medium text-[var(--text-primary)] shadow-lg backdrop-blur-md">
          <Loader2 className="w-3.5 h-3.5 text-[var(--primary)] animate-spin" />
          <span>Syncing live backend…</span>
          <button
            type="button"
            onClick={() => setDismissedWakeup(true)}
            aria-label="Dismiss status notice"
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] ml-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
      {synced && settings.maintenance_mode && user && (
        <div className="fixed bottom-4 right-4 z-50 px-4 py-2 rounded-full bg-amber-500/90 text-slate-950 text-xs font-bold shadow-lg backdrop-blur-md">
          Maintenance Mode ON (Admin Preview)
        </div>
      )}
      <Navbar
        settings={settings}
        hero={portfolio?.hero}
        projects={portfolio?.projects}
        skills={portfolio?.skills}
        blogs={portfolio?.blogs}
      />
      <main>
        {settings.show_hero && (
          <HeroSection
            backendOnline={backendOnline}
            loaded={loaded}
            initialHero={portfolio?.hero}
            initialSocials={portfolio?.social_links}
          />
        )}
        {settings.show_about && (
          <AboutSection
            backendOnline={backendOnline}
            loaded={loaded}
            settings={settings}
            initialAbout={portfolio?.about}
            initialHero={portfolio?.hero}
          />
        )}
        <Suspense fallback={null}>
          {settings.show_skills && (
            <SkillsSection
              backendOnline={backendOnline}
              loaded={loaded}
              settings={settings}
              initialSkills={portfolio?.skills}
              initialAbout={portfolio?.about}
            />
          )}
          {settings.show_projects && (
            <ProjectsSection
              backendOnline={backendOnline}
              loaded={loaded}
              settings={settings}
              initialProjects={portfolio?.projects}
            />
          )}
          {settings.show_experience && (
            <ExperienceSection
              backendOnline={backendOnline}
              loaded={loaded}
              settings={settings}
              initialExperience={portfolio?.experience}
            />
          )}
          {settings.show_education && (
            <EducationSection
              backendOnline={backendOnline}
              loaded={loaded}
              settings={settings}
              initialEducation={portfolio?.experience}
            />
          )}
          {settings.show_services && (
            <ServicesSection
              backendOnline={backendOnline}
              loaded={loaded}
              settings={settings}
              initialServices={portfolio?.services}
            />
          )}
          {settings.show_certificates && (
            <CertificatesSection
              backendOnline={backendOnline}
              loaded={loaded}
              settings={settings}
              initialCertificates={portfolio?.certificates}
            />
          )}
          {settings.show_testimonials && (
            <TestimonialsSection
              backendOnline={backendOnline}
              loaded={loaded}
              settings={settings}
              initialTestimonials={portfolio?.testimonials}
            />
          )}
          {settings.show_blog && (
            <BlogSection
              backendOnline={backendOnline}
              loaded={loaded}
              settings={settings}
              initialBlogs={portfolio?.blogs}
            />
          )}
          {settings.show_contact && (
            <ContactSection
              backendOnline={backendOnline}
              settings={settings}
              initialSocials={portfolio?.social_links}
            />
          )}
        </Suspense>
      </main>
      <Suspense fallback={null}>
        <Footer settings={settings} initialSocials={portfolio?.social_links} />
      </Suspense>
      <BackToTop offsetClassName={synced && settings.maintenance_mode && user ? 'bottom-16 right-5' : 'bottom-5 right-5'} />
    </div>
  )
}
