import { lazy, Suspense, useEffect, useState, useRef, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Download, ArrowRight, Eye, Mail, Play, Pause, Link as LinkIcon, Smartphone, Volume2, VolumeX, Loader2, MapPin } from 'lucide-react'
import { fetchHero, fetchSocialLinks, trackEvent } from '../api'

const ResumeModal = lazy(() => import('./ui/ResumeModal'))

const GithubIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
  </svg>
)
const LinkedinIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
)
const TwitterIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
  </svg>
)

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.12 } },
}
const fadeUpVariant = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
}

const DEFAULT_METRICS = [
  { value: '3', label: 'Tech Internships' },
  { value: '2', label: 'Live SaaS & Play Store Apps' },
  { value: '35%', label: 'Faster Load Times' },
  { value: '4-Intern', label: 'Scrum Team Lead' },
]

const DEFAULT_SOCIALS = [
  { platform: 'github', url: 'https://github.com/mohammedfuzaila' },
  { platform: 'linkedin', url: 'https://www.linkedin.com/in/anaikar-mohammed-fuzail-6738462a4' },
  { platform: 'mail', url: 'mailto:anaikarmohammedfuzail57@gmail.com' },
]

function VideoPlaceholder() {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[var(--bg-secondary)]/80 gap-5 select-none">
      <div className="relative flex items-center justify-center w-20 h-20">
        <div className="absolute inset-0 rounded-full border-2 border-[var(--primary)]/20 animate-ping motion-reduce:animate-none" style={{ animationDuration: '2s' }} />
        <div className="w-12 h-12 rounded-full bg-[var(--primary)]/10 border border-[var(--primary)]/30 flex items-center justify-center backdrop-blur-sm">
          <Loader2 className="w-5 h-5 text-[var(--primary)] animate-spin motion-reduce:animate-none" />
        </div>
      </div>
      <div className="text-center space-y-1 px-6">
        <p className="text-[var(--text-primary)] text-sm font-semibold tracking-wide">Loading intro video…</p>
      </div>
    </div>
  )
}

function normalizeSocialUrl(social) {
  const isPhone = social.platform?.toLowerCase().includes('phone')
  let href = social.url || ''
  if (isPhone) {
    if (href.startsWith('https://phone.local/')) {
      href = `tel:${decodeURIComponent(href.replace('https://phone.local/', ''))}`
    } else if (href && !href.startsWith('tel:')) {
      href = `tel:${href}`
    }
  }
  return { href, isPhone }
}

