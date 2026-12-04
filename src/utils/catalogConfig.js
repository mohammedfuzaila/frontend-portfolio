import {
  Award,
  BookOpen,
  Bot,
  Cloud,
  Code2,
  Cpu,
  Database,
  Globe,
  Layers,
  Layout,
  Lightbulb,
  Link2,
  Mail,
  MessageCircle,
  Monitor,
  PenTool,
  Phone,
  Rocket,
  Server,
  Shield,
  Smartphone,
  Sparkles,
  Terminal,
  TrendingUp,
  Users,
  Wrench,
  Zap,
} from 'lucide-react'
import {
  FaGithub as Github,
  FaLinkedin as Linkedin,
  FaTwitter as Twitter,
  FaYoutube as Youtube,
  FaInstagram as Instagram,
} from 'react-icons/fa'

export const SKILL_CATEGORY_PRESETS = [
  { key: 'languages', label: 'Languages', icon: Code2 },
  { key: 'backend', label: 'Backend & APIs', icon: Server },
  { key: 'frontend', label: 'Frontend', icon: Layout },
  { key: 'ai_qa', label: 'Testing & AI', icon: Bot },
  { key: 'mobile', label: 'Mobile', icon: Smartphone },
  { key: 'database', label: 'Databases', icon: Database },
  { key: 'tools', label: 'Tools & Cloud', icon: Wrench },
  { key: 'devops', label: 'DevOps', icon: Wrench },
  { key: 'uiux', label: 'UI/UX', icon: Layout },
]

export const PROJECT_CATEGORY_PRESETS = [
  { key: 'saas', label: 'SaaS & Production' },
  { key: 'fullstack', label: 'Full Stack' },
  { key: 'web', label: 'Web Dev' },
  { key: 'mobile', label: 'Mobile App' },
  { key: 'backend', label: 'Backend' },
  { key: 'ui', label: 'UI/UX' },
  { key: 'other', label: 'Other' },
]

export const BLOG_CATEGORY_PRESETS = [
  { key: 'General', label: 'General' },
  { key: 'Development', label: 'Development' },
  { key: 'Backend', label: 'Backend' },
  { key: 'Frontend', label: 'Frontend' },
  { key: 'AI & Automation', label: 'AI & Automation' },
  { key: 'Design', label: 'Design' },
  { key: 'Security', label: 'Security' },
  { key: 'Tutorial', label: 'Tutorial' },
]

export function formatCategoryLabel(rawKey, presets = []) {
  const key = String(rawKey || '').trim()
  if (!key) return ''
  const match = presets.find((p) => p.key.toLowerCase() === key.toLowerCase())
  if (match) return match.label
  if (key.includes('_')) {
    return key
      .split('_')
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ')
  }
  if (key === key.toLowerCase() && key.length <= 14) {
    return key.charAt(0).toUpperCase() + key.slice(1)
  }
  return key
}

export function getSkillCategoryMeta(rawKey) {
  const key = String(rawKey || '').trim()
  const preset = SKILL_CATEGORY_PRESETS.find((p) => p.key === key)
  if (preset) return preset

  const low = key.toLowerCase()
  let icon = Code2
  if (/(ai|ml|qa|test|bot|agent|mcp|llm|auto)/.test(low)) icon = Bot
  else if (/(cloud|aws|azure|gcp|docker|k8s|kube|infra)/.test(low)) icon = Cloud
  else if (/(sec|auth|cyber|shield)/.test(low)) icon = Shield
  else if (/(back|api|server|micro)/.test(low)) icon = Server
  else if (/(front|ui|ux|design|css|web)/.test(low)) icon = Layout
  else if (/(data|sql|db|cache|redis)/.test(low)) icon = Database
  else if (/(mob|android|ios|app)/.test(low)) icon = Smartphone
  else if (/(tool|dev|git|ops|ci)/.test(low)) icon = Wrench

  return {
    key,
    label: formatCategoryLabel(key, SKILL_CATEGORY_PRESETS),
    icon,
  }
}

export function collectCategoryOptions(presets, items = [], includeEmptyPresets = true) {
  const seen = new Map()
  if (includeEmptyPresets) {
    presets.forEach((p) => {
      seen.set(p.key, { key: p.key, label: p.label })
    })
  }
  (items || []).forEach((item) => {
    const key = String(item?.category || '').trim()
    if (!key || seen.has(key)) return
    seen.set(key, { key, label: formatCategoryLabel(key, presets) })
  })
  return Array.from(seen.values())
}

