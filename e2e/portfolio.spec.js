import { test, expect } from '@playwright/test'

const BACKEND_PORT = process.env.E2E_BACKEND_PORT || '8000'
const BACKEND_ORIGIN = `http://127.0.0.1:${BACKEND_PORT}`
const BACKEND_HEALTH = `${BACKEND_ORIGIN}/api/health/`

async function attachPortBridgeIfNeeded(page) {
  if (BACKEND_PORT === '8000') return
  await page.route('http://127.0.0.1:8000/**', async (route) => {
    const req = route.request()
    const targetUrl = req.url().replace('http://127.0.0.1:8000', BACKEND_ORIGIN)
    try {
      const response = await route.fetch({
        url: targetUrl,
        method: req.method(),
        headers: req.headers(),
        postData: req.postDataBuffer() ?? undefined,
      })
      await route.fulfill({ response }).catch(() => {})
    } catch {
      await route.abort('connectionrefused').catch(() => {})
    }
  })
}

test.describe('Portfolio Site E2E', () => {
  test('renders hero, resume preview, OG meta, back-to-top, theme toggle, and 404 route', async ({ page, request }) => {
    await attachPortBridgeIfNeeded(page)
    const backendUp = await request
      .get(BACKEND_HEALTH, { timeout: 4000 })
      .then((res) => res.ok())
      .catch(() => false)

    const consoleErrors = []
    const pageErrors = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })
    page.on('pageerror', (err) => pageErrors.push(String(err)))

    await page.goto('/')

    await expect(page.getByRole('heading', { level: 1 })).toContainText('Anaikar Mohammed Fuzail')
    await expect(page.getByRole('link', { name: /Download Resume/i })).toBeVisible()
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /og-image\.png$/)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://fuzailscript.netlify.app/')
    await expect(page.getByRole('link', { name: /Skip to main content/i })).toHaveAttribute('href', '#main-content')

    // Intro video attempts unmuted autoplay on open, plays 1 time without looping,
    // and keeps the Volume button / pill icon in sync with real audio state
    const introVideo = page.locator('#home video')
    await expect(introVideo).toBeVisible()
    await expect.poll(async () => introVideo.evaluate((v) => !v.paused && !v.loop), { timeout: 12000 }).toBe(true)
    await expect(page.getByRole('button', { name: /Pause intro video/i })).toBeVisible()

    const muteBtn = page.getByRole('button', { name: /^Mute intro video$/i })
    const unmuteBtn = page.getByRole('button', { name: /^Unmute intro video$/i })
    if (await unmuteBtn.isVisible()) {
      await expect(page.getByText('Intro Video · Tap sound')).toBeVisible()
      await unmuteBtn.click()
      await expect(muteBtn).toBeVisible()
      await expect(page.getByText('Intro Video · Tap sound')).not.toBeVisible()
      await expect.poll(async () => introVideo.evaluate((v) => !v.muted && !v.paused)).toBe(true)
    } else {
      await expect(muteBtn).toBeVisible()
      await expect(page.getByText('Intro Video · Tap sound')).not.toBeVisible()
      await expect.poll(async () => introVideo.evaluate((v) => !v.muted && !v.paused)).toBe(true)
      await muteBtn.click()
      await expect(unmuteBtn).toBeVisible()
      await expect(page.getByText('Intro Video · Tap sound')).toBeVisible()
      await unmuteBtn.click()
      await expect(muteBtn).toBeVisible()
    }

    // Verify video plays 1 time and stops at completion (no looping)
    await introVideo.evaluate((v) => {
      if (Number.isFinite(v.duration) && v.duration > 0.3) {
        v.currentTime = v.duration - 0.15
      }
    })
    await expect.poll(async () => introVideo.evaluate((v) => v.ended && v.paused)).toBe(true)
    await expect(page.getByRole('button', { name: /Play intro video/i })).toBeVisible()

    // Clicking Unmute again if needed/testing Mute toggle restores expected control
    await muteBtn.click()
    await expect(unmuteBtn).toBeVisible()

    // Full-screen custom PDF viewer renders real resume.pdf pages cleanly inside portfolio UI (no iframe)
    await page.getByRole('button', { name: /Preview CV/i }).click()
    const resumeDialog = page.getByRole('dialog', { name: /Resume Preview/i })
    await expect(resumeDialog).toBeVisible()
    await expect(resumeDialog.locator('iframe')).toHaveCount(0)
    await expect(resumeDialog.getByText(/Page 1 \/ 2/i)).toBeVisible()
    await expect.poll(async () => resumeDialog.locator('canvas').count()).toBe(2)
    await expect.poll(async () =>
      resumeDialog.locator('canvas').first().evaluate((c) => c.width > 0 && c.height > 0)
    ).toBe(true)
    await expect(resumeDialog.getByRole('link', { name: /Download PDF/i })).toBeVisible()
    await expect(resumeDialog.getByRole('button', { name: /Print resume/i })).toBeVisible()
    // Ensure modal toolbar sits above Navbar (click Close directly without Navbar intercepting pointer events)
    await resumeDialog.getByRole('button', { name: /Close resume preview/i }).click()
    await expect(resumeDialog).toHaveCount(0)

    // Floating Back to Top button appears on scroll
    await page.evaluate(() => window.scrollTo(0, 900))
    const backToTopBtn = page.getByRole('button', { name: /Scroll back to top/i })
    await expect(backToTopBtn).toBeVisible()
    await backToTopBtn.click()

    const html = page.locator('html')
    const initialTheme = await html.getAttribute('data-theme')
    const themeToggle = page.getByRole('button', { name: /Switch to (Light|Dark) Mode/i }).first()
    await themeToggle.click()
    const nextTheme = await html.getAttribute('data-theme')
    expect(nextTheme).not.toBe(initialTheme)

    // Ensure Light Mode is explicitly active when checking Admin contrast preservation
    if (nextTheme !== 'light') {
      await themeToggle.click()
    }
    await expect(html).toHaveAttribute('data-theme', 'light')

    // Verify Admin login preserves bright readable text even when public Light Mode is active
    await page.goto('/admin', { waitUntil: 'domcontentloaded' })
    await expect(page.getByRole('heading', { name: /Admin Portal/i })).toBeVisible()
    const headingColor = await page.getByRole('heading', { name: /Admin Portal/i }).evaluate(
      (el) => getComputedStyle(el).color
    )
    expect(headingColor).toBe('rgb(248, 250, 252)')

    await page.goto('/this-route-does-not-exist', { waitUntil: 'domcontentloaded' })
    await expect(page.getByRole('heading', { name: /Page Not Found/i })).toBeVisible()

    expect(pageErrors).toEqual([])
    const filteredConsoleErrors = backendUp
      ? consoleErrors
      : consoleErrors.filter((err) => !err.includes('ERR_CONNECTION_REFUSED'))
    expect(filteredConsoleErrors).toEqual([])
  })

  test('admin login page does not expose default credentials', async ({ page }) => {
    await page.goto('/admin')
    await expect(page.getByRole('heading', { name: /Admin Portal/i })).toBeVisible()
    await expect(page.locator('body')).not.toContainText('Default:')
  })

  test('full-stack flow when FastAPI backend is running', async ({ page, request }) => {
    await attachPortBridgeIfNeeded(page)
    const backendUp = await request
      .get(BACKEND_HEALTH, { timeout: 4000 })
      .then((res) => res.ok())
      .catch(() => false)
    test.skip(!backendUp, 'Local backend is not running')

    const consoleErrors = []
    const pageErrors = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })
    page.on('pageerror', (err) => pageErrors.push(String(err)))

    await page.goto('/')

    // Verify separate Experience and Education sections render from backend
    await expect(page.locator('#experience')).toContainText('Onsys Infotech')
    await expect(page.locator('#education')).toContainText('Master of Computer Applications')
    await expect(page.locator('footer')).toContainText('React · FastAPI · Tailwind CSS')

    // Verify SWR cache populated in localStorage
    const hasSwrCache = await page.evaluate(() => Boolean(localStorage.getItem('fuzail_portfolio_swr_v1')))
    expect(hasSwrCache).toBe(true)

    // Reloading uses SWR cache immediately, revalidates cleanly, and auto-unmutes on first page tap
    await page.reload()
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Anaikar Mohammed Fuzail')
    const reloadedVideo = page.locator('#home video')
    await expect.poll(async () => reloadedVideo.evaluate((v) => !v.paused)).toBe(true)
    await page.getByRole('heading', { level: 1 }).click()
    await expect.poll(async () => reloadedVideo.evaluate((v) => !v.muted)).toBe(true)
    await expect(page.getByRole('button', { name: /^Mute intro video$/i })).toBeVisible()

    // Open a project modal, cycle with ArrowRight/ArrowLeft, and close with Escape
    await page.locator('#projects').getByText('TokenX: Clinic Token & Live Queue Platform').first().click()
    const modal = page.getByRole('dialog')
    await expect(modal).toBeVisible()
    const firstHeading = await modal.locator('h2').textContent()
    const nextBtn = modal.getByRole('button', { name: /Next project/i })
    if (await nextBtn.isVisible()) {
      await page.keyboard.press('ArrowRight')
      await expect(modal.locator('h2')).not.toHaveText(firstHeading || '')
      await page.keyboard.press('ArrowLeft')
      await expect(modal.locator('h2')).toHaveText(firstHeading || '')
    }
    await page.keyboard.press('Escape')
    await expect(page.getByRole('button', { name: /Close project modal/i })).not.toBeVisible()

    // Admin login flow using test/CI superuser credentials if set
    const adminUser = process.env.E2E_ADMIN_USER || 'admin'
    const adminPass = process.env.E2E_ADMIN_PASS
    if (adminPass) {
      await page.goto('/admin')
      await page.locator('#admin-username').fill(adminUser)
      await page.locator('#admin-password').fill(adminPass)
      await page.getByRole('button', { name: /Sign In to Dashboard/i }).click()
      await expect(page).toHaveURL(/\/admin\/dashboard/)
      await expect(page.getByText('Dashboard Overview')).toBeVisible()
      await expect(page.getByRole('button', { name: /JSON Backup/i })).toBeVisible()
      await expect(page.getByRole('button', { name: /JSON Restore/i })).toBeVisible()

      // Switch through sidebar tabs (including URL ?tab= persistence)
      await page.getByRole('button', { name: 'Hero & Intro', exact: true }).click()
      await expect(page).toHaveURL(/\?tab=hero/)
      await expect(page.getByRole('heading', { name: /Hero & Intro Section/i })).toBeVisible()
      await expect(page.getByPlaceholder('https://... or /intro.mp4')).toBeVisible()

      await page.getByRole('button', { name: 'About Me', exact: true }).click()
      await expect(page.getByRole('heading', { name: /About, Highlights & Achievements/i })).toBeVisible()
      await page.getByRole('button', { name: 'Services', exact: true }).click()
      await expect(page.getByPlaceholder('Search services...')).toBeVisible()
      await page.getByRole('button', { name: 'Social Links', exact: true }).click()
      await expect(page.getByRole('button', { name: /Add Social Link/i })).toBeVisible()
      await page.getByRole('button', { name: 'Projects', exact: true }).click()
      await expect(page.getByPlaceholder('Search projects...')).toBeVisible()
      await page.getByRole('button', { name: 'Skills', exact: true }).click()
      await expect(page.getByPlaceholder('Search skills...')).toBeVisible()
      await page.getByRole('button', { name: /Add Skill/i }).click()
      const modal = page.locator('[role="dialog"]').last()
      await modal.locator('input[type="text"]').first().fill('Kubernetes')
      await modal.getByRole('button', { name: /Add Custom/i }).click()
      await modal.getByPlaceholder('e.g. Cloud & AWS, Agentic AI').fill('Cloud Native')
      await modal.getByRole('button', { name: /Save Skill/i }).click()
      await expect(page.getByText('Kubernetes')).toBeVisible()
      await page.getByRole('button', { name: /Rename \/ Edit Category/i }).click()
      await page.locator('form select').first().selectOption('Cloud Native')
      await page.getByPlaceholder('New category name...').fill('Cloud & Platform')
      await page.getByRole('button', { name: 'Apply', exact: true }).click()
      await expect(page.getByRole('button', { name: /Cloud & Platform \(1\)/i })).toBeVisible()

      await page.getByRole('button', { name: 'Blog Posts', exact: true }).click()
      await expect(page.getByPlaceholder('Search posts...')).toBeVisible()
      await page.getByRole('button', { name: 'Messages', exact: true }).click()
      await expect(page.getByPlaceholder('Search sender, subject, text...')).toBeVisible()
      await page.getByRole('button', { name: 'Settings', exact: true }).click()
      await expect(page.getByPlaceholder('React · FastAPI · Tailwind CSS')).toBeVisible()
      await expect(page.getByText(/Maintenance Mode \(Hides Public Site\)/i)).toBeVisible()

      await page.getByRole('button', { name: /Section Copy & Branding/i }).click()
      await expect(page.getByText(/Brand Name & Category Order/i)).toBeVisible()
      await page.getByPlaceholder('Engineering Capabilities', { exact: true }).fill('Tech Toolbox')
      await page.getByRole('button', { name: /Save Section Copy & Branding/i }).click()
      await expect(page.getByText(/Site copy & branding saved/i)).toBeVisible()
    }

    // Mobile responsiveness check on 375x812 (zero horizontal overflow, mobile zoom + Quick Search)
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto('/')
    await expect(page.locator('#home')).toBeVisible()
    if (adminPass) {
      await expect(page.locator('#skills').getByRole('heading', { name: 'Tech Toolbox' })).toBeVisible()
      await expect(page.locator('#skills').getByRole('heading', { name: 'Cloud & Platform' })).toBeVisible()
      await expect(page.locator('#skills').getByText('Kubernetes')).toBeVisible()
    }
    const mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
    expect(mobileOverflow).toBe(false)
    await page.getByRole('button', { name: /Open navigation menu/i }).click()
    await expect(page.getByRole('button', { name: /Quick Search/i })).toBeVisible()
    await page.getByRole('button', { name: /Close navigation menu/i }).click()
    await page.getByRole('button', { name: /Preview CV/i }).click()
    const mobileResume = page.getByRole('dialog', { name: /Resume Preview/i })
    await expect(mobileResume.getByRole('button', { name: /Zoom in PDF/i })).toBeVisible()
    await mobileResume.getByRole('button', { name: /Close resume preview/i }).click()

    expect(pageErrors).toEqual([])
    expect(consoleErrors).toEqual([])
  })
})
