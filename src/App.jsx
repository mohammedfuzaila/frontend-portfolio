import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import CustomCursor from './components/ui/CustomCursor'
import GlobalBackground from './components/ui/GlobalBackground'
import HomePage from './pages/HomePage'
import { fetchSeo, trackVisit } from './api'

const BlogPage = lazy(() => import('./pages/BlogPage'))
const BlogPostPage = lazy(() => import('./pages/BlogPostPage'))
const ProjectPage = lazy(() => import('./pages/ProjectPage'))
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'))
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'))

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)]">
      <div className="w-9 h-9 border-2 border-[var(--primary)] border-t-transparent rounded-full animate-spin" />
    </div>
  )
}

function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center bg-[var(--bg-primary)] text-[var(--text-primary)] relative z-10">
      <span className="tech-badge mb-4">404</span>
      <h1 className="font-display text-5xl sm:text-6xl font-black mb-4">
        Page <span className="gradient-text">Not Found</span>
      </h1>
      <p className="text-[var(--text-secondary)] max-w-md mb-8">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link to="/" className="btn-primary">
        Back to Portfolio
      </Link>
    </div>
  )
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  return user ? children : <Navigate to="/admin" replace />
}

function upsertMeta(attrName, attrValue, content) {
  if (!content) return
  let tag = document.querySelector(`meta[${attrName}="${attrValue}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attrName, attrValue)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

function AppRoutes() {
  const location = useLocation()
  const isAdminRoute = location.pathname.startsWith('/admin')

  useEffect(() => {
    if (!isAdminRoute && !sessionStorage.getItem('visit_tracked')) {
      trackVisit({ path: location.pathname, referrer: document.referrer || '' })
        .then(() => sessionStorage.setItem('visit_tracked', 'true'))
        .catch(() => {})
    }
  }, [isAdminRoute, location.pathname])

  useEffect(() => {
    if (isAdminRoute) return
    fetchSeo()
      .then(({ data }) => {
        if (!data) return
        if (data.meta_title) document.title = data.meta_title
        upsertMeta('name', 'description', data.meta_description)
        upsertMeta('name', 'keywords', data.keywords)
        upsertMeta('property', 'og:title', data.meta_title)
        upsertMeta('property', 'og:description', data.meta_description)
        upsertMeta('property', 'og:image', data.og_image_url)
      })
      .catch(() => {})
  }, [isAdminRoute])

  return (
    <>
      {!isAdminRoute && <GlobalBackground />}
      {!isAdminRoute && <CustomCursor />}
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'rgba(255,255,255,0.95)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(108,99,255,0.15)',
            color: '#0F0E17',
            borderRadius: '12px',
            fontFamily: 'Inter, sans-serif',
          },
        }}
      />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<BlogPostPage />} />
          <Route path="/projects/:id" element={<ProjectPage />} />
          <Route path="/admin" element={<AdminLoginPage />} />
          <Route path="/admin/dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}
