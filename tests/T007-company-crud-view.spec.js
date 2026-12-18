import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import { routes } from '../frontend/src/router/index.js';
import { TOKEN_STORAGE_KEY } from '../frontend/src/services/api.js';
import CompanyDetailView from '../frontend/src/views/company-detail-view.vue';
import CompanyFormView from '../frontend/src/views/company-form-view.vue';
import CompanyListView from '../frontend/src/views/company-list-view.vue';

function jsonResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async function parseJson() {
      return body;
    },
  };
}

function apiPath(url) {
  const text = String(url);
  const index = text.indexOf('/api/');
  return index >= 0 ? text.slice(index + 4) : text;
}

const company = {
  companyId: 'co1',
  youtubeChannelId: 'co1',
  name: 'Reciclatges SA',
  handle: '@reciclatges',
  thumbnailUrl: 'https://example.test/reciclatges.png',
  description: 'Empresa de reciclatge',
  createdAt: '2026-12-10T10:00:00.000Z',
  updatedAt: '2026-12-17T10:00:00.000Z',
};

const companyDetail = {
  ...company,
  wins: 0,
  challenges: [],
};

async function mountView(component, path) {
  const pinia = createPinia();
  setActivePinia(pinia);
  const memoryRouter = createRouter({ history: createMemoryHistory(), routes });
  await memoryRouter.push(path);
  await memoryRouter.isReady();
  const wrapper = mount(component, { global: { plugins: [pinia, memoryRouter] } });
  await flushPromises();
  return { wrapper, router: memoryRouter };
}

async function mountFormView(path) {
  return mountView(CompanyFormView, path);
}

async function mountListView() {
  return mountView(CompanyListView, '/companies');
}

async function mountDetailView(path = '/companies/co1') {
  return mountView(CompanyDetailView, path);
}

function findButton(wrapper, text) {
  return wrapper.findAll('button').find(function matchesText(button) {
    return button.text().trim() === text;
  });
}

function getModal(wrapper) {
  return wrapper.find('.app-modal');
}

function findModalCancel(wrapper) {
  return getModal(wrapper)
    .findAll('button')
    .find(function isCancel(button) {
      return button.text().trim() === 'Cancel·lar';
    });
}

function findModalConfirm(wrapper) {
  return getModal(wrapper)
    .findAll('button')
    .find(function isConfirm(button) {
      if (button.classes().includes('app-modal__close')) {
        return false;
      }
      const text = button.text().trim();
      return text !== '×' && text !== 'Cancel·lar';
    });
}

async function submitModalForm(wrapper) {
  const form = getModal(wrapper).find('form');
  await form.trigger('submit');
  await flushPromises();
}

async function pressEscape(wrapper) {
  for (const selector of ['.app-modal__dialog', '.app-modal']) {
    const target = wrapper.find(selector);
    if (target.exists()) {
      await target.trigger('keydown', { key: 'Escape' });
      await flushPromises();
    }
    if (!getModal(wrapper).exists()) {
      return;
    }
  }
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  await flushPromises();
}

beforeEach(function resetBrowserState() {
  localStorage.clear();
});