export default function HeroSection({ loaded, initialHero, initialSocials }) {
  const videoRef = useRef(null)

  const [fetchedHero, setFetchedHero] = useState(null)
  const [fetchedSocials, setFetchedSocials] = useState(null)
  const [standaloneLoaded, setStandaloneLoaded] = useState(false)
  const [currentRoleIndex, setCurrentRoleIndex] = useState(0)

  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(true)
  const isMutedRef = useRef(true)
  const autoPlayedSrcRef = useRef(null)
  const userPausedRef = useRef(false)
  const needsInteractionUnmuteRef = useRef(false)
  const probingAutoPlayRef = useRef(false)
  const [showResumePreview, setShowResumePreview] = useState(false)

  useEffect(() => {
    if (loaded !== undefined) return
    Promise.allSettled([fetchHero(), fetchSocialLinks()]).then(([hRes, sRes]) => {
      if (hRes.status === 'fulfilled' && hRes.value.data) setFetchedHero(hRes.value.data)
      if (sRes.status === 'fulfilled') setFetchedSocials(sRes.value.data?.results || sRes.value.data || [])
      setStandaloneLoaded(true)
    })
  }, [loaded])

  const heroLoaded = loaded !== undefined ? loaded : standaloneLoaded
  const heroData = initialHero ?? fetchedHero
  const socials = (initialSocials && initialSocials.length > 0) ? initialSocials : (fetchedSocials || [])

  const currentRoles =
    heroData?.tagline && heroData.tagline.includes('&')
      ? heroData.tagline.split('&').map((r) => r.trim())
      : ['Software Engineer', 'Python Full Stack Developer', 'AI QA & Playwright MCP Lead']

  useEffect(() => {
    const id = setInterval(() => setCurrentRoleIndex((p) => (p + 1) % currentRoles.length), 3800)
    return () => clearInterval(id)
  }, [currentRoles.length])

  const resumeUrl = heroData?.resume_file_url || '/resume.pdf'

  const videoSrc = heroLoaded ? (heroData?.video_file_url || '/intro.mp4') : null

  useEffect(() => {
    const unlockSoundOnFirstInteraction = (e) => {
      if (!needsInteractionUnmuteRef.current) return
      if (e.target instanceof Element && e.target.closest('[data-video-control]')) return
      const vid = videoRef.current
      if (!vid || vid.ended || vid.paused) return
      needsInteractionUnmuteRef.current = false
      vid.muted = false
      isMutedRef.current = false
      setIsMuted(false)
    }

    window.addEventListener('pointerdown', unlockSoundOnFirstInteraction, { capture: true })
    window.addEventListener('keydown', unlockSoundOnFirstInteraction, { capture: true })
    return () => {
      window.removeEventListener('pointerdown', unlockSoundOnFirstInteraction, { capture: true })
      window.removeEventListener('keydown', unlockSoundOnFirstInteraction, { capture: true })
    }
  }, [])

  const attemptAutoPlay = useCallback(
    (vid) => {
      if (!vid || !videoSrc || userPausedRef.current) return
      if (autoPlayedSrcRef.current === videoSrc) return
      autoPlayedSrcRef.current = videoSrc

      probingAutoPlayRef.current = true
      vid.muted = false
      const playPromise = vid.play()
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            probingAutoPlayRef.current = false
            if (videoRef.current !== vid || userPausedRef.current) return
            needsInteractionUnmuteRef.current = false
            isMutedRef.current = false
            setIsMuted(false)
            setIsPlaying(true)
          })
          .catch(() => {
            vid.muted = true
            probingAutoPlayRef.current = false
            if (videoRef.current !== vid || userPausedRef.current) return
            isMutedRef.current = true
            needsInteractionUnmuteRef.current = true
            setIsMuted(true)
            vid.play()
              .then(() => {
                if (videoRef.current === vid) setIsPlaying(true)
              })
              .catch(() => {
                if (videoRef.current === vid) setIsPlaying(false)
              })
          })
      } else {
        probingAutoPlayRef.current = false
      }
    },
    [videoSrc]
  )

  const handleVideoRef = useCallback(
    (node) => {
      videoRef.current = node
      if (!node) return
      node.muted = isMutedRef.current
      if (node.readyState >= 2) {
        attemptAutoPlay(node)
      }
    },
    [attemptAutoPlay]
  )

  const handleCanPlay = useCallback(
    (e) => {
      attemptAutoPlay(e.currentTarget)
    },
    [attemptAutoPlay]
  )

  const togglePlay = useCallback(() => {
    const vid = videoRef.current
    if (!vid) return
    if (vid.paused || vid.ended) {
      if (vid.ended) vid.currentTime = 0
      userPausedRef.current = false
      setIsPlaying(true)
      vid.play().catch(() => setIsPlaying(false))
    } else {
      userPausedRef.current = true
      needsInteractionUnmuteRef.current = false
      vid.pause()
      setIsPlaying(false)
    }
  }, [])

  const toggleMute = useCallback((e) => {
    e.stopPropagation()
    const vid = videoRef.current
    if (!vid) return
    needsInteractionUnmuteRef.current = false
    const nextMuted = !vid.muted
    vid.muted = nextMuted
    isMutedRef.current = nextMuted
    setIsMuted(nextMuted)
    if (!nextMuted && (vid.paused || vid.ended)) {
      if (vid.ended) vid.currentTime = 0
      userPausedRef.current = false
      vid.play().then(() => setIsPlaying(true)).catch(() => {})
    }
  }, [])

  const handlePlayButtonClick = useCallback((e) => {
    e.stopPropagation()
    togglePlay()
  }, [togglePlay])

  const getSocialIcon = (platform) => {
    const p = (platform || '').toLowerCase()
    if (p.includes('github')) return GithubIcon
    if (p.includes('linkedin')) return LinkedinIcon
    if (p.includes('twitter') || p.includes('x')) return TwitterIcon
    if (p.includes('mail') || p.includes('email')) return Mail
    if (p.includes('phone') || p.includes('mobile') || p.includes('call') || p.includes('whatsapp')) return Smartphone
    return LinkIcon
  }

  const displayedSocials = socials.length > 0 ? socials : DEFAULT_SOCIALS
  const metrics = Array.isArray(heroData?.impact_metrics) && heroData.impact_metrics.length > 0
    ? heroData.impact_metrics
    : DEFAULT_METRICS

  return (
    <section
      id="home"
      className="relative w-full min-h-[100dvh] pt-[96px] pb-16 overflow-hidden flex items-center z-0 isolate"
    >
      <div className="section-container relative z-10 w-full px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
          {/* ── LEFT SIDE ── */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="lg:col-span-7 order-last lg:order-first flex flex-col justify-center items-start space-y-6 w-full"
          >
            {heroData?.show_open_to_work !== false && (
              <motion.div variants={fadeUpVariant} className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-[var(--success-color)]/30 bg-[var(--success-color)]/10 backdrop-blur-md">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--success-color)] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--success-color)]" />
                  </span>
                  <span className="text-xs sm:text-sm font-medium text-[var(--text-primary)]">
                    {heroData?.badge_text || 'Software Engineer · Open to Full-Time Roles'}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-secondary)]/70 text-xs font-mono text-[var(--text-secondary)]">
                  <MapPin className="w-3.5 h-3.5 text-[var(--primary)]" />
                  {heroData?.location || 'Bengaluru, India'}
                </span>
              </motion.div>
            )}

            <div className="space-y-3 w-full">
              <motion.h1 variants={fadeUpVariant} className="text-4xl sm:text-5xl lg:text-6xl font-black font-display tracking-[-0.03em] leading-[1.06]">
                <span className="text-[var(--text-primary)]">
                  {heroData?.name || 'Anaikar Mohammed Fuzail'}
                </span>
              </motion.h1>

              <motion.div
                variants={fadeUpVariant}
                className="min-h-[2.75rem] sm:min-h-[3.25rem] flex items-center relative border-l-4 border-[var(--primary)] pl-4 bg-gradient-to-r from-[var(--primary)]/10 to-transparent rounded-r-xl"
              >
                <AnimatePresence mode="wait">
                  <motion.h2
                    key={currentRoleIndex}
                    initial={{ y: 24, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -24, opacity: 0 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="font-display font-bold text-xl sm:text-2xl lg:text-3xl bg-gradient-to-r from-[var(--primary)] via-[var(--accent-teal)] to-[var(--accent-violet)] text-transparent bg-clip-text tracking-tight py-1"
                  >
                    {currentRoles[currentRoleIndex]}
                  </motion.h2>
                </AnimatePresence>
              </motion.div>

              <motion.p variants={fadeUpVariant} className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-2xl">
                {heroData?.subtitle ||
                  'Python Full Stack Developer and intern team lead building, testing, and deploying scalable web and mobile SaaS applications with Django, FastAPI, React.js, Capacitor, and AI-driven Playwright MCP automation.'}
              </motion.p>
            </div>

            <motion.div variants={fadeUpVariant} className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 w-full sm:w-auto pt-1">
              <motion.a
                href={resumeUrl}
                download="Anaikar_Mohammed_Fuzail_Resume.pdf"
                target="_blank"
                rel="noreferrer"
                onClick={() => trackEvent('resume_download', 'hero_cta')}
                className="btn-primary w-full sm:w-auto group"
              >
                <Download className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform" />
                <span>{heroData?.cta_secondary_text || 'Download Resume'}</span>
              </motion.a>
              <button
                type="button"
                onClick={() => {
                  trackEvent('resume_preview', 'hero_cta')
                  setShowResumePreview(true)
                }}
                className="btn-ghost w-full sm:w-auto border border-[var(--border)] hover:border-[var(--primary)]/40 group"
              >
                <Eye className="w-4 h-4 text-[var(--primary)] group-hover:scale-110 transition-transform" />
                <span>Preview CV</span>
              </button>
              <motion.a href="#projects" className="btn-secondary w-full sm:w-auto group">
                <span>{heroData?.cta_primary_text || 'Explore Projects'}</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform text-[var(--primary)]" />
              </motion.a>
            </motion.div>

            <motion.div variants={fadeUpVariant} className="flex flex-wrap items-center gap-3 pt-1">
              {displayedSocials.map((social, i) => {
                const IconComp = getSocialIcon(social.platform)
                const { href, isPhone } = normalizeSocialUrl(social)
                return (
                  <motion.a
                    key={social.id || i}
                    href={href}
                    target={isPhone ? undefined : '_blank'}
                    rel={isPhone ? undefined : 'noreferrer'}
                    aria-label={social.platform}
                    whileHover={{ scale: 1.08, y: -2 }}
                    className="w-11 h-11 flex items-center justify-center rounded-xl bg-[var(--bg-secondary)]/80 border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--primary)] hover:border-[var(--primary)]/50 transition-all duration-300"
                  >
                    <IconComp className="w-5 h-5" />
                  </motion.a>
                )
              })}
            </motion.div>
          </motion.div>

          {/* ── RIGHT SIDE: VIDEO SHOWCASE ── */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
            className="lg:col-span-5 order-first lg:order-last relative w-full aspect-[4/5] sm:aspect-video lg:aspect-[4/3] flex items-center justify-center group cursor-pointer"
            onClick={videoSrc ? togglePlay : undefined}
          >
            <div className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-r from-[var(--primary)] via-[var(--accent-violet)] to-[var(--accent-teal)] opacity-10 blur-3xl transition-opacity duration-700 group-hover:opacity-25 pointer-events-none z-0" />
            <div className="relative w-full h-full rounded-[2rem] overflow-hidden bg-[var(--bg-secondary)]/70 z-10 border border-[var(--border)] group-hover:border-[var(--primary)]/40 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.5)] backdrop-blur-2xl transition-all duration-500">
              <AnimatePresence mode="wait">
                {!videoSrc ? (
                  <motion.div key="placeholder" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0">
                    <VideoPlaceholder />
                  </motion.div>
                ) : (
                  <motion.div key="video" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0">
                    <video
                      ref={handleVideoRef}
                      key={videoSrc}
                      src={videoSrc}
                      poster={heroData?.profile_image_url || undefined}
                      muted={isMuted}
                      playsInline
                      preload="auto"
                      onCanPlay={handleCanPlay}
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                      onEnded={() => {
                        needsInteractionUnmuteRef.current = false
                        userPausedRef.current = true
                        setIsPlaying(false)
                      }}
                      onVolumeChange={(e) => {
                        if (probingAutoPlayRef.current) return
                        const muted = e.currentTarget.muted
                        isMutedRef.current = muted
                        setIsMuted(muted)
                      }}
                      className="w-full h-full object-cover"
                      style={{ pointerEvents: 'none', transform: 'translateZ(0)' }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="absolute inset-0 shadow-[inset_0_0_50px_rgba(0,0,0,0.65)] pointer-events-none z-10" />

              {videoSrc && isMuted && (
                <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-20 pointer-events-none inline-flex items-center gap-2 px-2.5 sm:px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-[10px] sm:text-[11px] font-mono !text-white/95">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] animate-pulse" />
                  <span>Intro Video · Tap sound</span>
                </div>
              )}

              {videoSrc && (
                <div data-video-control="true" className="absolute bottom-4 right-4 z-30 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? 'Unmute intro video' : 'Mute intro video'}
                    title={isMuted ? 'Tap to unmute' : 'Mute'}
                    className={`backdrop-blur-md text-white rounded-full p-3 border shadow-lg transition-all duration-300 hover:scale-105 flex items-center justify-center ${
                      isMuted
                        ? 'bg-rose-500/80 hover:bg-rose-600 border-rose-400/50'
                        : 'bg-black/55 hover:bg-[var(--primary)] border-white/20'
                    }`}
                  >
                    {isMuted ? <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" /> : <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />}
                  </button>

                  <button
                    type="button"
                    onClick={handlePlayButtonClick}
                    aria-label={isPlaying ? 'Pause intro video' : 'Play intro video'}
                    title={isPlaying ? 'Pause' : 'Play'}
                    className="bg-black/55 hover:bg-[var(--primary)] backdrop-blur-md text-white rounded-full p-3 border border-white/20 shadow-lg transition-all duration-300 hover:scale-105 flex items-center justify-center"
                  >
                    {isPlaying ? <Pause className="w-4 h-4 sm:w-5 sm:h-5" /> : <Play className="w-4 h-4 sm:w-5 sm:h-5 ml-0.5" />}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* ── IMPACT METRICS BAR ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className="glass-card rounded-2xl overflow-hidden grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-[var(--border)] backdrop-blur-md"
        >
          {metrics.map((m, idx) => (
            <div
              key={`${m.label}-${idx}`}
              className="px-6 py-4 flex flex-col justify-center hover:bg-[var(--primary)]/[0.04] transition-colors"
            >
              <div className="font-display text-2xl sm:text-3xl font-black gradient-text leading-none tabular-nums">
                {m.value}
              </div>
              <div className="text-xs sm:text-sm text-[var(--text-secondary)] font-medium mt-1.5">
                {m.label}
              </div>
            </div>
          ))}
        </motion.div>
      </div>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {showResumePreview && (
              <Suspense fallback={null}>
                <ResumeModal
                  onClose={() => setShowResumePreview(false)}
                  resumeUrl={resumeUrl}
                  heroData={heroData}
                />
              </Suspense>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  )
}
