import { lazy, Suspense, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  LayoutDashboard, FolderKanban, Code2, Briefcase, GraduationCap, Award,
  MessageSquare, FileText, Star, Link2, Settings, LogOut, ChevronRight,
  Eye, Menu, X, ExternalLink, Sparkles, User, Layers
} from 'lucide-react'
import { fetchDashboardStats } from '../../api'
import {
  ProjectsView,
  SkillsView,
  ExperienceView,
  CertificatesView,
  TestimonialsView,
  ServicesView,
} from './views/CatalogViews'
import { HeroEditorView, AboutEditorView } from './views/HeroAboutViews'
import BlogsView from './views/BlogsView'
import MessagesView from './views/MessagesView'
import SocialsView from './views/SocialsView'
import SettingsPanel from './components/SettingsPanel'

const DashboardView = lazy(() => import('./views/DashboardView'))

const navSections = [
  { icon: LayoutDashboard, label: 'Dashboard', key: 'dashboard' },
  { icon: Sparkles, label: 'Hero & Intro', key: 'hero' },
  { icon: User, label: 'About Me', key: 'about' },
  { icon: FolderKanban, label: 'Projects', key: 'projects' },
  { icon: Code2, label: 'Skills', key: 'skills' },
  { icon: Briefcase, label: 'Experience', key: 'experience' },
  { icon: GraduationCap, label: 'Education', key: 'education' },
  { icon: Layers, label: 'Services', key: 'services' },
  { icon: Award, label: 'Certificates', key: 'certificates' },
  { icon: Star, label: 'Testimonials', key: 'testimonials' },
  { icon: FileText, label: 'Blog Posts', key: 'blogs' },
  { icon: MessageSquare, label: 'Messages', key: 'messages' },
  { icon: Link2, label: 'Social Links', key: 'socials' },
  { icon: Settings, label: 'Settings', key: 'settings' },
]

function DashboardTabLoader() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="w-8 h-8 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" />
    </div>
  )
}

const VALID_TAB_KEYS = new Set(navSections.map((n) => n.key))

