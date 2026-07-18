import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, Code2, Sun, Moon } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'Contact', href: '#contact' },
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

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [active, setActive] = useState('home')

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 50)

      // Update active section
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
  }, [])

  const handleNav = (href) => {
    setMenuOpen(false)
    const id = href.slice(1)
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

const menuVariants = {
  closed: {
    clipPath: "circle(0px at calc(100% - 40px) 40px)",
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 40
    }
  },
  open: {
    clipPath: "circle(150vh at calc(100% - 40px) 40px)",
    transition: {
      type: "spring",
      stiffness: 30,
      restDelta: 2
    }
  }
};

  return (
    <>
      <motion.nav
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-700 w-full ${
          scrolled ? 'glass-nav py-3' : 'bg-transparent py-6'
        }`}
      >
        {/* Sleek Glowing Gradient Border (visible only on scroll) */}
        <div className={`absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[var(--primary)] to-transparent transition-opacity duration-700 ${scrolled ? 'opacity-40' : 'opacity-0'}`} />

        <div className="max-w-[1400px] mx-auto px-6 md:px-10 flex items-center justify-between relative z-10">
          
          {/* Logo (Left) */}
          <motion.a
            href="#home"
            onClick={(e) => { e.preventDefault(); handleNav('#home') }}
            className="flex items-center gap-2 relative z-50 w-48"
            whileHover={{ opacity: 0.8 }}
          >
            <span className="font-display font-black text-xl md:text-2xl tracking-tight text-[var(--text-primary)] flex items-center">
              fuzail<span className="text-[10px] md:text-xs font-mono font-bold text-[var(--primary)] bg-[var(--primary)]/10 px-1.5 py-0.5 rounded-md ml-1 translate-y-[-2px]">.script</span>
            </span>
          </motion.a>

          {/* Desktop Nav Dock (Center) */}
          <div className="hidden lg:flex items-center justify-center flex-1">
            <div className={`flex items-center gap-1 px-2 py-1.5 rounded-full transition-all duration-500 ${
              scrolled ? 'bg-white/5 border border-white/10 shadow-lg' : 'bg-transparent'
            }`}>
              {navLinks.map((link) => {
                const id = link.href.slice(1)
                const isActive = active === id
                return (
                  <button
                    key={link.label}
                    onClick={() => handleNav(link.href)}
                    className={`relative px-5 py-2 text-sm font-medium rounded-full transition-colors duration-300 ${
                      isActive ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="nav-active-bg"
                        className="absolute inset-0 bg-white/10 rounded-full"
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

          {/* CTA & Theme (Right) */}
          <div className="hidden lg:flex items-center justify-end gap-5 w-48 relative z-50">
            <ThemeToggleButton />
            <motion.button
              onClick={() => handleNav('#contact')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-[var(--text-primary)] text-[var(--bg-primary)] hover:opacity-80 text-sm font-bold px-6 py-2.5 rounded-full transition-opacity"
            >
              Hire Me
            </motion.button>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="lg:hidden flex items-center justify-end gap-3 w-48 relative z-[60]">
            <ThemeToggleButton />
            <button
              className="p-2 -mr-2 rounded-full text-white"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <motion.div animate={{ rotate: menuOpen ? 90 : 0 }} transition={{ duration: 0.3 }}>
                {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </motion.div>
            </button>
          </div>

        </div>
      </motion.nav>

      {/* Ultra-Modern Blur Fade Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            animate={{ opacity: 1, backdropFilter: 'blur(40px)' }}
            exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-40 bg-[var(--bg-primary)]/90 lg:hidden flex flex-col justify-center px-6"
          >
            <ul className="flex flex-col gap-8 w-full max-w-sm mx-auto">
              {navLinks.map((link, i) => {
                const isActive = active === link.href.slice(1)
                return (
                  <motion.li 
                    key={link.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: i * 0.05, duration: 0.4 }}
                  >
                    <button
                      onClick={() => handleNav(link.href)}
                      className={`w-full flex items-center justify-between text-3xl font-display font-bold transition-colors ${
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
                transition={{ delay: navLinks.length * 0.05, duration: 0.4 }}
                className="mt-4 pt-8 border-t border-[var(--border)]"
              >
                <button
                  onClick={() => handleNav('#contact')}
                  className="w-full bg-[var(--text-primary)] text-[var(--bg-primary)] hover:opacity-80 text-lg font-bold py-4 rounded-full transition-opacity"
                >
                  Hire Me
                </button>
              </motion.li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
