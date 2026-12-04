import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Calendar, Clock, Tag, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { fetchBlogs } from '../api'
import { GradientTitleText } from './ui/SectionTitle'
import { getSectionCopy } from '../utils/catalogConfig'

const fallback = [
  { id: 1, title: 'Building Scalable React Applications with Django Backend', slug: 'react-django-scalable', excerpt: 'Learn how to architect a full-stack application with React on the frontend and Django REST Framework providing a robust API backend.', tags: ['React', 'Django', 'Full Stack'], category: 'Development', read_time: 8, created_at: '2025-01-15T10:00:00Z', is_published: true },
  { id: 2, title: 'Mastering Tailwind CSS: Building Premium UI Components', slug: 'tailwind-premium-ui', excerpt: 'Explore advanced Tailwind CSS techniques to build beautiful, responsive UI components that look premium and professional.', tags: ['Tailwind', 'CSS', 'UI/UX'], category: 'Design', read_time: 6, created_at: '2025-01-10T10:00:00Z', is_published: true },
  { id: 3, title: 'JWT Authentication: Best Practices for Secure APIs', slug: 'jwt-auth-best-practices', excerpt: 'A comprehensive guide to implementing JWT authentication in your APIs with Django REST Framework and best security practices.', tags: ['Security', 'Django', 'JWT'], category: 'Security', read_time: 10, created_at: '2025-01-05T10:00:00Z', is_published: true },
]

const cardColors = [
  'from-primary-400 to-violet-500',
  'from-rose-400 to-pink-500',
  'from-emerald-400 to-teal-500',
]

export default function BlogSection({ backendOnline, loaded, settings, initialBlogs }) {
  const [fetchedBlogs, setFetchedBlogs] = useState(null)

  useEffect(() => {
    if (loaded !== undefined) return
    fetchBlogs({ is_published: true }).then(({ data }) => {
      const d = data?.results || data
      if (Array.isArray(d)) setFetchedBlogs(d.slice(0, 3))
    }).catch(() => { setFetchedBlogs([]) })
  }, [loaded])

  const blogs = (initialBlogs && initialBlogs.length > 0)
    ? initialBlogs.slice(0, 3)
    : (fetchedBlogs && fetchedBlogs.length > 0
      ? fetchedBlogs
      : (loaded && !backendOnline ? fallback : null))

  if (!blogs || blogs.length === 0) return null
  const copy = getSectionCopy(settings, 'blog')

  return (
    <section id="blog" className="section bg-transparent relative overflow-hidden">
      <div className="section-container relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex items-end justify-between mb-12"
        >
          <div>
            <span className="section-eyebrow">{copy.eyebrow}</span>
            <h2 className="section-title">
              <GradientTitleText text={copy.title} />
            </h2>
            <p className="section-subtitle">
              {copy.subtitle}
            </p>
          </div>
          <Link
            to="/blog"
            className="hidden sm:flex items-center gap-2 text-[var(--primary)] font-semibold hover:gap-3 transition-all"
          >
            All Posts <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogs.map((post, i) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              whileHover={{ y: -6 }}
              className="glass-card rounded-2xl overflow-hidden group shadow-card hover:shadow-card-hover transition-all duration-300 flex flex-col"
            >
              <div className={`h-44 bg-gradient-to-br ${cardColors[i % cardColors.length]} relative overflow-hidden`}>
                {post.cover_image_url && (
                  <img
                    src={post.cover_image_url}
                    alt={post.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                )}
                <div className="absolute inset-0 bg-black/20" />
                <div className="absolute top-4 left-4">
                  <span className="bg-black/40 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1 rounded-full border border-white/20">
                    {post.category}
                  </span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center gap-4 text-xs text-[var(--text-muted)] mb-3">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(post.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {post.read_time} min read
                  </span>
                </div>

                <h3 className="font-display font-bold text-[var(--text-primary)] text-lg mb-2 line-clamp-2 group-hover:text-[var(--primary)] transition-colors">
                  {post.title}
                </h3>
                <p className="text-[var(--text-secondary)] text-sm line-clamp-2 mb-4">{post.excerpt}</p>

                <div className="flex flex-wrap gap-1.5 mt-auto">
                  {(post.tags || []).slice(0, 3).map((tag) => (
                    <span key={tag} className="tech-badge text-xs">
                      <Tag className="w-3 h-3 mr-0.5" />{tag}
                    </span>
                  ))}
                </div>

                <Link
                  to={`/blog/${post.slug}`}
                  className="flex items-center gap-1 text-[var(--primary)] text-sm font-semibold mt-4 hover:gap-2 transition-all"
                >
                  Read More <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-8 text-center sm:hidden">
          <Link to="/blog" className="btn-secondary inline-flex">
            View All Posts <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}
