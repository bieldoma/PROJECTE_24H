import { expect, test } from '@playwright/test';

// FLUJO E2E DEL SPRINT 2 (PLAN 002): se ejecuta con Playwright MCP contra 5173 y 3000.
// Requisitos: backend con DATA_DIR temporal sembrado con un admin, dos empresas,
// un reto activo con vídeos y un reto acabado con vídeos; YOUTUBE_API_KEY vacía y data/ real intacto.
test.describe('INT-002 flujo del sprint 2', function describeSprint2Flow() {
  test('INT-002-dashboard, detalle de reto, ganador, detalle de empresa y acceso público', async function sprint2Flow({ page }) {
    const youtubeRequests = [];
    const consoleErrors = [];

    page.on('request', function trackRequest(request) {
      if (request.url().includes('googleapis.com/youtube')) {
        youtubeRequests.push(request.url());
      }
    });
    page.on('console', function trackConsole(message) {
      if (message.type() === 'error' && !message.text().includes('favicon.ico')) {
        consoleErrors.push(message.text());
      }
    });

    // 1. Login admin y visita a /dashboard: contadores, retos activos y retos acabados.
    await page.goto('http://localhost:5173/login');
    await expect(page.getByRole('heading', { name: 'Iniciar sessió' })).toBeVisible();
    await page.locator('#login-email').fill('admin@example.com');
    await page.locator('#login-password').fill('password123');
    await page.getByRole('button', { name: 'Iniciar sessió' }).click();
    await expect(page).toHaveURL(/\/challenges$/);
    await expect(page.getByRole('link', { name: 'Panell' })).toBeVisible();
    await page.getByRole('link', { name: 'Panell' }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole('heading', { name: 'Panell' })).toBeVisible();

    const statCards = page.locator('.stat-card');
    await expect(statCards).toHaveCount(4);
    await expect(statCards.nth(0)).toContainText('Reptes');
    await expect(statCards.nth(0)).toContainText('2');
    await expect(statCards.nth(1)).toContainText('Actius');
    await expect(statCards.nth(1)).toContainText('1');
    await expect(statCards.nth(2)).toContainText('Acabats');
    await expect(statCards.nth(2)).toContainText('1');
    await expect(statCards.nth(3)).toContainText('Empreses');
    await expect(statCards.nth(3)).toContainText('2');

    const activeList = page.locator('.dashboard-list').nth(0);
    await expect(activeList.getByRole('heading', { name: 'Reptes actius' })).toBeVisible();
    const activeItem = activeList.locator('.dashboard-list__item');
    await expect(activeItem).toHaveCount(1);
    const activeLink = activeItem.getByRole('link', { name: '#vidre' });
    await expect(activeLink).toHaveAttribute('href', '/challenges/ch-active/videos');
    await expect(activeItem).toContainText('Material: vidrio');
    await expect(activeItem).toContainText('Data límit: 2027-01-31');

    const finishedList = page.locator('.dashboard-list').nth(1);
    await expect(finishedList.getByRole('heading', { name: 'Reptes acabats' })).toBeVisible();
    const finishedItem = finishedList.locator('.dashboard-list__item');
    await expect(finishedItem).toHaveCount(1);
    await expect(finishedItem.getByRole('link', { name: '#reciclatge' })).toHaveAttribute(
      'href',
      '/challenges/ch-finished/videos',
    );
    await expect(finishedItem).toContainText('Material: aluminio');
    await expect(finishedItem).toContainText('Data límit: 2026-11-30');
    await expect(finishedItem).toContainText('Guanyador: Reciclatges SA');

    // 2. Desde el dashboard, detalle del reto activo: cabecera, vídeos, canal y botón Cercar admin.
    await activeLink.click();
    await expect(page).toHaveURL(/\/challenges\/ch-active\/videos$/);
    await expect(page.getByRole('heading', { name: '#vidre' })).toBeVisible();
    await expect(page.getByText('Material: vidrio')).toBeVisible();
    await expect(page.getByText('Data límit: 2027-01-31')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cercar' })).toBeVisible();

    const activeRows = page.locator('.videos-table tbody tr');
    await expect(activeRows).toHaveCount(2);
    const firstRow = activeRows.nth(0);
    const firstTitleLink = firstRow.getByRole('link', { name: 'Reciclatge de vidre' });
    await expect(firstTitleLink).toHaveAttribute('href', 'https://www.youtube.com/watch?v=act-1');
    await expect(firstTitleLink).toHaveAttribute('target', '_blank');
    await expect(firstRow.getByRole('link', { name: 'Reciclatges SA' })).toHaveAttribute(
      'href',
      '/companies/co-alfa',
    );
    await expect(firstRow).toContainText('1200');
    await expect(firstRow).toContainText('90');
    const secondRow = activeRows.nth(1);
    await expect(secondRow).toContainText('Short');
    await expect(secondRow.getByRole('link', { name: 'Verd Net' })).toHaveAttribute(
      'href',
      '/companies/co-beta',
    );
    await expect(page.locator('.winner-card')).toHaveCount(0);

    // 3. Detalle del reto acabado: ganador visible con el nombre de la empresa ganadora.
    await page.goto('http://localhost:5173/dashboard');
    const finishedLink = page.locator('.dashboard-list').nth(1).getByRole('link', {
      name: '#reciclatge',
    });
    await finishedLink.click();
    await expect(page).toHaveURL(/\/challenges\/ch-finished\/videos$/);
    await expect(page.getByRole('heading', { name: '#reciclatge' })).toBeVisible();
    const winnerCard = page.locator('.winner-card');
    await expect(winnerCard).toBeVisible();
    await expect(winnerCard).toContainText('Guanyador');
    await expect(winnerCard.getByRole('link', { name: 'Reciclatges SA' })).toHaveAttribute(
      'href',
      '/companies/co-alfa',
    );
    await expect(winnerCard).toContainText('Visites: 1500');
    await expect(winnerCard).toContainText("M'agrada: 120");
    await expect(page.getByRole('button', { name: 'Cercar' })).toBeVisible();
    await expect(page.locator('.videos-table tbody tr')).toHaveCount(3);

    // 4. Detalle de la empresa desde un vídeo del reto activo: victorias y retos.
    await page.goto('http://localhost:5173/challenges/ch-active/videos');
    await page
      .locator('.videos-table tbody tr')
      .nth(0)
      .getByRole('link', { name: 'Reciclatges SA' })
      .click();
    await expect(page).toHaveURL(/\/companies\/co-alfa$/);
    const companyHeader = page.locator('.company-header');
    await expect(companyHeader.getByRole('heading', { name: 'Reciclatges SA' })).toBeVisible();
    await expect(companyHeader).toContainText('@reciclatges');
    await expect(companyHeader).toContainText('Empresa de reciclatge');
    await expect(companyHeader.locator('.company-header__wins-value')).toHaveText('1');

    const companyRows = page.locator('.company-challenges__table tbody tr');
    await expect(companyRows).toHaveCount(2);
    const activeCompanyRow = companyRows.nth(0);
    await expect(activeCompanyRow.getByRole('link', { name: '#vidre' })).toHaveAttribute(
      'href',
      '/challenges/ch-active/videos',
    );
    await expect(activeCompanyRow.locator('.winner-badge')).toHaveCount(0);
    await expect(activeCompanyRow).toContainText('1200');
    const finishedCompanyRow = companyRows.nth(1);
    await expect(finishedCompanyRow.getByRole('link', { name: '#reciclatge' })).toHaveAttribute(
      'href',
      '/challenges/ch-finished/videos',
    );
    await expect(finishedCompanyRow.locator('.winner-badge')).toBeVisible();
    await expect(finishedCompanyRow).toContainText('Guanyador');
    await expect(finishedCompanyRow).toContainText('1500');
    await expect(finishedCompanyRow).toContainText('120');
    await expect(finishedCompanyRow).toContainText('2');

    // 5. Público sin sesión: detalle de reto y de empresa accesibles; /dashboard redirige a login.
    await page.getByRole('button', { name: 'Tancar sessió' }).click();
    await expect(page.getByRole('link', { name: 'Iniciar sessió' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Panell' })).toHaveCount(0);

    await page.goto('http://localhost:5173/dashboard');
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Iniciar sessió' })).toBeVisible();

    await page.goto('http://localhost:5173/challenges/ch-active/videos');
    await expect(page.getByRole('heading', { name: '#vidre' })).toBeVisible();
    await expect(page.locator('.videos-table tbody tr')).toHaveCount(2);
    await expect(page.getByRole('button', { name: 'Cercar' })).toHaveCount(0);

    await page.goto('http://localhost:5173/companies/co-alfa');
    await expect(page.getByRole('heading', { name: 'Reciclatges SA' })).toBeVisible();
    await expect(page.locator('.company-header__wins-value')).toHaveText('1');
    await expect(page.locator('.company-challenges__table tbody tr')).toHaveCount(2);

    expect(youtubeRequests).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