export function parseCategoryOrderList(raw) {
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item || '').trim()).filter(Boolean)
  }
  return String(raw || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

export function buildPublicCategories(presets, items = [], resolveCustom = null, customOrder = '') {
  const presentKeys = new Set(
    (items || []).map((item) => String(item?.category || '').trim()).filter(Boolean)
  )
  const ordered = presets.filter((preset) => presentKeys.has(preset.key))
  const presetKeySet = new Set(presets.map((preset) => preset.key))
  const seenCustom = new Set()

  ;(items || []).forEach((item) => {
    const key = String(item?.category || '').trim()
    if (!key || presetKeySet.has(key) || seenCustom.has(key)) return
    seenCustom.add(key)
    ordered.push(resolveCustom ? resolveCustom(key) : { key, label: formatCategoryLabel(key, presets) })
  })

  const customOrderKeys = parseCategoryOrderList(customOrder)
  if (customOrderKeys.length === 0) return ordered

  const rankMap = new Map(customOrderKeys.map((k, idx) => [k, idx]))
  return [...ordered].sort((a, b) => {
    const ra = rankMap.has(a.key) ? rankMap.get(a.key) : Number.MAX_SAFE_INTEGER
    const rb = rankMap.has(b.key) ? rankMap.get(b.key) : Number.MAX_SAFE_INTEGER
    return ra - rb
  })
}

export const SECTION_COPY_DEFAULTS = {
  brand_name: 'fuzail',
  brand_suffix: '.script',
  brand_owner: 'Fuzail',
  about_eyebrow: '01 // About Me',
  about_title: 'Engineering Craft & Execution',
  about_subtitle: 'From backend APIs and React frontends to AI-automated QA and Scrum leadership',
  skills_eyebrow: '02 // Technical Stack',
  skills_title: 'Engineering Capabilities',
  skills_subtitle: 'Production technologies across backend APIs, React frontends, AI QA automation, and hybrid mobile',
  projects_eyebrow: '03 // Case Studies & Production',
  projects_title: 'Featured Projects',
  projects_subtitle: 'Live SaaS releases, Google Play apps, and full-stack platforms I built and tested',
  experience_eyebrow: '04 // Work History',
  experience_title: 'Professional Experience',
  experience_subtitle: 'Internships and engineering leadership across full-stack, mobile, and AI QA automation',
  education_eyebrow: '05 // Academic Background',
  education_title: 'Education & Credentials',
  education_subtitle: 'Formal computer science degrees, core coursework, and academic honors',
  services_eyebrow: '06 // What I Bring',
  services_title: 'Engineering Deliverables',
  services_subtitle: 'End-to-end engineering capabilities for full-time teams and production SaaS builds',
  certificates_eyebrow: '07 // Certificates',
  certificates_title: 'My Certifications',
  certificates_subtitle: 'Click any certificate to view it in full — verified credentials and achievements',
  testimonials_eyebrow: '08 // Testimonials',
  testimonials_title: 'What Clients Say',
  testimonials_subtitle: "Feedback from people I've worked with",
  blog_eyebrow: '09 // Blog',
  blog_title: 'Latest Insights',
  blog_subtitle: 'Thoughts on development, design, and technology',
  contact_eyebrow: "10 // Let's Connect",
  contact_title: 'Get in Touch',
  contact_subtitle: "Have a project in mind or just want to say hi? Drop a message and let's build something amazing.",
}

export function getBrandCopy(settings) {
  const sc = settings?.section_content || {}
  return {
    brandName: sc.brand_name?.trim() || SECTION_COPY_DEFAULTS.brand_name,
    brandSuffix: sc.brand_suffix !== undefined && sc.brand_suffix !== '' ? sc.brand_suffix : SECTION_COPY_DEFAULTS.brand_suffix,
    brandOwner: sc.brand_owner?.trim() || SECTION_COPY_DEFAULTS.brand_owner,
  }
}

export function getSectionCopy(settings, sectionKey) {
  const sc = settings?.section_content || {}
  return {
    eyebrow: sc[`${sectionKey}_eyebrow`]?.trim() || SECTION_COPY_DEFAULTS[`${sectionKey}_eyebrow`] || '',
    title: sc[`${sectionKey}_title`]?.trim() || SECTION_COPY_DEFAULTS[`${sectionKey}_title`] || '',
    subtitle: sc[`${sectionKey}_subtitle`]?.trim() || SECTION_COPY_DEFAULTS[`${sectionKey}_subtitle`] || '',
  }
}

export const ENGINEERING_ICON_OPTIONS = [
  { key: 'code', label: 'Code', icon: Code2 },
  { key: 'server', label: 'Server / API', icon: Server },
  { key: 'monitor', label: 'Frontend / UI', icon: Monitor },
  { key: 'cpu', label: 'AI / Compute', icon: Cpu },
  { key: 'bot', label: 'Automation / Bot', icon: Bot },
  { key: 'database', label: 'Database', icon: Database },
  { key: 'smartphone', label: 'Mobile App', icon: Smartphone },
  { key: 'cloud', label: 'Cloud', icon: Cloud },
  { key: 'globe', label: 'Web / Globe', icon: Globe },
  { key: 'shield', label: 'Security', icon: Shield },
  { key: 'users', label: 'Team / Scrum', icon: Users },
  { key: 'pen-tool', label: 'Design', icon: PenTool },
  { key: 'trending-up', label: 'Growth / Perf', icon: TrendingUp },
  { key: 'layers', label: 'Architecture', icon: Layers },
  { key: 'zap', label: 'Fast / Realtime', icon: Zap },
  { key: 'terminal', label: 'CLI / Scripts', icon: Terminal },
  { key: 'wrench', label: 'Tools / DevOps', icon: Wrench },
  { key: 'lightbulb', label: 'Innovation', icon: Lightbulb },
  { key: 'rocket', label: 'Launch', icon: Rocket },
  { key: 'sparkles', label: 'Agentic AI', icon: Sparkles },
  { key: 'award', label: 'Quality / Award', icon: Award },
]

export const SOCIAL_ICON_OPTIONS = [
  { key: 'github', label: 'GitHub', icon: Github },
  { key: 'linkedin', label: 'LinkedIn', icon: Linkedin },
  { key: 'twitter', label: 'Twitter / X', icon: Twitter },
  { key: 'mail', label: 'Email', icon: Mail },
  { key: 'phone', label: 'Phone', icon: Phone },
  { key: 'globe', label: 'Website', icon: Globe },
  { key: 'youtube', label: 'YouTube', icon: Youtube },
  { key: 'instagram', label: 'Instagram', icon: Instagram },
  { key: 'message', label: 'WhatsApp / Chat', icon: MessageCircle },
  { key: 'blog', label: 'Blog / Medium', icon: BookOpen },
  { key: 'terminal', label: 'Dev / Code', icon: Terminal },
  { key: 'link', label: 'Link', icon: Link2 },
]

export const engineeringIconLookup = Object.fromEntries(
  ENGINEERING_ICON_OPTIONS.map((item) => [item.key, item.icon])
)

const socialIconLookup = Object.fromEntries(
  SOCIAL_ICON_OPTIONS.map((item) => [item.key, item.icon])
)

export function resolveLucideIcon(name, fallback = Code2) {
  const key = String(name || '').trim().toLowerCase()
  return engineeringIconLookup[key] || fallback
}

export function resolveSocialPlatformIcon(platform, customIcon = '', fallback = Link2) {
  const rawIcon = String(customIcon || '').trim().toLowerCase()
  if (rawIcon && socialIconLookup[rawIcon]) return socialIconLookup[rawIcon]

  const p = String(platform || '').trim().toLowerCase()
  if (p.includes('github')) return Github
  if (p.includes('linkedin')) return Linkedin
  if (p.includes('twitter') || p === 'x') return Twitter
  if (p.includes('mail') || p.includes('email')) return Mail
  if (p.includes('phone') || p.includes('mobile') || p.includes('call')) return Phone
  if (p.includes('youtube')) return Youtube
  if (p.includes('instagram')) return Instagram
  if (p.includes('whatsapp') || p.includes('discord') || p.includes('telegram')) return MessageCircle
  if (p.includes('medium') || p.includes('dev') || p.includes('hashnode') || p.includes('blog')) return BookOpen
  if (p.includes('web') || p.includes('site') || p.includes('portfolio')) return Globe
  return fallback
}
