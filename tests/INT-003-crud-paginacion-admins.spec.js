import { expect, test } from '@playwright/test';

// FLUJO E2E DEL PLAN 004: se ejecuta con Playwright MCP contra 5173 y 3000.
// Requisitos: backend con DATA_DIR temporal sembrado con 12 retos (6 activos y 6 caducados),
// una empresa co-alfa con un vídeo en ch-a4 y users.json vacío; YOUTUBE_API_KEY vacía y data/ real intacto.
test.describe('INT-003 CRUD, paginación y administradores', function describePlan004Flow() {
  test('INT-003-flujo completo de admins, paginación, CRUD de retos y empresas y navegación', async function plan004Flow({ page }) {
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

    function adminRow(email) {
      return page.locator('.admins-list__item').filter({ hasText: email });
    }

    function cardItem(challengeId) {
      return page.locator('.challenge-list-item').filter({
        has: page.locator(`a.challenge-card__link[href="/challenges/${challengeId}"]`),
      });
    }

    async function challengeLinks() {
      return page.locator('.challenge-card__link').evaluateAll(function readHrefs(links) {
        return links.map(function getHref(link) {
          return link.getAttribute('href');
        });
      });
    }

    // PRUEBA LOS TRES CIERRES DEL MODAL (×, OVERLAY Y ESCAPE) Y LO DEJA ABIERTO OTRA VEZ.
    async function closeModalGestures(openModal, modalName) {
      const modal = page.getByRole('dialog', { name: modalName });

      await openModal();
      await expect(modal).toBeVisible();
      await modal.locator('.app-modal__close').click();
      await expect(modal).toHaveCount(0);

      await openModal();
      await expect(modal).toBeVisible();
      await page.locator('.app-modal').click({ position: { x: 5, y: 5 } });
      await expect(modal).toHaveCount(0);

      await openModal();
      await expect(modal).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(modal).toHaveCount(0);

      await openModal();
      await expect(modal).toBeVisible();
    }

    // 1. Primer admin desde users.json vacío, segundo admin y borrado con modal.
    await page.goto('http://localhost:5173/login');
    await page.getByRole('button', { name: "Registre inicial d'administrador" }).click();
    await expect(page.getByRole('heading', { name: 'Registre inicial' })).toBeVisible();
    await page.locator('#register-email').fill('admin@example.com');
    await page.locator('#register-password').fill('password123');
    await page.locator('#register-submit-btn').click();
    await expect(page).toHaveURL(/\/challenges$/);
    await expect(page.getByRole('link', { name: 'Administradors' })).toBeVisible();

    await page.getByRole('link', { name: 'Administradors' }).click();
    await expect(page).toHaveURL(/\/admins$/);
    await expect(page.getByRole('heading', { name: 'Administradors', exact: true })).toBeVisible();
    await expect(adminRow('admin@example.com')).toBeVisible();
    await expect(adminRow('admin@example.com').getByRole('button', { name: 'Eliminar' })).toBeDisabled();

    await page.locator('#admin-email').fill('admin2@example.com');
    await page.locator('#admin-password').fill('password123');
    await page.getByRole('button', { name: 'Crear administrador' }).click();
    await expect(page.locator('.admins-list__item')).toHaveCount(2);
    await expect(adminRow('admin2@example.com')).toBeVisible();

    // Login del segundo admin: ve /admins y su propia fila no se puede borrar.
    await page.getByRole('button', { name: 'Tancar sessió' }).click();
    await expect(page).toHaveURL(/\/login$/);
    await page.locator('#login-email').fill('admin2@example.com');
    await page.locator('#login-password').fill('password123');
    await page.getByRole('button', { name: 'Iniciar sessió' }).click();
    await expect(page).toHaveURL(/\/challenges$/);
    await page.getByRole('link', { name: 'Administradors' }).click();
    await expect(adminRow('admin2@example.com').getByRole('button', { name: 'Eliminar' })).toBeDisabled();
    await expect(adminRow('admin@example.com').getByRole('button', { name: 'Eliminar' })).toBeEnabled();

    // Vuelta al primer admin y borrado del segundo con cierres ×, overlay y Escape.
    await page.getByRole('button', { name: 'Tancar sessió' }).click();
    await expect(page).toHaveURL(/\/login$/);
    await page.locator('#login-email').fill('admin@example.com');
    await page.locator('#login-password').fill('password123');
    await page.getByRole('button', { name: 'Iniciar sessió' }).click();
    await expect(page).toHaveURL(/\/challenges$/);
    await page.getByRole('link', { name: 'Administradors' }).click();
    await expect(page.locator('.admins-list__item')).toHaveCount(2);

    async function openAdminDeleteModal() {
      await adminRow('admin2@example.com').getByRole('button', { name: 'Eliminar' }).click();
    }
    await closeModalGestures(openAdminDeleteModal, 'Eliminar administrador');
    await expect(page.getByRole('dialog', { name: 'Eliminar administrador' })).toContainText('admin2@example.com');
    await page
      .getByRole('dialog', { name: 'Eliminar administrador' })
      .locator('.app-modal__footer button.ds-btn--primary')
      .click();
    await expect(page.getByRole('dialog', { name: 'Eliminar administrador' })).toHaveCount(0);
    await expect(adminRow('admin2@example.com')).toHaveCount(0);
    await expect(page.locator('.admins-list__item')).toHaveCount(1);
    await expect(adminRow('admin@example.com')).toBeVisible();

    // 2. Paginación de 12 retos: activos por endDate asc y caducados por endDate desc.
    await page.goto('http://localhost:5173/challenges');
    await expect(page.getByRole('heading', { name: 'Reptes' })).toBeVisible();
    await expect(page.getByText('Pàgina 1 de 2')).toBeVisible();
    await expect(page.locator('.challenge-card')).toHaveCount(10);
    expect(await challengeLinks()).toEqual([
      '/challenges/ch-a1',
      '/challenges/ch-a2',
      '/challenges/ch-a3',
      '/challenges/ch-a4',
      '/challenges/ch-a5',
      '/challenges/ch-a6',
      '/challenges/ch-e1',
      '/challenges/ch-e2',
      '/challenges/ch-e3',
      '/challenges/ch-e4',
    ]);
    await expect(page.getByRole('button', { name: 'Anterior' })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Següent' })).toBeEnabled();

    await page.getByRole('button', { name: 'Següent' }).click();
    await expect(page.getByText('Pàgina 2 de 2')).toBeVisible();
    await expect(page.locator('.challenge-card')).toHaveCount(2);
    expect(await challengeLinks()).toEqual(['/challenges/ch-e5', '/challenges/ch-e6']);
    await expect(page.getByRole('button', { name: 'Anterior' })).toBeEnabled();
    await expect(page.getByRole('button', { name: 'Següent' })).toBeDisabled();

    // El filtro hashtag se aplica antes de paginar y vuelve a la página 1.
    await page.locator('#hashtag-filter').fill('#especial');
    await page.getByRole('button', { name: 'Filtrar' }).click();
    await expect(page.getByText('Pàgina 1 de 1')).toBeVisible();
    await expect(page.locator('.challenge-card')).toHaveCount(2);
    expect(await challengeLinks()).toEqual(['/challenges/ch-a6', '/challenges/ch-e6']);
    await expect(page.getByRole('button', { name: 'Anterior' })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Següent' })).toBeDisabled();

    await page.locator('#hashtag-filter').fill('');
    await page.getByRole('button', { name: 'Filtrar' }).click();
    await expect(page.getByText('Pàgina 1 de 2')).toBeVisible();

    // 3. Editar reto desde el detalle con modal y PUT.
    await page.goto('http://localhost:5173/challenges/ch-a1/videos');
    await expect(page.getByRole('heading', { name: '#actiu1' })).toBeVisible();

    async function openDetailEditModal() {
      await page.getByRole('button', { name: 'Editar repte' }).click();
    }
    await closeModalGestures(openDetailEditModal, 'Editar repte');
    await expect(page.locator('#challenge-modal-hashtag')).toHaveValue('#actiu1');
    await expect(page.locator('#challenge-modal-end-date')).toHaveValue('2027-01-15');
    await expect(page.locator('#challenge-modal-material')).toHaveValue('plastic');
    await page.locator('#challenge-modal-hashtag').fill('#detall-editat');
    await page.locator('#challenge-modal-end-date').fill('2027-04-01');
    await page.locator('#challenge-modal-material').selectOption('paper');
    const detailPut = page.waitForResponse(function isDetailPut(response) {
      return response.url().endsWith('/api/challenges/ch-a1') && response.request().method() === 'PUT';
    });
    await page.getByRole('button', { name: 'Desar canvis' }).click();
    expect((await detailPut).status()).toBe(200);
    await expect(page.getByRole('dialog', { name: 'Editar repte' })).toHaveCount(0);
    await expect(page.getByRole('heading', { name: '#detall-editat' })).toBeVisible();
    await expect(page.getByText('Material: paper')).toBeVisible();
    await expect(page.getByText('Data límit: 2027-04-01')).toBeVisible();

    // Editar reto desde la tarjeta del listado con modal y PUT.
    await page.goto('http://localhost:5173/challenges');
    await expect(page.getByText('Pàgina 1 de 2')).toBeVisible();
    await cardItem('ch-a2').getByRole('button', { name: 'Editar' }).click();
    await expect(page.getByRole('dialog', { name: 'Editar repte' })).toBeVisible();
    await expect(page.locator('#challenge-modal-hashtag')).toHaveValue('#actiu2');
    await expect(page.locator('#challenge-modal-material option')).toHaveCount(5);
    await page.locator('#challenge-modal-hashtag').fill('#llista-editat');
    await page.locator('#challenge-modal-end-date').fill('2027-02-25');
    await page.locator('#challenge-modal-material').selectOption('cartró');
    const listPut = page.waitForResponse(function isListPut(response) {
      return response.url().endsWith('/api/challenges/ch-a2') && response.request().method() === 'PUT';
    });
    await page.getByRole('button', { name: 'Desar canvis' }).click();
    expect((await listPut).status()).toBe(200);
    await expect(page.getByRole('dialog', { name: 'Editar repte' })).toHaveCount(0);
    await expect(cardItem('ch-a2').getByRole('heading', { name: '#llista-editat' })).toBeVisible();
    await expect(cardItem('ch-a2')).toContainText('Material: cartró');

    // Eliminar reto desde el detalle con modal de confirmación y redirección a /challenges.
    await page.goto('http://localhost:5173/challenges/ch-a3/videos');
    await expect(page.getByRole('heading', { name: '#actiu3' })).toBeVisible();

    async function openDetailDeleteModal() {
      await page.getByRole('button', { name: 'Eliminar repte' }).click();
    }
    await closeModalGestures(openDetailDeleteModal, 'Eliminar repte');
    await expect(page.getByRole('dialog', { name: 'Eliminar repte' })).toContainText('#actiu3');
    const deleteResponse = page.waitForResponse(function isChallengeDelete(response) {
      return response.url().endsWith('/api/challenges/ch-a3') && response.request().method() === 'DELETE';
    });
    await page.locator('.challenge-delete-modal__confirm').click();
    expect((await deleteResponse).status()).toBe(204);
    await expect(page).toHaveURL(/\/challenges$/);
    await expect(page.getByText('Pàgina 1 de 2')).toBeVisible();
    expect(await challengeLinks()).not.toContain('/challenges/ch-a3');

    // 4. Crear empresa desde el botón «Crear empresa» y editarla/eliminarla desde el detalle con modales.
    await page.goto('http://localhost:5173/companies');
    await expect(page.getByRole('heading', { name: 'Empreses' })).toBeVisible();
    await page.getByRole('link', { name: 'Crear empresa' }).click();
    await expect(page).toHaveURL(/\/companies\/new$/);
    await expect(page.getByRole('heading', { name: 'Crear empresa' })).toBeVisible();
    await page.locator('#company-id').fill('co-nova');
    await page.locator('#company-name').fill('Empresa Nova');
    await page.locator('#company-handle').fill('@empresanova');
    await page.locator('#company-description').fill('Descripció inicial');
    await page.locator('#company-thumbnail-url').fill('');
    const createResponse = page.waitForResponse(function isCompanyCreate(response) {
      return response.url().endsWith('/api/companies') && response.request().method() === 'POST';
    });
    await page.locator('.challenge-create-actions button[type="submit"]').click();
    expect((await createResponse).status()).toBe(201);
    await expect(page).toHaveURL(/\/companies\/co-nova$/);
    await expect(page.getByRole('heading', { name: 'Empresa Nova' })).toBeVisible();
    await expect(page.locator('.company-header__handle')).toHaveText('@empresanova');
    await expect(page.locator('.company-header__description')).toHaveText('Descripció inicial');

    async function openCompanyEditModal() {
      await page.getByRole('button', { name: 'Editar empresa' }).click();
    }
    await closeModalGestures(openCompanyEditModal, 'Editar empresa');
    await expect(page.locator('#edit-company-id')).toHaveValue('co-nova');
    await expect(page.locator('#edit-company-id')).toHaveAttribute('readonly', '');
    await expect(page.locator('#edit-company-name')).toHaveValue('Empresa Nova');
    await expect(page.locator('#edit-company-handle')).toHaveValue('@empresanova');
    await expect(page.locator('#edit-company-description')).toHaveValue('Descripció inicial');
    await page.locator('#edit-company-name').fill('Empresa Nova Editada');
    await page.locator('#edit-company-handle').fill('@novacanal');
    await page.locator('#edit-company-description').fill('Descripció editada');
    const companyPut = page.waitForResponse(function isCompanyPut(response) {
      return response.url().endsWith('/api/companies/co-nova') && response.request().method() === 'PUT';
    });
    await page.getByRole('button', { name: 'Desar canvis' }).click();
    expect((await companyPut).status()).toBe(200);
    await expect(page.getByRole('dialog', { name: 'Editar empresa' })).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Empresa Nova Editada' })).toBeVisible();
    await expect(page.locator('.company-header__handle')).toHaveText('@novacanal');
    await expect(page.locator('.company-header__description')).toHaveText('Descripció editada');

    async function openCompanyDeleteModal() {
      await page.getByRole('button', { name: 'Eliminar empresa' }).click();
    }
    await closeModalGestures(openCompanyDeleteModal, 'Eliminar empresa');
    await expect(page.getByRole('dialog', { name: 'Eliminar empresa' })).toContainText(
      'Empresa Nova Editada',
    );
    const companyDelete = page.waitForResponse(function isCompanyDelete(response) {
      return response.url().endsWith('/api/companies/co-nova') && response.request().method() === 'DELETE';
    });
    await page
      .getByRole('dialog', { name: 'Eliminar empresa' })
      .locator('.app-modal__footer button.ds-btn--primary')
      .click();
    expect((await companyDelete).status()).toBe(204);
    await expect(page).toHaveURL(/\/companies$/);
    await expect(page.getByRole('heading', { name: 'Empreses' })).toBeVisible();
    await expect(page.locator('.company-list')).toContainText('Reciclatges SA');
    await expect(page.locator('.company-list')).not.toContainText('Empresa Nova Editada');
    expect(await page.locator('.company-card__link').evaluateAll(function readCompanyHrefs(links) {
      return links.map(function getHref(link) {
        return link.getAttribute('href');
      });
    })).toEqual(['/companies/co-alfa']);

    // 5. Navegación desde el detalle de reto a la empresa y vuelta con «Tornar a Reptes».
    await page.goto('http://localhost:5173/challenges/ch-a4/videos');
    await expect(page.getByRole('heading', { name: '#actiu4' })).toBeVisible();
    await page
      .locator('.videos-table tbody tr')
      .first()
      .getByRole('link', { name: 'Reciclatges SA' })
      .click();
    await expect(page).toHaveURL(/\/companies\/co-alfa\?from=challenge&challengeId=ch-a4$/);
    await expect(page.getByRole('heading', { name: 'Reciclatges SA' })).toBeVisible();
    const backLink = page.getByRole('link', { name: 'Tornar a Reptes' });
    await expect(backLink).toBeVisible();
    await expect(backLink).toHaveAttribute('href', '/challenges/ch-a4/videos');
    await backLink.click();
    await expect(page).toHaveURL(/\/challenges\/ch-a4\/videos$/);
    await expect(page.getByRole('heading', { name: '#actiu4' })).toBeVisible();

    expect(youtubeRequests).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