export default function AdminDashboard() {
  const [searchParams, setSearchParams] = useSearchParams()
  const rawTab = searchParams.get('tab') || 'dashboard'
  const activeSection = VALID_TAB_KEYS.has(rawTab) ? rawTab : 'dashboard'
  const setActiveSection = (key) => {
    if (key === 'dashboard') setSearchParams({}, { replace: true })
    else setSearchParams({ tab: key }, { replace: true })
  }

  const [stats, setStats] = useState(null)
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth < 768 : false)
  const [sidebarOpen, setSidebarOpen] = useState(typeof window !== 'undefined' ? window.innerWidth >= 768 : true)
  const { logout } = useAuth()
  const navigate = useNavigate()

  const refreshStats = () => {
    fetchDashboardStats().then(({ data }) => setStats(data)).catch(() => {})
  }

  useEffect(() => {
    refreshStats()

    const handleResize = () => {
      const mobile = window.innerWidth < 768
      setIsMobile(mobile)
      setSidebarOpen(!mobile)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/admin')
  }

  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard':
        return (
          <Suspense fallback={<DashboardTabLoader />}>
            <DashboardView stats={stats} onNavigateTab={setActiveSection} onRefresh={refreshStats} />
          </Suspense>
        )
      case 'hero':
        return <HeroEditorView />
      case 'about':
        return <AboutEditorView />
      case 'projects':
        return <ProjectsView />
      case 'skills':
        return <SkillsView />
      case 'experience':
        return <ExperienceView key="work" itemType="work" />
      case 'education':
        return <ExperienceView key="education" itemType="education" />
      case 'services':
        return <ServicesView />
      case 'certificates':
        return <CertificatesView />
      case 'testimonials':
        return <TestimonialsView />
      case 'blogs':
        return <BlogsView />
      case 'messages':
        return <MessagesView onStatsRefresh={refreshStats} />
      case 'socials':
        return <SocialsView />
      case 'settings':
        return <SettingsPanel />
      default:
        return (
          <div className="flex items-center justify-center h-48 text-slate-500">
            <div className="text-center">
              <div className="text-4xl mb-3">🚧</div>
              <p>"{navSections.find((n) => n.key === activeSection)?.label}" manager coming soon!</p>
            </div>
          </div>
        )
    }
  }

  return (
    <div className="admin-layout text-slate-300">
      {/* Sidebar overlay backdrop for mobile */}
      {isMobile && sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        aria-hidden={isMobile && !sidebarOpen}
        inert={isMobile && !sidebarOpen ? true : undefined}
        style={{
          width: isMobile ? 256 : sidebarOpen ? 256 : 72,
          transform: isMobile && !sidebarOpen ? 'translateX(-100%)' : 'translateX(0)',
        }}
        className="admin-sidebar overflow-hidden transition-all duration-300"
      >
        {/* Logo */}
        <div className="p-4 border-b border-white/5 flex items-center gap-3">
          <img src="/favicon.svg" alt="fuzail.script logo" className="w-9 h-9 object-contain flex-shrink-0" />
          {(isMobile || sidebarOpen) && (
            <span className="font-display font-black text-lg tracking-tight text-white flex items-center whitespace-nowrap">
              fuzail
              <span className="text-[10px] font-mono font-bold text-primary-400 bg-primary-500/10 border border-primary-500/20 px-1 py-0.5 rounded ml-0.5">
                .script
              </span>
              <span className="text-slate-400 text-xs font-normal ml-1.5">Admin</span>
            </span>
          )}
        </div>

        {/* Nav */}
        <nav className="p-2 space-y-0.5 overflow-y-auto flex-1" style={{ scrollbarWidth: 'none' }}>
          {navSections.map(({ icon: Icon, label, key }) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setActiveSection(key)
                if (isMobile) setSidebarOpen(false)
              }}
              className={`admin-nav-item w-full text-left flex items-center ${activeSection === key ? 'active' : ''}`}
              title={!isMobile && !sidebarOpen ? label : ''}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {(isMobile || sidebarOpen) && <span className="text-sm font-medium">{label}</span>}
              {(isMobile || sidebarOpen) && key === 'messages' && stats?.unread_messages > 0 && (
                <span className="ml-auto px-2 py-0.5 text-[10px] font-bold rounded-full bg-rose-500 text-white">
                  {stats.unread_messages}
                </span>
              )}
              {(isMobile || sidebarOpen) &&
                activeSection === key &&
                !(key === 'messages' && stats?.unread_messages > 0) && (
                  <ChevronRight className="w-4 h-4 ml-auto" />
                )}
            </button>
          ))}
        </nav>

        {/* Bottom */}
        <div className="p-3 border-t border-white/5 space-y-1">
          <a href="/" target="_blank" rel="noopener noreferrer" className="admin-nav-item flex items-center" title="View Site">
            <Eye className="w-5 h-5 flex-shrink-0" />
            {(isMobile || sidebarOpen) && <span className="text-sm font-medium">View Site</span>}
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="admin-nav-item w-full text-left flex items-center hover:text-red-400"
            title="Logout"
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {(isMobile || sidebarOpen) && <span className="text-sm font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div
        className="flex-1 transition-all duration-300 min-w-0 overflow-x-hidden"
        style={{
          marginLeft: isMobile ? 0 : sidebarOpen ? 256 : 72,
        }}
      >
        {/* Topbar */}
        <div className="sticky top-0 z-30 bg-slate-900/40 backdrop-blur-2xl border-b border-white/5 px-6 py-4 flex items-center gap-4 shadow-[0_4px_30px_rgba(0,0,0,0.1)]">
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            className="text-slate-400 hover:text-white transition-colors"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="flex-1">
            <h1 className="text-slate-300 text-sm font-medium">
              {navSections.find((n) => n.key === activeSection)?.label}
            </h1>
          </div>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-primary-400 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 transition-colors"
          >
            <span>Live Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-slate-400 text-xs">Live</span>
          </div>
        </div>

        {/* Page content */}
        <main className="p-4 md:p-6">
          <div key={activeSection}>{renderContent()}</div>
        </main>
      </div>
    </div>
  )
}
