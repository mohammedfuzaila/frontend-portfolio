import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Calendar, Clock, Tag } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { fetchBlogs } from '../api'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const fallbackPosts = [
  {
    title: 'Building Scalable React Applications with Django Backend',
    slug: 'react-django-scalable',
    excerpt: 'Learn how to architect a full-stack application.',
    content: `## Introduction\n\nThis guide walks you through building a full-stack portfolio with React and Django.\n\n## Setting Up the Backend\n\nFirst, install Django and REST framework:\n\n\`\`\`bash\npip install django djangorestframework\n\`\`\`\n\n## Frontend Architecture\n\nReact with Vite provides excellent developer experience and blazing fast builds.\n\n## Conclusion\n\nWith this setup, you'll have a production-ready full-stack application.`,
    tags: ['React', 'Django', 'Full Stack'],
    category: 'Development',
    read_time: 8,
    created_at: '2025-01-15T10:00:00Z',
  },
]

export default function BlogPostPage() {
  const { slug } = useParams()
  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchBlogs({ is_published: true })
      .then(({ data }) => {
        const d = data?.results || data
        const found = Array.isArray(d) ? d.find((b) => b.slug === slug) : null
        setPost(found || fallbackPosts.find((b) => b.slug === slug) || null)
      })
      .catch(() => setPost(fallbackPosts.find((b) => b.slug === slug) || null))
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)]">
        <div className="w-8 h-8 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!post) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[var(--bg-primary)] text-[var(--text-secondary)]">
        <p>Post not found</p>
        <Link to="/blog" className="btn-secondary">Back to Blog</Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] relative z-10">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-28 pb-20">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Link to="/blog" className="inline-flex items-center gap-2 text-[var(--text-muted)] hover:text-[var(--primary)] text-sm mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4" /> All Posts
          </Link>

          <div className="mb-8">
            <span className="tech-badge mb-4 inline-block">{post.category}</span>
            <h1 className="font-display text-4xl sm:text-5xl font-black text-[var(--text-primary)] mb-4 leading-tight">
              {post.title}
            </h1>
            <div className="flex flex-wrap gap-4 text-sm text-[var(--text-muted)] mb-4">
              <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" />{new Date(post.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
              <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" />{post.read_time} min read</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {(post.tags || []).map((t) => <span key={t} className="tech-badge"><Tag className="w-3 h-3 mr-0.5" />{t}</span>)}
            </div>
          </div>

          {post.cover_image_url && (
            <div className="mb-8 rounded-3xl overflow-hidden border border-[var(--border)] max-h-96">
              <img src={post.cover_image_url} alt={post.title} className="w-full h-full object-cover" />
            </div>
          )}

          <div className="glass-card p-8 sm:p-12 rounded-3xl shadow-glass">
            <div className="space-y-4 text-[var(--text-secondary)] leading-relaxed [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-[var(--text-primary)] [&_h2]:mt-6 [&_h2]:mb-2 [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-[var(--text-primary)] [&_code]:bg-[var(--primary)]/10 [&_code]:text-[var(--primary)] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_pre]:bg-slate-950 [&_pre]:text-slate-100 [&_pre]:p-4 [&_pre]:rounded-xl [&_pre]:overflow-x-auto [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:text-[var(--primary)] [&_a]:underline">
              <ReactMarkdown>{post.content || ''}</ReactMarkdown>
            </div>
          </div>
        </motion.div>
      </main>
      <Footer />
    </div>
  )
}
