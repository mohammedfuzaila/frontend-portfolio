import { useEffect } from 'react'
import { motion, useMotionValue, useSpring, useMotionTemplate } from 'framer-motion'
import { useTheme } from '../../context/ThemeContext'

/* ─── Light Mode Background ─────────────────────────────────────── */
function LightBackground({ mouseX, mouseY }) {
  const spotlightBackground = useMotionTemplate`radial-gradient(1000px circle at ${mouseX}px ${mouseY}px, rgba(56,189,248,0.1), transparent 80%)`
  const dotReveal = useMotionTemplate`radial-gradient(400px circle at ${mouseX}px ${mouseY}px, rgba(2,132,199,0.2), transparent 80%)`
  
  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none"
      style={{ background: '#FAFAFA' }}
    >
      <motion.div className="absolute inset-0 z-0" style={{ background: spotlightBackground }} />
      
      {/* Soft Base Dot Grid */}
      <div 
        className="absolute inset-0 z-[1]"
        style={{
          backgroundImage: 'radial-gradient(rgba(0, 0, 0, 0.05) 1.5px, transparent 1.5px)',
          backgroundSize: '24px 24px'
        }}
      />

      {/* Illuminated Dot Grid on Mouse Hover */}
      <motion.div 
        className="absolute inset-0 z-[2]"
        style={{
          backgroundImage: 'radial-gradient(rgba(2, 132, 199, 0.4) 1.5px, transparent 1.5px)',
          backgroundSize: '24px 24px',
          maskImage: dotReveal,
          WebkitMaskImage: dotReveal
        }}
      />

      {/* Soft noise layer */}
      <div className="absolute inset-0 opacity-[0.02] z-[3] mix-blend-multiply" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E")' }} />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(250,250,250,0.8)_100%)] z-[4]" />
    </div>
  )
}

/* ─── Dark Mode Background (High-End Tech Grid) ─────────────────────── */
function DarkBackground({ mouseX, mouseY }) {
  const spotlightBackground = useMotionTemplate`radial-gradient(1000px circle at ${mouseX}px ${mouseY}px, rgba(2, 132, 199, 0.12), transparent 80%)`
  const gridReveal = useMotionTemplate`radial-gradient(500px circle at ${mouseX}px ${mouseY}px, rgba(255,255,255,1), transparent 80%)`

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none"
      style={{ background: '#030712' }} // Deep slate-950
    >
      <motion.div className="absolute inset-0 z-0" style={{ background: spotlightBackground }} />
      
      {/* Base ambient grid */}
      <div 
        className="absolute inset-0 z-[1] opacity-20"
        style={{
          backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.07) 1px, transparent 1px)',
          backgroundSize: '4rem 4rem',
          maskImage: 'linear-gradient(to bottom, transparent, black 15%, black 85%, transparent)',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 15%, black 85%, transparent)'
        }}
      />

      {/* Grid Reveal on Mouse Hover (Technology Effect) */}
      <motion.div 
        className="absolute inset-0 z-[2]"
        style={{
          backgroundImage: 'linear-gradient(rgba(56, 189, 248, 0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.5) 1px, transparent 1px)',
          backgroundSize: '4rem 4rem',
          maskImage: gridReveal,
          WebkitMaskImage: gridReveal
        }}
      />
      
      {/* Ambient gradient meshes */}
      <div
        className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] opacity-20"
        style={{
          background: 'radial-gradient(circle, rgba(56, 189, 248, 0.3) 0%, transparent 70%)',
          filter: 'blur(100px)'
        }}
      />
      <div
        className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] opacity-[0.15]"
        style={{
          background: 'radial-gradient(circle, rgba(2, 132, 199, 0.4) 0%, transparent 70%)',
          filter: 'blur(100px)'
        }}
      />
      
      {/* Noise / Grain layer */}
      <div className="absolute inset-0 opacity-[0.025] z-[3] mix-blend-overlay" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E")' }} />
      
      {/* Dark vignette to center focus */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,rgba(3,7,18,0.9)_100%)] z-[4]" />
    </div>
  )
}

/* ─── Main export ───────────────────────────────────────────────── */
export default function GlobalBackground() {
  const { theme } = useTheme()
  
  const mouseXRaw = useMotionValue(0)
  const mouseYRaw = useMotionValue(0)
  const mouseX = useSpring(mouseXRaw, { stiffness: 50, damping: 20 })
  const mouseY = useSpring(mouseYRaw, { stiffness: 50, damping: 20 })

  useEffect(() => {
    // Only track mouse movement on desktop when reduced motion is not preferred
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (window.innerWidth < 768 || reducedMotion) {
      mouseXRaw.set(window.innerWidth / 2)
      mouseYRaw.set(window.innerHeight / 2)
      return
    }

    const handleMouseMove = (e) => {
      mouseXRaw.set(e.clientX)
      mouseYRaw.set(e.clientY)
    }
    // Initialize in the center
    mouseXRaw.set(window.innerWidth / 2)
    mouseYRaw.set(window.innerHeight / 2)
    
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [mouseXRaw, mouseYRaw])

  return theme === 'light' ? <LightBackground mouseX={mouseX} mouseY={mouseY} /> : <DarkBackground mouseX={mouseX} mouseY={mouseY} />
}
