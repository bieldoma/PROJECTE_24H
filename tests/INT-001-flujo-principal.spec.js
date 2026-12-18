import { expect, test } from '@playwright/test';

// FLUJO E2E DEL PLAN 001: se ejecuta con Playwright MCP contra 5173 y 3000.
// Requisitos: backend con DATA_DIR temporal, YOUTUBE_API_KEY vacía y data/ real intacto.
test.describe('INT-001 flujo principal', function describeMainFlow() {
  test('INT-001-flujo principal de admin y público sin pulsar Cercar', async function mainFlow({ page }) {
    const youtubeRequests = [];
    const consoleErrors = [];

    page.on('request', function trackRequest(request) {
      if (request.url().includes('googleapis.com/youtube')) {
        youtubeRequests.push(request.url());
      }
    });
    page.on('console', function trackConsole(message) {
      if (message.type() === 'error') {
        consoleErrors.push(message.text());
      }
    });

    // 1. Abrir /login y ver los dos formularios en catalán.
    await page.goto('http://localhost:5173/login');
    await expect(page.getByRole('heading', { name: 'Iniciar sessió' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Registrar administrador' })).toBeVisible();
    await expect(page.getByLabel('Correu electrònic').first()).toBeVisible();
    await expect(page.getByLabel('Contrasenya').first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Registrar-se' })).toBeVisible();

    // 2. Registrar el admin inicial y comprobar redirección a /challenges.
    await page.locator('#register-email').fill('admin@example.com');
    await page.locator('#register-password').fill('password123');
    await page.getByRole('button', { name: 'Registrar-se' }).click();
    await expect(page).toHaveURL(/\/challenges$/);
    await expect(page.getByRole('heading', { name: 'Reptes' })).toBeVisible();

    // 3. Crear un reto con hashtag, fecha futura y material del desplegable.
    await page.getByRole('link', { name: 'Crear repte' }).first().click();
    await expect(page).toHaveURL(/\/challenges\/new$/);
    await page.locator('#challenge-hashtag').fill('#reciclatge');
    await page.locator('#challenge-end-date').fill('2099-12-31');
    await page.locator('#challenge-material').selectOption({ label: 'plástico' });
    await page.getByRole('button', { name: 'Crear repte' }).click();
    await expect(page).toHaveURL(/\/challenges\/[0-9a-f-]+$/);
    await expect(page.getByRole('heading', { name: '#reciclatge' })).toBeVisible();
    await expect(page.getByText('Material: plástico')).toBeVisible();
    await expect(page.getByText('Data límit: 2099-12-31')).toBeVisible();

    // 4. Ir a /challenges, filtrar por el hashtag creado y ver la tarjeta.
    await page.goto('http://localhost:5173/challenges');
    await page.locator('#hashtag-filter').fill('#reciclatge');
    await page.getByRole('button', { name: 'Filtrar' }).click();
    await expect(page.locator('.challenge-card')).toHaveCount(1);
    await expect(page.getByRole('heading', { name: '#reciclatge' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Veure classificació' })).toBeVisible();

    // 5. Abrir el ranking del reto y comprobar el estado vacío sin vídeos.
    await page.getByRole('link', { name: 'Veure classificació' }).click();
    await expect(page).toHaveURL(/\/challenges\/[0-9a-f-]+$/);
    await expect(page.getByText('No hi ha vídeos.')).toBeVisible();

    // 6. Ir a /companies y comprobar búsqueda y estado vacío (sin pulsar Cercar).
    await page.goto('http://localhost:5173/companies');
    await expect(page.getByRole('heading', { name: 'Empreses' })).toBeVisible();
    await expect(page.locator('#company-name-filter')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cercar' })).toBeVisible();
    await expect(page.getByText('No hi ha empreses.')).toBeVisible();

    // 7. Cerrar sesión y comprobar que /challenges/new redirige a /login.
    await page.getByRole('button', { name: 'Tancar sessió' }).click();
    await expect(page.getByRole('link', { name: 'Iniciar sessió' })).toBeVisible();
    await page.goto('http://localhost:5173/challenges/new');
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Iniciar sessió' })).toBeVisible();

    expect(youtubeRequests).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
