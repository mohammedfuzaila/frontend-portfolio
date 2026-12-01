import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Mail, Phone, MapPin, Send, CheckCircle, MessageSquareText, Sparkles, Copy, Check } from 'lucide-react'
import { FaGithub as Github, FaLinkedin as Linkedin, FaTwitter as Twitter } from 'react-icons/fa'
import { sendContact, fetchSocialLinks } from '../api'
import toast from 'react-hot-toast'

const iconMap = { github: Github, linkedin: Linkedin, twitter: Twitter, mail: Mail, phone: Phone }

export default function ContactSection({ settings, initialSocials }) {
  const [fetchedSocials, setFetchedSocials] = useState([])
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '', website: '' })
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [copiedEmail, setCopiedEmail] = useState(false)

  useEffect(() => {
    if (initialSocials) return
    fetchSocialLinks().then(({ data }) => setFetchedSocials(data?.results || data || [])).catch(() => {})
  }, [initialSocials])

  const socials = initialSocials || fetchedSocials
  const email = settings?.contact_email || 'anaikarmohammedfuzail57@gmail.com'
  const phone = settings?.contact_phone || '+91 8870539407'
  const location = settings?.contact_location || 'Bengaluru, India'
  const availabilityText = settings?.availability_text || 'Open for Software Engineer & Python Full Stack roles'

  const contactInfo = [
    { icon: Mail, label: 'Email', value: email, href: `mailto:${email}`, copyable: true },
    { icon: Phone, label: 'Phone', value: phone, href: `tel:${phone.replace(/\s+/g, '')}` },
    { icon: MapPin, label: 'Location', value: location, href: null },
  ]

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(email).then(() => {
      setCopiedEmail(true)
      toast.success('Email copied to clipboard!')
      setTimeout(() => setCopiedEmail(false), 2000)
    }).catch(() => {})
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.message) {
      toast.error('Please fill all required fields')
      return
    }
    setLoading(true)
    try {
      await sendContact({ ...form, subject: form.subject || 'Portfolio Inquiry' })
      setSent(true)
      toast.success('Message sent successfully!')
      setForm({ name: '', email: '', subject: '', message: '', website: '' })
    } catch (err) {
      const msg = err?.response?.status === 429
        ? 'Too many messages sent. Please wait a bit before trying again.'
        : 'Unable to send right now. Please try emailing directly.'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section id="contact" className="section bg-[var(--bg-primary)] relative overflow-hidden py-24">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[20%] -right-[10%] w-[50%] h-[50%] rounded-full bg-[var(--primary)]/10 blur-[120px]" />
        <div className="absolute -bottom-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-[var(--accent-violet)]/10 blur-[120px]" />
      </div>

      <div className="max-w-[1200px] mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-10 text-center sm:text-left flex flex-col sm:flex-row sm:items-end justify-between gap-6"
        >
          <div>
            <div className="flex items-center gap-2 justify-center sm:justify-start mb-3">
              <Sparkles className="w-5 h-5 text-[var(--primary)]" />
              <span className="text-[var(--primary)] font-bold tracking-wide uppercase text-sm">Let's Connect</span>
            </div>
            <h2 className="font-display text-4xl md:text-5xl font-black text-[var(--text-primary)]">
              Get in <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--primary)] to-[var(--accent-teal)]">Touch</span>
            </h2>
          </div>
          <p className="text-[var(--text-secondary)] max-w-sm text-sm sm:text-base leading-relaxed">
            Have a project in mind or just want to say hi? Drop a message and let's build something amazing.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6">
          {/* Left Column (Info) */}
          <div className="md:col-span-5 flex flex-col gap-4 sm:gap-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="glass-card rounded-[2rem] p-6 sm:p-8 flex items-center justify-between group overflow-hidden relative"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-[var(--primary)]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div>
                <h3 className="text-[var(--text-primary)] font-bold text-lg mb-1 relative z-10">Currently Available</h3>
                <p className="text-[var(--text-muted)] text-sm relative z-10">{availabilityText}</p>
              </div>
              <div className="relative flex items-center justify-center w-12 h-12 rounded-full bg-[var(--bg-primary)] border border-[var(--border)] z-10">
                <div className="absolute inset-0 rounded-full border border-green-500/30 animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite]" />
                <div className="w-3 h-3 bg-green-500 rounded-full shadow-[0_0_10px_#22c55e]" />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="glass-card rounded-[2rem] p-6 sm:p-8 flex flex-col gap-5 flex-1"
            >
              {contactInfo.map(({ icon: Icon, label, value, href, copyable }) => (
                <div key={label} className="flex items-center gap-4 group">
                  <div className="w-12 h-12 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] group-hover:bg-[var(--primary)] group-hover:text-white group-hover:border-[var(--primary)] transition-all duration-300 flex-shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-0.5">{label}</div>
                    {href ? (
                      <a href={href} className="text-[var(--text-primary)] font-medium text-sm sm:text-base hover:text-[var(--primary)] transition-colors truncate block">
                        {value}
                      </a>
                    ) : (
                      <div className="text-[var(--text-primary)] font-medium text-sm sm:text-base truncate block">{value}</div>
                    )}
                  </div>
                  {copyable && (
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address"
                      title="Copy email"
                      className="p-2 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--primary)] hover:border-[var(--primary)]/40 transition-colors flex-shrink-0"
                    >
                      {copiedEmail ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                    </button>
                  )}
                </div>
              ))}
            </motion.div>

            {socials.length > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="glass-card rounded-[2rem] p-6 flex items-center justify-around gap-2"
              >
                {socials.map((s) => {
                  const isPhone = s.platform?.toLowerCase() === 'phone'
                  let href = s.url
                  if (isPhone) {
                    if (href.startsWith('https://phone.local/')) href = `tel:${decodeURIComponent(href.replace('https://phone.local/', ''))}`
                    else if (!href.startsWith('tel:')) href = `tel:${href}`
                  }
                  const Icon = iconMap[s.platform?.toLowerCase()] || Mail
                  return (
                    <motion.a
                      key={s.id || s.platform}
                      href={href}
                      target={isPhone ? undefined : '_blank'}
                      rel={isPhone ? undefined : 'noopener noreferrer'}
                      aria-label={s.platform}
                      whileHover={{ scale: 1.1, y: -2 }}
                      whileTap={{ scale: 0.95 }}
                      className="w-12 h-12 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--primary)] hover:border-[var(--primary)]/50 hover:bg-[var(--primary)]/10 hover:shadow-[0_4px_20px_rgba(56,189,248,0.15)] transition-all duration-300"
                    >
                      <Icon className="w-5 h-5" />
                    </motion.a>
                  )
                })}
              </motion.div>
            )}
          </div>

          {/* Right Column (Form) */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="md:col-span-7 glass-card rounded-[2rem] p-6 sm:p-10 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--primary)]/5 rounded-full blur-[60px] pointer-events-none" />

            {sent ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="h-full flex flex-col items-center justify-center text-center py-10"
              >
                <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mb-6">
                  <CheckCircle className="w-10 h-10 text-green-500" />
                </div>
                <h3 className="font-display text-2xl font-bold text-[var(--text-primary)] mb-3">Message Delivered!</h3>
                <p className="text-[var(--text-secondary)] mb-8 max-w-sm">I've received your message and will get back to you as soon as possible.</p>
                <button onClick={() => setSent(false)} className="btn-secondary">Send Another</button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="relative z-10 flex flex-col h-full gap-5">
                {/* Honeypot anti-spam trap */}
                <input
                  type="text"
                  name="website"
                  value={form.website}
                  onChange={handleChange}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />
                <div className="flex items-center gap-3 mb-2">
                  <MessageSquareText className="w-6 h-6 text-[var(--primary)]" />
                  <h3 className="text-xl font-bold text-[var(--text-primary)]">Send a Message</h3>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="contact-name" className="text-sm font-semibold text-[var(--text-secondary)] ml-1">Name</label>
                    <input
                      id="contact-name"
                      type="text" name="name" value={form.name} onChange={handleChange} required
                      className="w-full px-5 py-3.5 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--primary)]/50 focus:ring-1 focus:ring-[var(--primary)]/50 transition-all"
                      placeholder="John Doe"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="contact-email" className="text-sm font-semibold text-[var(--text-secondary)] ml-1">Email</label>
                    <input
                      id="contact-email"
                      type="email" name="email" value={form.email} onChange={handleChange} required
                      className="w-full px-5 py-3.5 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--primary)]/50 focus:ring-1 focus:ring-[var(--primary)]/50 transition-all"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="contact-subject" className="text-sm font-semibold text-[var(--text-secondary)] ml-1">Subject</label>
                  <input
                    id="contact-subject"
                    type="text" name="subject" value={form.subject} onChange={handleChange}
                    className="w-full px-5 py-3.5 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--primary)]/50 focus:ring-1 focus:ring-[var(--primary)]/50 transition-all"
                    placeholder="How can I help you?"
                  />
                </div>

                <div className="flex flex-col gap-1.5 flex-1">
                  <label htmlFor="contact-message" className="text-sm font-semibold text-[var(--text-secondary)] ml-1">Message</label>
                  <textarea
                    id="contact-message"
                    name="message" value={form.message} onChange={handleChange} required rows={4}
                    className="w-full flex-1 px-5 py-4 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--primary)]/50 focus:ring-1 focus:ring-[var(--primary)]/50 transition-all resize-none"
                    placeholder="Tell me about your project requirements..."
                  />
                </div>

                <button
                  type="submit" disabled={loading}
                  className="btn-primary w-full mt-2"
                >
                  {loading ? (
                    <span className="flex items-center gap-2"><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Sending...</span>
                  ) : (
                    <span className="flex items-center gap-2">Send Message <Send className="w-4 h-4" /></span>
                  )}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  )
}