afterEach(function restoreGlobals() {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('T007 rutas de CRUD de empresas', function describeCompanyCrudRoutes() {
  it('T007-rutes /companies/new i /companies/:companyId/edit requereixen admin', function protectsCompanyFormRoutes() {
    const createRoute = routes.find(function findCreate(entry) {
      return entry.path === '/companies/new';
    });
    expect(createRoute).toBeDefined();
    expect(createRoute.component).toBe(CompanyFormView);
    expect(createRoute.meta?.requiresAdmin).toBe(true);

    const editRoute = routes.find(function findEdit(entry) {
      return entry.path === '/companies/:companyId/edit';
    });
    expect(editRoute).toBeDefined();
    expect(editRoute.component).toBe(CompanyFormView);
    expect(editRoute.meta?.requiresAdmin).toBe(true);
  });
});

describe('T007 alta y edición de empresa', function describeCompanyFormView() {
  it('T007-alta envia POST amb els camps i navega al detall', async function createsCompanyFromForm() {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
    const fetchMock = vi.fn(async function mockFetch(url, options) {
      if (apiPath(url) === '/companies' && options?.method === 'POST') {
        const body = JSON.parse(options.body);
        return jsonResponse({ ...company, ...body, youtubeChannelId: body.companyId }, 201);
      }
      return jsonResponse({}, 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper, router: memoryRouter } = await mountFormView('/companies/new');

    expect(fetchMock).toHaveBeenCalledTimes(0);
    expect(wrapper.text()).toContain('Crear empresa');
    await wrapper.find('#company-id').setValue('UC-nova');
    await wrapper.find('#company-name').setValue('Nova Empresa');
    await wrapper.find('#company-handle').setValue('@nova');
    await wrapper.find('#company-description').setValue('Descripció nova');
    await wrapper.find('#company-thumbnail-url').setValue('https://example.test/nova.png');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const postCall = fetchMock.mock.calls[0];
    expect(apiPath(postCall[0])).toBe('/companies');
    expect(postCall[1].method).toBe('POST');
    expect(postCall[1].headers.Authorization).toBe('Bearer jwt-admin');
    expect(JSON.parse(postCall[1].body)).toEqual({
      companyId: 'UC-nova',
      name: 'Nova Empresa',
      handle: '@nova',
      description: 'Descripció nova',
      thumbnailUrl: 'https://example.test/nova.png',
    });
    expect(memoryRouter.currentRoute.value.fullPath).toBe('/companies/UC-nova');
  });

  it('T007-validació i error de duplicat en català en l’alta', async function validatesAndTranslatesErrors() {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
    const fetchMock = vi.fn(async function mockFetch(url, options) {
      if (apiPath(url) === '/companies' && options?.method === 'POST') {
        return jsonResponse(
          { error: { code: 'COMPANY_ALREADY_EXISTS', message: 'Company already exists' } },
          409,
        );
      }
      return jsonResponse({}, 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper, router: memoryRouter } = await mountFormView('/companies/new');

    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(wrapper.find('[role="alert"]').text()).toBe(
      'Revisa les dades introduïdes: cal indicar el canal i el nom de l’empresa.',
    );
    expect(fetchMock).not.toHaveBeenCalled();

    await wrapper.find('#company-id').setValue('co1');
    await wrapper.find('#company-name').setValue('Reciclatges SA');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.find('[role="alert"]').text()).toBe(
      'Ja existeix una empresa amb aquest canal de YouTube.',
    );
    expect(memoryRouter.currentRoute.value.fullPath).toBe('/companies/new');
  });

  it('T007-edició carrega l’empresa, bloqueja el companyId i envia PUT', async function editsCompanyFromForm() {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
    const fetchMock = vi.fn(async function mockFetch(url, options) {
      const path = apiPath(url);
      if (path === '/companies/co1' && options?.method === 'PUT') {
        const body = JSON.parse(options.body);
        return jsonResponse({ ...company, ...body });
      }
      if (path === '/companies/co1') {
        return jsonResponse(company);
      }
      return jsonResponse({}, 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper, router: memoryRouter } = await mountFormView('/companies/co1/edit');

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(apiPath(fetchMock.mock.calls[0][0])).toBe('/companies/co1');
    expect(wrapper.text()).toContain('Editar empresa');
    expect(wrapper.find('#company-id').element.value).toBe('co1');
    expect(wrapper.find('#company-id').attributes('readonly')).toBeDefined();
    expect(wrapper.find('#company-name').element.value).toBe('Reciclatges SA');
    expect(wrapper.find('#company-handle').element.value).toBe('@reciclatges');
    expect(wrapper.find('#company-description').element.value).toBe('Empresa de reciclatge');
    expect(wrapper.find('#company-thumbnail-url').element.value).toBe(
      'https://example.test/reciclatges.png',
    );

    await wrapper.find('#company-name').setValue('Reciclatges Nou');
    await wrapper.find('#company-handle').setValue('@nou');
    await wrapper.find('#company-description').setValue('Nova descripció');
    await wrapper.find('#company-thumbnail-url').setValue('https://example.test/nou.png');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    const putCall = fetchMock.mock.calls[1];
    expect(apiPath(putCall[0])).toBe('/companies/co1');
    expect(putCall[1].method).toBe('PUT');
    expect(putCall[1].headers.Authorization).toBe('Bearer jwt-admin');
    expect(JSON.parse(putCall[1].body)).toEqual({
      name: 'Reciclatges Nou',
      handle: '@nou',
      description: 'Nova descripció',
      thumbnailUrl: 'https://example.test/nou.png',
    });
    expect(memoryRouter.currentRoute.value.fullPath).toBe('/companies/co1');
  });
});

describe('T007 botones de admin en listado y detalle de empresa', function describeCompanyAdminButtons() {
  it('T007-el llistat mostra Crear empresa només a admin', async function showsCreateButtonOnlyForAdmin() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch() {
        return jsonResponse([company]);
      }),
    );

    const { wrapper: publicWrapper } = await mountListView();
    const publicCreateLink = publicWrapper
      .findAll('a')
      .find(function findCreateLink(link) {
        return link.text() === 'Crear empresa';
      });
    expect(publicCreateLink).toBeUndefined();

    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
    const { wrapper: adminWrapper } = await mountListView();
    const adminCreateLink = adminWrapper
      .findAll('a')
      .find(function findCreateLink(link) {
        return link.text() === 'Crear empresa';
      });
    expect(adminCreateLink).toBeDefined();
    expect(adminCreateLink.attributes('href')).toBe('/companies/new');
  });

  it('T007-el detall mostra Editar i Eliminar empresa només a admin', async function showsDetailButtonsOnlyForAdmin() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch() {
        return jsonResponse(companyDetail);
      }),
    );

    const { wrapper: publicWrapper } = await mountDetailView();
    expect(findButton(publicWrapper, 'Eliminar empresa')).toBeUndefined();
    expect(findButton(publicWrapper, 'Editar empresa')).toBeUndefined();

    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
    const { wrapper: adminWrapper } = await mountDetailView();
    expect(findButton(adminWrapper, 'Editar empresa')).toBeDefined();
    expect(findButton(adminWrapper, 'Eliminar empresa')).toBeDefined();
  });

  it('T007-Editar empresa obre un modal preomplert, guarda amb PUT i refresca el detall', async function editsCompanyFromModal() {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
    let currentDetail = { ...companyDetail };
    const fetchMock = vi.fn(async function mockFetch(url, options) {
      const path = apiPath(url);
      if (path === '/companies/co1' && options?.method === 'PUT') {
        const body = JSON.parse(options.body);
        currentDetail = { ...currentDetail, ...body };
        return jsonResponse(currentDetail);
      }
      if (path === '/companies/co1/detail') {
        return jsonResponse(currentDetail);
      }
      if (path === '/companies/co1') {
        return jsonResponse({ ...company, ...currentDetail });
      }
      return jsonResponse({}, 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper } = await mountDetailView();

    await findButton(wrapper, 'Editar empresa').trigger('click');
    await flushPromises();

    const modal = getModal(wrapper);
    expect(modal.exists()).toBe(true);
    expect(modal.attributes('role')).toBe('dialog');
    expect(modal.attributes('aria-modal')).toBe('true');
    expect(modal.find('.app-modal__title').text()).toBe('Editar empresa');
    expect(modal.find('#edit-company-id').element.value).toBe('co1');
    expect(modal.find('#edit-company-id').attributes('readonly')).toBeDefined();
    expect(modal.find('#edit-company-name').element.value).toBe('Reciclatges SA');
    expect(modal.find('#edit-company-handle').element.value).toBe('@reciclatges');
    expect(modal.find('#edit-company-description').element.value).toBe('Empresa de reciclatge');
    expect(modal.find('#edit-company-thumbnail-url').element.value).toBe(
      'https://example.test/reciclatges.png',
    );

    await modal.find('#edit-company-name').setValue('Reciclatges Nou');
    await modal.find('#edit-company-handle').setValue('@nou');
    await modal.find('#edit-company-description').setValue('Nova descripció');
    await modal.find('#edit-company-thumbnail-url').setValue('https://example.test/nou.png');
    await submitModalForm(wrapper);

    const putIndex = fetchMock.mock.calls.findIndex(function isPut(call) {
      return call[1]?.method === 'PUT';
    });
    expect(putIndex).toBeGreaterThanOrEqual(0);
    const putCall = fetchMock.mock.calls[putIndex];
    expect(apiPath(putCall[0])).toBe('/companies/co1');
    expect(putCall[1].headers.Authorization).toBe('Bearer jwt-admin');
    expect(JSON.parse(putCall[1].body)).toEqual({
      name: 'Reciclatges Nou',
      handle: '@nou',
      description: 'Nova descripció',
      thumbnailUrl: 'https://example.test/nou.png',
    });
    expect(getModal(wrapper).exists()).toBe(false);
    const callsAfterPut = fetchMock.mock.calls.slice(putIndex + 1).map(function readCall(call) {
      return apiPath(call[0]);
    });
    expect(callsAfterPut).toContain('/companies/co1/detail');
    expect(wrapper.text()).toContain('Reciclatges Nou');
  });

  it('T007-Eliminar empresa demana confirmació en un modal, envia DELETE i navega a /companies', async function deletesCompanyFromModal() {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
    const fetchMock = vi.fn(async function mockFetch(url, options) {
      const path = apiPath(url);
      if (path === '/companies/co1' && options?.method === 'DELETE') {
        return jsonResponse(null, 204);
      }
      if (path === '/companies/co1/detail') {
        return jsonResponse(companyDetail);
      }
      return jsonResponse({}, 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper, router: memoryRouter } = await mountDetailView();

    await findButton(wrapper, 'Eliminar empresa').trigger('click');
    await flushPromises();

    const modal = getModal(wrapper);
    expect(modal.exists()).toBe(true);
    expect(modal.find('.app-modal__title').text()).toBe('Eliminar empresa');
    expect(modal.text()).toContain('Reciclatges SA');
    expect(
      fetchMock.mock.calls.filter(function isDelete(call) {
        return call[1]?.method === 'DELETE';
      }),
    ).toHaveLength(0);

    const confirmButton = findModalConfirm(wrapper);
    expect(confirmButton).toBeDefined();
    await confirmButton.trigger('click');
    await flushPromises();
    await flushPromises();

    const deleteCall = fetchMock.mock.calls.find(function findDelete(call) {
      return call[1]?.method === 'DELETE';
    });
    expect(deleteCall).toBeDefined();
    expect(apiPath(deleteCall[0])).toBe('/companies/co1');
    expect(deleteCall[1].headers.Authorization).toBe('Bearer jwt-admin');
    expect(getModal(wrapper).exists()).toBe(false);
    expect(memoryRouter.currentRoute.value.fullPath).toBe('/companies');
  });

  it('T007-el modal d’eliminar es tanca amb Cancel·lar, ×, clic fora i Escape', async function closesDeleteModal() {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
    const fetchMock = vi.fn(async function mockFetch() {
      return jsonResponse(companyDetail);
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper, router: memoryRouter } = await mountDetailView();

    await findButton(wrapper, 'Eliminar empresa').trigger('click');
    await flushPromises();
    expect(getModal(wrapper).exists()).toBe(true);
    const cancelButton = findModalCancel(wrapper);
    expect(cancelButton).toBeDefined();
    await cancelButton.trigger('click');
    await flushPromises();
    expect(getModal(wrapper).exists()).toBe(false);

    await findButton(wrapper, 'Eliminar empresa').trigger('click');
    await flushPromises();
    const closeButton = wrapper.find('.app-modal__close');
    expect(closeButton.attributes('aria-label')).toBe('Tancar');
    expect(closeButton.text()).toContain('×');
    await closeButton.trigger('click');
    await flushPromises();
    expect(getModal(wrapper).exists()).toBe(false);

    await findButton(wrapper, 'Eliminar empresa').trigger('click');
    await flushPromises();
    await wrapper.find('.app-modal').trigger('click');
    await flushPromises();
    expect(getModal(wrapper).exists()).toBe(false);

    await findButton(wrapper, 'Eliminar empresa').trigger('click');
    await flushPromises();
    await wrapper.find('.app-modal__dialog').trigger('click');
    await flushPromises();
    expect(getModal(wrapper).exists()).toBe(true);

    await pressEscape(wrapper);
    expect(getModal(wrapper).exists()).toBe(false);

    expect(
      fetchMock.mock.calls.filter(function isDelete(call) {
        return call[1]?.method === 'DELETE';
      }),
    ).toHaveLength(0);
    expect(memoryRouter.currentRoute.value.fullPath).toBe('/companies/co1');
  });

  it('T007-error en eliminar es mostra en català dins del modal', async function showsDeleteErrorInModal() {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
    const fetchMock = vi.fn(async function mockFetch(url, options) {
      const path = apiPath(url);
      if (path === '/companies/co1' && options?.method === 'DELETE') {
        return jsonResponse({ error: { code: 'NOT_FOUND', message: 'Company not found' } }, 404);
      }
      if (path === '/companies/co1/detail') {
        return jsonResponse(companyDetail);
      }
      return jsonResponse({}, 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper, router: memoryRouter } = await mountDetailView();

    await findButton(wrapper, 'Eliminar empresa').trigger('click');
    await flushPromises();
    await findModalConfirm(wrapper).trigger('click');
    await flushPromises();

    expect(wrapper.find('[role="alert"]').text()).toBe('No s’ha trobat el recurs.');
    expect(getModal(wrapper).exists()).toBe(true);
    expect(memoryRouter.currentRoute.value.fullPath).toBe('/companies/co1');
  });
});

describe('T007 enlace de vuelta del detalle de empresa según el origen', function describeCompanyBackLink() {
  it('T007-per defecte el back-link és Tornar a Empreses a /companies', async function showsDefaultBackLink() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch() {
        return jsonResponse(companyDetail);
      }),
    );

    const { wrapper } = await mountDetailView('/companies/co1');

    const backLink = wrapper
      .findAll('a')
      .find(function findBackLink(link) {
        return link.text().trim() === 'Tornar a Empreses';
      });
    expect(backLink).toBeDefined();
    expect(backLink.attributes('href')).toBe('/companies');
  });

  it('T007-amb from=challenge i challengeId el back-link és Tornar a Reptes als vídeos del repte', async function showsChallengeBackLinkWithId() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch() {
        return jsonResponse(companyDetail);
      }),
    );

    const { wrapper } = await mountDetailView('/companies/co1?from=challenge&challengeId=ch1');

    const backLink = wrapper
      .findAll('a')
      .find(function findBackLink(link) {
        return link.text().trim() === 'Tornar a Reptes';
      });
    expect(backLink).toBeDefined();
    expect(backLink.attributes('href')).toBe('/challenges/ch1/videos');
    expect(wrapper.text()).not.toContain('Tornar a Empreses');
  });

  it('T007-amb from=challenge sense challengeId el back-link és Tornar a Reptes a /challenges', async function showsChallengeBackLinkWithoutId() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch() {
        return jsonResponse(companyDetail);
      }),
    );

    const { wrapper } = await mountDetailView('/companies/co1?from=challenge');

    const backLink = wrapper
      .findAll('a')
      .find(function findBackLink(link) {
        return link.text().trim() === 'Tornar a Reptes';
      });
    expect(backLink).toBeDefined();
    expect(backLink.attributes('href')).toBe('/challenges');
    expect(wrapper.text()).not.toContain('Tornar a Empreses');
  });
});
