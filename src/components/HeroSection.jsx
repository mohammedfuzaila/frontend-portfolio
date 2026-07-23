import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { Download, ArrowRight, Mail, Play, Pause, X, Link, Smartphone, Volume2, VolumeX } from 'lucide-react';
import { fetchHero, fetchSocialLinks } from '../api';

const GithubIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
  </svg>
);

const LinkedinIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

const TwitterIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
  </svg>
);

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 }
  }
};

const fadeUpVariant = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
};

const slideRightVariant = {
  hidden: { opacity: 0, x: -30 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
};

export default function HeroSection({ backendOnline }) {
  const videoRef = useRef(null);
  const [isMuted, setIsMuted] = useState(false); // Start unmuted to attempt autoplay with sound
  const [isPlaying, setIsPlaying] = useState(true);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [currentRoleIndex, setCurrentRoleIndex] = useState(0);
  const [heroData, setHeroData] = useState(null);
  const [socials, setSocials] = useState([]);

  const { scrollY } = useScroll();
  const parallaxBg = useTransform(scrollY, [0, 1000], [0, 200]);
  const heroOpacity = useTransform(scrollY, [0, 600], [1, 0]);

  useEffect(() => {
    fetchHero()
      .then(({ data }) => {
        if (data) setHeroData(data);
      })
      .catch(() => {});
      
    fetchSocialLinks()
      .then(({ data }) => {
        setSocials(data?.results || data || []);
      })
      .catch(() => {});
  }, []);
  
  const getSocialIcon = (platform) => {
    const p = (platform || '').toLowerCase();
    if (p.includes('github')) return GithubIcon;
    if (p.includes('linkedin')) return LinkedinIcon;
    if (p.includes('twitter') || p.includes('x')) return TwitterIcon;
    if (p.includes('mail') || p.includes('email')) return Mail;
    if (p.includes('phone') || p.includes('mobile') || p.includes('call') || p.includes('whatsapp')) return Smartphone;
    return Link;
  };

  const currentRoles = heroData?.tagline && heroData.tagline.includes('&')
    ? heroData.tagline.split('&').map(role => role.trim()) 
    : [
        'Full Stack Python Developer', 
        'Agentic AI Engineer', 
        'Reactjs and Python (Django) Expert'
      ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentRoleIndex((prev) => (prev + 1) % currentRoles.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [currentRoles.length]);

  useEffect(() => {
    // Attempt to play with sound on load
    if (videoRef.current) {
      videoRef.current.muted = false;
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Browser blocked autoplay with sound, fallback to muted
          if (videoRef.current) {
            videoRef.current.muted = true;
            setIsMuted(true);
            videoRef.current.play().catch(() => {});
          }
        });
      }
    }
  }, []);

  useEffect(() => {
    const handleInteraction = () => {
      if (!hasInteracted) {
        setHasInteracted(true);
        setIsMuted(false);
        if (videoRef.current) {
          videoRef.current.muted = false;
        }
      }
    };
    window.addEventListener('click', handleInteraction, { once: true });
    window.addEventListener('scroll', handleInteraction, { once: true });
    window.addEventListener('touchstart', handleInteraction, { once: true });
    window.addEventListener('keydown', handleInteraction, { once: true });
    return () => {
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('scroll', handleInteraction);
      window.removeEventListener('touchstart', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
    };
  }, [hasInteracted]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const handleVideoEnded = () => {
    setIsPlaying(false);
  };

  return (
    <section 
      id="home" 
      className="relative w-full min-h-[100dvh] pt-[90px] pb-20 overflow-hidden flex items-center z-0 isolate"
    >

      {/* =========================================
          TWO-COLUMN GRID CONTENT
      ========================================= */}
      <div className="section-container relative z-10 w-full grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center h-full pt-8 lg:pt-0 px-4 sm:px-6 lg:px-8">
        
        {/* --- LEFT SIDE: CONTENT --- */}
        <motion.div 
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="order-last lg:order-first flex flex-col justify-center items-start space-y-8 max-w-xl mx-auto lg:mx-0 w-full relative"
        >
          <div className="absolute -inset-10 opacity-[0.03] z-[-1] pointer-events-none bg-[radial-gradient(ellipse_at_center,_white_10%,_transparent_70%)]" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.2) 1px, transparent 1px)', backgroundSize: '24px 24px' }} />

          {heroData?.show_open_to_work !== false && (
            <motion.div variants={slideRightVariant} className="relative group cursor-default">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-[var(--success-color)] to-transparent opacity-20 rounded-full blur group-hover:opacity-40 transition duration-500"></div>
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="relative inline-flex items-center gap-3 px-4 py-2 rounded-full border border-[var(--success-color)]/30 bg-[var(--success-color)]/10 backdrop-blur-md"
              >
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--success-color)] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[var(--success-color)] shadow-[0_0_10px_var(--success-color)]"></span>
                </span>
                <span className="text-sm font-medium text-white tracking-wide">Available for Full-Time Opportunities</span>
              </motion.div>
            </motion.div>
          )}

          <div className="space-y-4 w-full">
            <motion.h1 variants={fadeUpVariant} className="text-3xl sm:text-4xl lg:text-5xl font-black font-display tracking-tight leading-[1.2] pb-1">
              <span className="bg-gradient-to-br from-white via-slate-200 to-slate-500 text-transparent bg-clip-text drop-shadow-lg">
                {heroData?.name || 'Anaikar Mohammed Fuzail'}
              </span>
            </motion.h1>
            
            <motion.div variants={fadeUpVariant} className="min-h-[3rem] sm:min-h-[3.5rem] lg:min-h-[4rem] flex items-center relative border-l-4 border-[var(--primary)] pl-5 bg-gradient-to-r from-[var(--primary)]/10 to-transparent rounded-r-xl">
              <AnimatePresence mode="wait">
                <motion.h2 
                  key={currentRoleIndex}
                  initial={{ y: 40, opacity: 0, rotateX: -90, transformOrigin: "bottom" }}
                  animate={{ y: 0, opacity: 1, rotateX: 0, transformOrigin: "bottom" }}
                  exit={{ y: -40, opacity: 0, rotateX: 90, transformOrigin: "top" }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformPerspective: 1000 }}
                  className={`font-bold bg-gradient-to-r from-[var(--primary)] via-[var(--accent-teal)] to-white text-transparent bg-clip-text tracking-tight py-2 ${
                    currentRoles[currentRoleIndex]?.length > 25 
                      ? 'text-xl sm:text-2xl lg:text-[1.75rem] leading-tight whitespace-normal break-words pr-4' 
                      : 'text-2xl sm:text-3xl lg:text-[2.5rem] leading-none whitespace-nowrap'
                  }`}
                >
                  {currentRoles[currentRoleIndex]}
                </motion.h2>
              </AnimatePresence>
            </motion.div>
            
            <motion.p variants={fadeUpVariant} className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-lg font-light">
              {heroData?.subtitle ? (
                <span className="opacity-90">{heroData.subtitle}</span>
              ) : (
                <>I build modern, scalable, and <strong className="text-white font-medium">AI-powered digital experiences</strong> that combine beautiful design, high-performance engineering, and intelligent automation. Passionate about solving real-world problems with <strong className="text-[var(--primary)] font-medium">exceptional user experiences.</strong></>
              )}
            </motion.p>
          </div>

          <motion.div variants={fadeUpVariant} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 sm:gap-6 w-full sm:w-auto pt-4">
            <motion.a 
              href={heroData?.resume_file_url || "/resume.pdf"}
              download
              target="_blank"
              rel="noreferrer"
              className="btn-primary w-full sm:w-auto group"
            >
              <Download className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform" />
              <span>{heroData?.cta_secondary_text || 'Download Resume'}</span>
            </motion.a>

            <motion.a 
              href="#projects"
              className="btn-secondary w-full sm:w-auto group"
            >
              <span>{heroData?.cta_primary_text || 'Explore Portfolio'}</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform text-[var(--primary)] group-hover:text-white" />
            </motion.a>
          </motion.div>

          <motion.div variants={fadeUpVariant} className="flex flex-wrap items-center justify-center sm:justify-start gap-4 sm:gap-4 pt-6 sm:pt-4 w-full">
            {socials.length > 0 ? socials.map((social) => {
              const IconComp = getSocialIcon(social.platform);
              return (
                <motion.a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noreferrer"
                  whileHover={{ scale: 1.10, y: -2 }}
                  className="relative w-12 h-12 sm:w-12 sm:h-12 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 text-[var(--text-secondary)] hover:text-white hover:border-[var(--primary)]/50 hover:bg-[var(--primary)]/20 transition-all duration-300 backdrop-blur-md group"
                >
                  <div className="absolute inset-0 rounded-xl bg-[var(--primary)] opacity-0 group-hover:opacity-20 blur-md transition-opacity" />
                  <IconComp className="w-5 h-5 sm:w-5 sm:h-5 relative z-10" />
                </motion.a>
              );
            }) : (
              // Fallback if no socials in admin yet
              [
                { platform: 'github', url: 'https://github.com/fuzail' },
                { platform: 'linkedin', url: 'https://linkedin.com/in/fuzail' },
                { platform: 'mail', url: 'mailto:contact@example.com' },
                { platform: 'twitter', url: 'https://twitter.com/fuzail' }
              ].map((social, i) => {
                const IconComp = getSocialIcon(social.platform);
                return (
                  <motion.a
                    key={i}
                    href={social.url}
                    target="_blank"
                    rel="noreferrer"
                    whileHover={{ scale: 1.10, y: -2 }}
                    className="relative w-12 h-12 sm:w-12 sm:h-12 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 text-[var(--text-secondary)] hover:text-white hover:border-[var(--primary)]/50 hover:bg-[var(--primary)]/20 transition-all duration-300 backdrop-blur-md group"
                  >
                    <div className="absolute inset-0 rounded-xl bg-[var(--primary)] opacity-0 group-hover:opacity-20 blur-md transition-opacity" />
                    <IconComp className="w-5 h-5 sm:w-5 sm:h-5 relative z-10" />
                  </motion.a>
                );
              })
            )}
          </motion.div>
        </motion.div>

        {/* --- RIGHT SIDE: VIDEO CENTERPIECE --- */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, rotateY: 10 }}
          animate={{ opacity: 1, scale: 1, rotateY: 0 }}
          transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
          className="order-first lg:order-last relative w-full aspect-[4/5] sm:aspect-video lg:aspect-[4/3] xl:aspect-video flex items-center justify-center group perspective-[1000px] cursor-pointer"
          onClick={togglePlay}
        >
          <div className="absolute -inset-4 sm:-inset-6 rounded-[2.5rem] sm:rounded-[3.5rem] bg-gradient-to-r from-[var(--primary)] via-[var(--accent-violet)] to-[var(--accent-teal)] opacity-10 blur-3xl transition-opacity duration-1000 group-hover:opacity-30 animate-pulse-slow pointer-events-none z-0" />

          <div className="absolute -top-3 -left-3 w-10 h-10 border-t-[3px] border-l-[3px] border-[var(--primary)]/60 rounded-tl-xl pointer-events-none z-20 transition-all duration-500 group-hover:-top-5 group-hover:-left-5" />
          <div className="absolute -bottom-3 -right-3 w-10 h-10 border-b-[3px] border-r-[3px] border-[var(--accent-teal)]/60 rounded-br-xl pointer-events-none z-20 transition-all duration-500 group-hover:-bottom-5 group-hover:-right-5" />
          
          <div className="absolute top-10 -right-6 flex items-center z-20 hidden md:flex pointer-events-none">
            <div className="w-6 h-[1px] bg-[var(--primary)]/40" />
            <div className="w-2 h-2 rounded-full bg-[var(--primary)] shadow-[0_0_10px_var(--primary)]" />
          </div>

          <div className="absolute bottom-10 -left-6 flex items-center z-20 hidden md:flex pointer-events-none">
            <div className="w-2 h-2 rounded-full bg-[var(--accent-teal)] shadow-[0_0_10px_var(--accent-teal)]" />
            <div className="w-6 h-[1px] bg-[var(--accent-teal)]/40" />
          </div>

          <motion.div 
            animate={{ y: [-15, 15] }}
            transition={{ duration: 6, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
            className="absolute top-1/4 -right-10 w-20 h-40 rounded-2xl border border-white/10 bg-[linear-gradient(135deg,rgba(255,255,255,0.1),rgba(255,255,255,0))] backdrop-blur-2xl z-0 hidden lg:block shadow-[0_8px_32px_rgba(0,0,0,0.3)]"
          />
          <motion.div 
            animate={{ y: [15, -15], rotate: [0, 5] }}
            transition={{ duration: 7, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
            className="absolute bottom-1/4 -left-10 w-28 h-28 rounded-full border border-white/10 bg-[linear-gradient(135deg,rgba(56,189,248,0.1),rgba(255,255,255,0))] backdrop-blur-2xl z-0 hidden lg:block flex items-center justify-center shadow-[0_8px_32px_rgba(0,0,0,0.3)]"
          >
            <div className="w-16 h-16 rounded-full border border-dashed border-[var(--primary)]/40 animate-[spin_15s_linear_infinite]" />
          </motion.div>

          <div 
            className="relative w-full h-full rounded-[2.5rem] overflow-hidden bg-[var(--bg-secondary)]/60 z-10
                       border border-white/10 group-hover:border-[var(--primary)]/40
                       shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5),_0_0_30px_rgba(0,144,224,0.15)] group-hover:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5),_0_0_50px_rgba(0,144,224,0.3)]
                       backdrop-blur-3xl transform-style-3d group-hover:rotate-y-[-2deg] transition-all duration-700 ease-out"
          >
            <motion.div 
              initial={{ x: '-150%', skewX: -25 }}
              animate={{ x: '250%' }}
              transition={{ duration: 4, repeat: Infinity, repeatDelay: 5, ease: 'easeInOut' }}
              className="absolute top-0 bottom-0 w-1/2 bg-gradient-to-r from-transparent via-white to-transparent opacity-[0.03] blur-2xl pointer-events-none z-20"
            />

            {/* Audio Controls Overlay (Small, Bottom-Right) */}
            <div className="absolute bottom-5 right-5 sm:bottom-6 sm:right-6 z-30 flex items-center gap-3">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  if (videoRef.current) {
                    const newMuted = !isMuted;
                    videoRef.current.muted = newMuted;
                    setIsMuted(newMuted);
                  }
                }}
                className={`backdrop-blur-md text-white rounded-full p-3 sm:p-4 border shadow-[0_4px_12px_rgba(0,0,0,0.3)] transition-all duration-500 hover:scale-110 relative group/mute flex items-center justify-center ${
                  isMuted 
                    ? 'bg-rose-500/80 hover:bg-rose-600 border-rose-400/50 hover:shadow-[0_0_20px_rgba(244,63,94,0.6)] animate-pulse' 
                    : 'bg-black/50 hover:bg-[var(--primary)] border-white/20 hover:border-white/50 hover:shadow-[0_0_20px_var(--primary)]'
                }`}
              >
                {isMuted && <div className="absolute inset-0 rounded-full border border-rose-400 opacity-100 animate-ping duration-1000" />}
                {isMuted ? <VolumeX className="w-5 h-5 sm:w-6 sm:h-6 relative z-10" /> : <Volume2 className="w-5 h-5 sm:w-6 sm:h-6 relative z-10" />}
              </button>

              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  togglePlay();
                }}
                className="bg-black/50 hover:bg-[var(--primary)] backdrop-blur-md text-white rounded-full p-3 sm:p-4 border border-white/20 hover:border-white/50 shadow-[0_4px_12px_rgba(0,0,0,0.3)] hover:shadow-[0_0_20px_var(--primary)] transition-all duration-500 hover:scale-110 relative group/btn flex items-center justify-center"
              >
                <div className="absolute inset-0 rounded-full border border-[var(--primary)] opacity-0 group-hover/btn:opacity-100 group-hover/btn:animate-ping duration-700" />
                {isPlaying ? <Pause className="w-5 h-5 sm:w-6 sm:h-6 relative z-10" /> : <Play className="w-5 h-5 sm:w-6 sm:h-6 ml-0.5 relative z-10" />}
              </button>
            </div>

            <video
              ref={videoRef}
              src={heroData?.video_file_url || "/intro.mp4"}
              autoPlay
              muted={isMuted}
              playsInline
              onEnded={handleVideoEnded}
              preload="metadata"
              className="w-full h-full object-cover transition-transform duration-[15s] ease-out md:group-hover:scale-[1.05] z-0"
              style={{ pointerEvents: 'none', transform: 'translateZ(0)' }}
            />
            
            <div className="absolute inset-0 shadow-[inset_0_0_60px_rgba(0,0,0,0.8)] pointer-events-none z-10" />
          </div>
        </motion.div>

      </div>
      
      <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-[var(--bg-primary)] to-transparent z-20 pointer-events-none" />
    </section>
  );
}
