import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence, useScroll } from 'framer-motion'
import { Menu, X, Sun, Moon, Command } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import CommandMenu from './ui/CommandMenu'
import { getBrandCopy } from '../utils/catalogConfig'

const ALL_NAV_LINKS = [
  { label: 'Home', href: '#home', settingKey: 'show_hero' },
  { label: 'About', href: '#about', settingKey: 'show_about' },
  { label: 'Skills', href: '#skills', settingKey: 'show_skills' },
  { label: 'Projects', href: '#projects', settingKey: 'show_projects' },
  { label: 'Experience', href: '#experience', settingKey: 'show_experience' },
  { label: 'Education', href: '#education', settingKey: 'show_education' },
  { label: 'Contact', href: '#contact', settingKey: 'show_contact' },
]

function ThemeToggleButton() {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'
  return (
    <button
      onClick={toggleTheme}
      className="theme-toggle-btn w-10 h-10 rounded-full flex items-center justify-center bg-white/5 border border-white/10 hover:bg-white/10 transition-all duration-300 backdrop-blur-md overflow-hidden"
      aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
    >
      <span
        className="theme-toggle-icon"
        style={{ transform: isDark ? 'rotate(0deg)' : 'rotate(180deg)' }}
      >
        {isDark ? (
          <Moon className="w-[18px] h-[18px]" style={{ color: '#63b8ff' }} />
        ) : (
          <Sun className="w-[18px] h-[18px]" style={{ color: '#4A4E69' }} />
        )}
      </span>
    </button>
  )
}

export default function Navbar({ settings, hero, projects, skills, blogs }) {
  const { brandName, brandSuffix } = getBrandCopy(settings)
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [cmdOpen, setCmdOpen] = useState(false)
  const [active, setActive] = useState('home')
  const { scrollYProgress } = useScroll()

  const navLinks = useMemo(() => {
    if (!settings) return ALL_NAV_LINKS
    return ALL_NAV_LINKS.filter((l) => settings[l.settingKey] !== false)
  }, [settings])

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmdOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 50)

      const sections = navLinks.map((l) => l.href.slice(1))
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i])
        if (el && window.scrollY >= el.offsetTop - 120) {
          setActive(sections[i])
          break
        }
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [navLinks])

  const handleNav = (href) => {
    setMenuOpen(false)
    const id = href.slice(1)
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      <motion.nav
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-700 w-full ${
          scrolled ? 'glass-nav py-3' : 'bg-transparent py-5'
        }`}
      >
        <div className={`absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[var(--primary)] to-transparent transition-opacity duration-700 ${scrolled ? 'opacity-40' : 'opacity-0'}`} />
        <motion.div
          className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--primary)] origin-left pointer-events-none"
          style={{ scaleX: scrollYProgress, opacity: scrolled ? 0.85 : 0 }}
        />

        <div className="max-w-[1400px] mx-auto px-6 md:px-10 flex items-center justify-between relative z-10">
          <motion.a
            href="#home"
            onClick={(e) => { e.preventDefault(); handleNav('#home') }}
            className="flex items-center gap-2 relative z-50 w-44"
            whileHover={{ opacity: 0.85 }}
          >
            <span className="font-display font-black text-xl md:text-2xl tracking-tight text-[var(--text-primary)] flex items-center">
              {brandName}
              {brandSuffix && (
                <span className="text-[10px] md:text-xs font-mono font-bold text-[var(--primary)] bg-[var(--primary)]/10 px-1.5 py-0.5 rounded-md ml-1 translate-y-[-2px]">
                  {brandSuffix}
                </span>
              )}
            </span>
          </motion.a>

          <div className="hidden lg:flex items-center justify-center flex-1">
            <div className={`flex items-center gap-0.5 px-2 py-1.5 rounded-full transition-all duration-500 ${
              scrolled ? 'bg-[var(--glass-bg)] border border-[var(--glass-border)] shadow-lg' : 'bg-transparent'
            }`}>
              {navLinks.map((link) => {
                const id = link.href.slice(1)
                const isActive = active === id
                return (
                  <button
                    key={link.label}
                    onClick={() => handleNav(link.href)}
                    className={`relative px-3.5 py-2 text-sm font-medium rounded-full transition-colors duration-300 ${
                      isActive ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="nav-active-bg"
                        className="absolute inset-0 bg-[var(--primary)]/10 border border-[var(--primary)]/20 rounded-full"
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      />
                    )}
                    <span className="relative z-10">{link.label}</span>
                    {isActive && (
                      <motion.div
                        layoutId="nav-active-dot"
                        className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-[var(--primary)] rounded-full shadow-[0_0_8px_var(--primary)]"
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      />
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="hidden lg:flex items-center justify-end gap-2.5 shrink-0 relative z-50">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label="Open quick command menu"
              title="Quick Navigation (Ctrl+K)"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[var(--glass-bg)] border border-[var(--glass-border)] text-xs font-mono text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--primary)]/40 transition-colors backdrop-blur-md"
            >
              <Command className="w-3.5 h-3.5 text-[var(--primary)]" />
              <span>K</span>
            </button>
            <ThemeToggleButton />
            <motion.button
              onClick={() => handleNav('#contact')}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className="bg-[var(--text-primary)] text-[var(--bg-primary)] hover:opacity-85 text-sm font-bold px-5 py-2.5 rounded-full transition-opacity whitespace-nowrap"
            >
              Hire Me
            </motion.button>
          </div>

          <div className="lg:hidden flex items-center justify-end gap-3 w-44 relative z-[60]">
            <ThemeToggleButton />
            <button
              type="button"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              className="p-2 -mr-2 rounded-full text-[var(--text-primary)]"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <motion.div animate={{ rotate: menuOpen ? 90 : 0 }} transition={{ duration: 0.3 }}>
                {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </motion.div>
            </button>
          </div>
        </div>
      </motion.nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            animate={{ opacity: 1, backdropFilter: 'blur(40px)' }}
            exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-40 bg-[var(--bg-primary)]/95 lg:hidden flex flex-col justify-center px-6"
          >
            <ul className="flex flex-col gap-5 w-full max-w-sm mx-auto">
              {navLinks.map((link, i) => {
                const isActive = active === link.href.slice(1)
                return (
                  <motion.li
                    key={link.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: i * 0.04, duration: 0.35 }}
                  >
                    <button
                      onClick={() => handleNav(link.href)}
                      className={`w-full flex items-center justify-between text-2xl font-display font-bold transition-colors ${
                        isActive ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {link.label}
                      {isActive && (
                        <motion.div
                          layoutId="mobile-active-dot"
                          className="w-2 h-2 rounded-full bg-[var(--primary)] shadow-[0_0_10px_var(--primary)]"
                        />
                      )}
                    </button>
                  </motion.li>
                )
              })}

              <motion.li
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: navLinks.length * 0.04, duration: 0.35 }}
                className="mt-4 pt-6 border-t border-[var(--border)] space-y-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
                    setCmdOpen(true)
                  }}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-full border border-[var(--border)] bg-[var(--bg-secondary)] text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--primary)]/40 transition-colors"
                >
                  <Command className="w-4 h-4 text-[var(--primary)]" />
                  <span>Quick Search</span>
                </button>
                <button
                  onClick={() => handleNav('#contact')}
                  className="w-full bg-[var(--text-primary)] text-[var(--bg-primary)] hover:opacity-85 text-lg font-bold py-4 rounded-full transition-opacity"
                >
                  Hire Me
                </button>
              </motion.li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      <CommandMenu
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        settings={settings}
        hero={hero}
        projects={projects}
        skills={skills}
        blogs={blogs}
      />
    </>
  )
}
