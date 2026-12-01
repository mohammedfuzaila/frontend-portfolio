import { test, expect } from '@playwright/test'

const BACKEND_HEALTH = 'http://127.0.0.1:8000/api/health/'

test.describe('Portfolio Site E2E', () => {
  test('renders hero, resume CTA, theme toggle, and 404 route', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByRole('heading', { level: 1 })).toContainText('Anaikar Mohammed Fuzail')
    await expect(page.getByRole('link', { name: /Download Resume/i })).toBeVisible()

    const html = page.locator('html')
    const initialTheme = await html.getAttribute('data-theme')
    await page.getByRole('button', { name: /Switch to (Light|Dark) Mode/i }).first().click()
    const nextTheme = await html.getAttribute('data-theme')
    expect(nextTheme).not.toBe(initialTheme)

    await page.goto('/this-route-does-not-exist')
    await expect(page.getByRole('heading', { name: /Page Not Found/i })).toBeVisible()
  })

  test('admin login page does not expose default credentials', async ({ page }) => {
    await page.goto('/admin')
    await expect(page.getByRole('heading', { name: /Admin Portal/i })).toBeVisible()
    await expect(page.locator('body')).not.toContainText('Default:')
  })

  test('full-stack flow when Django backend is running', async ({ page, request }) => {
    const backendUp = await request
      .get(BACKEND_HEALTH, { timeout: 2500 })
      .then((res) => res.ok())
      .catch(() => false)
    test.skip(!backendUp, 'Local Django backend is not running')

    await page.goto('/')

    // Verify separate Experience and Education sections render from backend
    await expect(page.locator('#experience')).toContainText('Onsys Infotech')
    await expect(page.locator('#education')).toContainText('Master of Computer Applications')

    // Open a project modal and close with Escape
    await page.locator('#projects').getByText('TokenX: Clinic Token & Live Queue Platform').first().click()
    await expect(page.getByRole('button', { name: /Close project modal/i })).toBeVisible()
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
    }
  })
})
