import { expect, test } from '@playwright/test';

/**
 * Smoke E2E mínimo pero con dientes: cada test ejercita una interacción real
 * del sitio y fallaría si el HTML compilado la pierde (p. ej. el panel PROPS
 * de ComponentPreview, que Astro descartaba en silencio por dos </div>
 * sobrantes y ningún test unitario detectaba).
 */

test('la home carga con su título principal', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/ryukami-ui/i);
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
});

test('las pestañas PREVIEW / CODE / PROPS de ComponentPreview funcionan', async ({ page }) => {
  await page.goto('/');

  // Primer preview con pestaña PROPS (el primero de la home documenta Button).
  // Hay .tui-window envolviendo previews: nos quedamos con la más interna
  // (sin otra ventana con tabs PROPS dentro).
  const preview = page
    .locator('.tui-window:has(.tab-btn[data-tab="props"]):not(:has(.tui-window .tab-btn[data-tab="props"]))')
    .first();
  await expect(preview).toBeVisible();

  await preview.locator('.tab-btn[data-tab="code"]').click();
  await expect(preview.locator('.code-content')).toBeVisible();
  await expect(preview.locator('.preview-content')).toBeHidden();

  await preview.locator('.tab-btn[data-tab="props"]').click();
  await expect(preview.locator('.props-content')).toBeVisible();
  await expect(preview.locator('.props-content')).toContainText('Prop');

  await preview.locator('.tab-btn[data-tab="preview"]').click();
  await expect(preview.locator('.preview-content')).toBeVisible();
  await expect(preview.locator('.props-content')).toBeHidden();
});

test('la ficha de un componente renderiza el panel PROPS en el HTML', async ({ page }) => {
  await page.goto('/docs/components/button/');
  // Regresión directa del bug de markup: el panel debe existir en el DOM.
  await expect(page.locator('.props-content').first()).toBeAttached();
});

test('Ctrl+K abre la paleta de comandos, filtra y Escape la cierra', async ({ page }) => {
  await page.goto('/');

  await page.keyboard.press('Control+k');
  const dialog = page.locator('#scorch-cmd-palette');
  await expect(dialog).toBeVisible();

  await page.locator('#cmd-search-input').fill('button');
  await expect(page.locator('#cmd-list')).toContainText(/button/i);

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('el toggle de tema alterna la clase dark en <html>', async ({ page }) => {
  await page.goto('/');
  const html = page.locator('html');
  const wasDark = await html.evaluate((el) => el.classList.contains('dark'));

  await page.locator('[data-action="toggle-theme"]').first().click();
  if (wasDark) {
    await expect(html).not.toHaveClass(/\bdark\b/);
  } else {
    await expect(html).toHaveClass(/\bdark\b/);
  }

  await page.locator('[data-action="toggle-theme"]').first().click();
  if (wasDark) {
    await expect(html).toHaveClass(/\bdark\b/);
  } else {
    await expect(html).not.toHaveClass(/\bdark\b/);
  }
});

test('el modal de la documentación abre con su botón y cierra con Escape', async ({ page }) => {
  await page.goto('/docs/components/modal/');

  await page.getByRole('button', { name: /ABRIR MODAL TUI/i }).click();
  const modal = page.locator('#modal-slug-demo');
  await expect(modal).toBeVisible();
  await expect(modal).toContainText(/Diálogo modal nativo/i);

  await page.keyboard.press('Escape');
  await expect(modal).toBeHidden();
});
