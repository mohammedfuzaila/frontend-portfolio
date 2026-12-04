import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Calendar, Clock, Tag, Search, ArrowLeft } from 'lucide-react'
import { fetchBlogs } from '../api'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const fallback = [
  { id: 1, title: 'Building Scalable React Applications with Django Backend', slug: 'react-django-scalable', excerpt: 'Learn how to architect a full-stack application with React on the frontend and Django REST Framework providing a robust API backend.', tags: ['React', 'Django'], category: 'Development', read_time: 8, created_at: '2025-01-15T10:00:00Z' },
  { id: 2, title: 'Mastering Tailwind CSS: Building Premium UI Components', slug: 'tailwind-premium-ui', excerpt: 'Explore advanced Tailwind CSS techniques to build beautiful, responsive UI components that look premium and professional.', tags: ['Tailwind', 'CSS'], category: 'Design', read_time: 6, created_at: '2025-01-10T10:00:00Z' },
  { id: 3, title: 'JWT Authentication: Best Practices for Secure APIs', slug: 'jwt-auth-best-practices', excerpt: 'A comprehensive guide to implementing JWT authentication in your APIs.', tags: ['Security', 'Django'], category: 'Security', read_time: 10, created_at: '2025-01-05T10:00:00Z' },
]

const cardColors = ['from-primary-400 to-violet-500', 'from-rose-400 to-pink-500', 'from-emerald-400 to-teal-500', 'from-amber-400 to-orange-500', 'from-indigo-400 to-blue-500']

export default function BlogPage() {
  const [blogs, setBlogs] = useState([])
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchBlogs({ is_published: true })
      .then(({ data }) => {
        const d = data?.results || data
        if (Array.isArray(d) && d.length > 0) setBlogs(d)
        else setBlogs(fallback)
      })
      .catch(() => setBlogs(fallback))
      .finally(() => setLoading(false))
  }, [])

  const categories = Array.from(
    new Set(blogs.map((b) => String(b.category || '').trim()).filter(Boolean))
  )

  const filtered = blogs.filter((b) => {
    if (selectedCategory !== 'all' && b.category !== selectedCategory) return false
    if (!search) return true
    const q = search.toLowerCase()
    return (
      b.title.toLowerCase().includes(q) ||
      b.excerpt?.toLowerCase().includes(q) ||
      b.category?.toLowerCase().includes(q)
    )
  })

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] relative z-10">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
          <Link to="/" className="inline-flex items-center gap-2 text-[var(--text-muted)] hover:text-[var(--primary)] text-sm mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Portfolio
          </Link>
          <h1 className="font-display text-5xl font-black text-[var(--text-primary)] mb-4">
            Developer <span className="gradient-text">Blog</span>
          </h1>
          <p className="text-[var(--text-secondary)] text-lg mb-8">Thoughts on code, design, and the future of tech</p>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="relative max-w-md w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
              <input
                type="text"
                placeholder="Search posts..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field pl-11"
              />
            </div>
            {categories.length > 1 && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                    selectedCategory === 'all'
                      ? 'bg-[var(--primary)] text-white shadow-glow'
                      : 'bg-[var(--bg-secondary)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--primary)]'
                  }`}
                >
                  All
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                      selectedCategory === cat
                        ? 'bg-[var(--primary)] text-white shadow-glow'
                        : 'bg-[var(--bg-secondary)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--primary)]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((post, i) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  whileHover={{ y: -6 }}
                  className="glass-card rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300 flex flex-col"
                >
                  <div className={`h-44 bg-gradient-to-br ${cardColors[i % cardColors.length]} relative overflow-hidden`}>
                    {post.cover_image_url && (
                      <img src={post.cover_image_url} alt={post.title} className="w-full h-full object-cover" loading="lazy" />
                    )}
                    <div className="absolute inset-0 bg-black/20" />
                    <div className="absolute top-4 left-4">
                      <span className="bg-black/40 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1 rounded-full">{post.category}</span>
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex gap-4 text-xs text-[var(--text-muted)] mb-3">
                      <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{new Date(post.created_at).toLocaleDateString()}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{post.read_time} min</span>
                    </div>
                    <h2 className="font-display font-bold text-[var(--text-primary)] text-lg mb-2 line-clamp-2">{post.title}</h2>
                    <p className="text-[var(--text-secondary)] text-sm line-clamp-2 mb-4">{post.excerpt}</p>
                    <div className="flex flex-wrap gap-1.5 mb-4 mt-auto">
                      {(post.tags || []).slice(0, 3).map((t) => (
                        <span key={t} className="tech-badge text-xs">
                          <Tag className="w-3 h-3 mr-0.5" />{t}
                        </span>
                      ))}
                    </div>
                    <Link to={`/blog/${post.slug}`} className="text-[var(--primary)] text-sm font-semibold hover:underline">
                      Read Article →
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>

            {filtered.length === 0 && (
              <div className="text-center py-20 text-[var(--text-muted)]">No posts found matching "{search}"</div>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  )
}
