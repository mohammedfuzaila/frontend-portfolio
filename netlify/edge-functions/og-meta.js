/* global Deno */

const API_BASE =
  (typeof Deno !== 'undefined' && Deno.env?.get('VITE_API_URL')) ||
  'https://backend-fuzailportfolio.onrender.com/api'

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

async function fetchMetaForPath(pathname) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 3500)

  try {
    const blogMatch = pathname.match(/^\/blog\/([^/]+)\/?$/)
    if (blogMatch) {
      const slug = decodeURIComponent(blogMatch[1])
      const res = await fetch(`${API_BASE}/blogs/?is_published=true`, { signal: controller.signal })
      if (!res.ok) return null
      const data = await res.json()
      const items = data?.results || data || []
      const post = items.find((b) => b.slug === slug)
      if (!post) return null
      return {
        title: `${post.title} | Anaikar Mohammed Fuzail`,
        description: post.excerpt || post.title,
        image: post.cover_image_url || '',
      }
    }

    const projectMatch = pathname.match(/^\/projects\/(\d+)\/?$/)
    if (projectMatch) {
      const id = projectMatch[1]
      const res = await fetch(`${API_BASE}/projects/${id}/`, { signal: controller.signal })
      if (!res.ok) return null
      const project = await res.json()
      if (!project?.title) return null
      return {
        title: `${project.title} | Case Study`,
        description: project.description || project.title,
        image: project.image_url || '',
      }
    }
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }

  return null
}

export default async function handler(request, context) {
  const response = await context.next()
  const contentType = response.headers.get('content-type') || ''
  if (!contentType.includes('text/html')) {
    return response
  }

  const url = new URL(request.url)
  const meta = await fetchMetaForPath(url.pathname)
  if (!meta) {
    return response
  }

  let html = await response.text()
  const safeTitle = escapeHtml(meta.title)
  const safeDesc = escapeHtml(meta.description)
  const safeUrl = escapeHtml(url.href)

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${safeDesc}" />`
  )
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${safeTitle}" />`
  )
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${safeDesc}" />`
  )
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${safeUrl}" />`
  )
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${safeUrl}" />`
  )
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${safeTitle}" />`
  )
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${safeDesc}" />`
  )

  if (meta.image) {
    const safeImg = escapeHtml(meta.image)
    if (/<meta\s+property="og:image"/i.test(html)) {
      html = html.replace(
        /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
        `<meta property="og:image" content="${safeImg}" />`
      )
    } else {
      html = html.replace('</head>', `  <meta property="og:image" content="${safeImg}" />\n  </head>`)
    }
    if (/<meta\s+name="twitter:image"/i.test(html)) {
      html = html.replace(
        /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
        `<meta name="twitter:image" content="${safeImg}" />`
      )
    } else {
      html = html.replace('</head>', `  <meta name="twitter:image" content="${safeImg}" />\n  </head>`)
    }
  }

  return new Response(html, {
    status: response.status,
    headers: response.headers,
  })
}
