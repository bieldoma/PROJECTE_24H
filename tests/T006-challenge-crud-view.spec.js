import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import { routes } from '../frontend/src/router/index.js';
import { TOKEN_STORAGE_KEY } from '../frontend/src/services/api.js';
import ChallengeDetailView from '../frontend/src/views/challenge-detail-view.vue';
import ChallengeEditView from '../frontend/src/views/challenge-edit-view.vue';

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

const challenge = {
  challengeId: 'ch1',
  hashtag: '#reciclatge',
  endDate: '2026-12-31T23:59:59.999Z',
  material: 'plástico',
  createdBy: 'u1',
  createdAt: '2026-12-17T10:00:00.000Z',
  lastSearchAt: null,
  winner: null,
};

const materials = ['aluminio', 'plástico', 'vidrio'];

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

async function mountEditView() {
  return mountView(ChallengeEditView, '/challenges/ch1/edit');
}

async function mountDetailView() {
  return mountView(ChallengeDetailView, '/challenges/ch1/videos');
}

function findButton(wrapper, text) {
  return wrapper.findAll('button').find(function matchesText(button) {
    return button.text() === text;
  });
}

beforeEach(function resetBrowserState() {
  localStorage.clear();
});

afterEach(function restoreGlobals() {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('T006 ruta de edición de reto', function describeChallengeEditRoute() {
  it('T006-ruta /challenges/:challengeId/edit requereix admin i apunta a la vista', function protectsEditRoute() {
    const route = routes.find(function findRoute(entry) {
      return entry.name === 'challenge-edit';
    });

    expect(route).toBeDefined();
    expect(route.path).toBe('/challenges/:challengeId/edit');
    expect(route.component).toBe(ChallengeEditView);
    expect(route.meta?.requiresAdmin).toBe(true);
  });
});

describe('T006 vista de edición de reto', function describeChallengeEditView() {
  it('T006-carrega el reto i els materials i omple el formulari', async function loadsChallengeFields() {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
    const fetchMock = vi.fn(async function mockFetch(url) {
      const path = apiPath(url);
      if (path === '/challenges/ch1') {
        return jsonResponse(challenge);
      }
      if (path === '/materials') {
        return jsonResponse(materials);
      }
      return jsonResponse({}, 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper } = await mountEditView();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(apiPath(fetchMock.mock.calls[0][0])).toBe('/challenges/ch1');
    expect(apiPath(fetchMock.mock.calls[1][0])).toBe('/materials');
    expect(wrapper.text()).toContain('Editar repte');
    expect(wrapper.find('#challenge-hashtag').element.value).toBe('#reciclatge');
    expect(wrapper.find('#challenge-end-date').element.value).toBe('2026-12-31');
    expect(wrapper.find('#challenge-material').element.value).toBe('plástico');
    const options = wrapper.findAll('#challenge-material option');
    expect(
      options.map(function readOption(option) {
        return option.text();
      }),
    ).toEqual(['Tria un material', 'aluminio', 'plástico', 'vidrio']);
  });

  it('T006-envía PUT amb els camps editables i navega al detall', async function submitsUpdate() {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
    const fetchMock = vi.fn(async function mockFetch(url, options) {
      const path = apiPath(url);
      if (path === '/challenges/ch1' && options?.method === 'PUT') {
        return jsonResponse({
          ...challenge,
          hashtag: '#nourepte',
          endDate: '2099-06-30T23:59:59.999Z',
          material: 'vidrio',
        });
      }
      if (path === '/challenges/ch1') {
        return jsonResponse(challenge);
      }
      if (path === '/materials') {
        return jsonResponse(materials);
      }
      return jsonResponse({}, 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper, router: memoryRouter } = await mountEditView();

    await wrapper.find('#challenge-hashtag').setValue('#nourepte');
    await wrapper.find('#challenge-end-date').setValue('2099-06-30');
    await wrapper.find('#challenge-material').setValue('vidrio');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    const putCall = fetchMock.mock.calls.find(function findPut(call) {
      return call[1]?.method === 'PUT';
    });
    expect(putCall).toBeDefined();
    expect(apiPath(putCall[0])).toBe('/challenges/ch1');
    expect(putCall[1].headers.Authorization).toBe('Bearer jwt-admin');
    expect(JSON.parse(putCall[1].body)).toEqual({
      hashtag: '#nourepte',
      endDate: '2099-06-30',
      material: 'vidrio',
    });
    expect(memoryRouter.currentRoute.value.fullPath).toBe('/challenges/ch1/videos');
  });

  it('T006-valida el hashtag i mostra els errors en català', async function validatesAndShowsErrors() {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
    const fetchMock = vi.fn(async function mockFetch(url, options) {
      const path = apiPath(url);
      if (path === '/challenges/ch1' && options?.method === 'PUT') {
        return jsonResponse({ error: { code: 'VALIDATION_ERROR', message: 'Invalid endDate' } }, 400);
      }
      if (path === '/challenges/ch1') {
        return jsonResponse(challenge);
      }
      if (path === '/materials') {
        return jsonResponse(materials);
      }
      return jsonResponse({}, 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper, router: memoryRouter } = await mountEditView();

    await wrapper.find('#challenge-hashtag').setValue('sense numeral');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.find('[role="alert"]').text()).toBe(
      "No s'ha pogut desar el repte: el hashtag té un format invàlid.",
    );
    expect(
      fetchMock.mock.calls.filter(function isPut(call) {
        return call[1]?.method === 'PUT';
      }),
    ).toHaveLength(0);
    expect(memoryRouter.currentRoute.value.fullPath).toBe('/challenges/ch1/edit');

    await wrapper.find('#challenge-hashtag').setValue('#valid');
    await wrapper.find('#challenge-end-date').setValue('2020-01-01');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.find('[role="alert"]').text()).toBe('Revisa les dades introduïdes.');
    expect(memoryRouter.currentRoute.value.fullPath).toBe('/challenges/ch1/edit');
  });
});

describe('T006 edición y borrado en el detalle de reto', function describeChallengeDetailActions() {
  it('T006-el detall mostra els botons d’editar i eliminar només a admin', async function showsAdminButtonsOnlyForAdmin() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch(url) {
        const path = apiPath(url);
        if (path === '/challenges/ch1') {
          return jsonResponse(challenge);
        }
        if (path === '/challenges/ch1/videos') {
          return jsonResponse([]);
        }
        return jsonResponse({}, 404);
      }),
    );

    const { wrapper: publicWrapper } = await mountDetailView();
    expect(findButton(publicWrapper, 'Eliminar repte')).toBeUndefined();
    const publicEditLink = publicWrapper
      .findAll('a')
      .find(function findEditLink(link) {
        return link.text() === 'Editar repte';
      });
    expect(publicEditLink).toBeUndefined();

    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
    const { wrapper: adminWrapper } = await mountDetailView();
    const adminEditLink = adminWrapper
      .findAll('a')
      .find(function findEditLink(link) {
        return link.text() === 'Editar repte';
      });
    expect(adminEditLink).toBeDefined();
    expect(adminEditLink.attributes('href')).toBe('/challenges/ch1/edit');
    expect(findButton(adminWrapper, 'Eliminar repte')).toBeDefined();
  });

  it('T006-eliminar demana confirmació, envia DELETE i navega a /challenges', async function deletesChallengeFromDetail() {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
    const confirmMock = vi.fn(function confirmDelete() {
      return true;
    });
    vi.stubGlobal('confirm', confirmMock);
    const fetchMock = vi.fn(async function mockFetch(url, options) {
      const path = apiPath(url);
      if (path === '/challenges/ch1' && options?.method === 'DELETE') {
        return jsonResponse(null, 204);
      }
      if (path === '/challenges/ch1') {
        return jsonResponse(challenge);
      }
      if (path === '/challenges/ch1/videos') {
        return jsonResponse([]);
      }
      return jsonResponse({}, 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper, router: memoryRouter } = await mountDetailView();

    await findButton(wrapper, 'Eliminar repte').trigger('click');
    await flushPromises();

    expect(confirmMock).toHaveBeenCalledTimes(1);
    const deleteCall = fetchMock.mock.calls.find(function findDelete(call) {
      return call[1]?.method === 'DELETE';
    });
    expect(deleteCall).toBeDefined();
    expect(apiPath(deleteCall[0])).toBe('/challenges/ch1');
    expect(deleteCall[1].headers.Authorization).toBe('Bearer jwt-admin');
    expect(memoryRouter.currentRoute.value.fullPath).toBe('/challenges');
  });

  it('T006-cancel·lar la confirmació no envia DELETE i un error es mostra en català', async function cancelsAndShowsError() {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
    const confirmMock = vi.fn(function confirmDelete() {
      return false;
    });
    vi.stubGlobal('confirm', confirmMock);
    const fetchMock = vi.fn(async function mockFetch(url, options) {
      const path = apiPath(url);
      if (path === '/challenges/ch1' && options?.method === 'DELETE') {
        return jsonResponse({ error: { code: 'NOT_FOUND', message: 'Challenge not found' } }, 404);
      }
      if (path === '/challenges/ch1') {
        return jsonResponse(challenge);
      }
      if (path === '/challenges/ch1/videos') {
        return jsonResponse([]);
      }
      return jsonResponse({}, 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper, router: memoryRouter } = await mountDetailView();

    await findButton(wrapper, 'Eliminar repte').trigger('click');
    await flushPromises();
    expect(
      fetchMock.mock.calls.filter(function isDelete(call) {
        return call[1]?.method === 'DELETE';
      }),
    ).toHaveLength(0);
    expect(memoryRouter.currentRoute.value.fullPath).toBe('/challenges/ch1/videos');

    confirmMock.mockReturnValue(true);
    await findButton(wrapper, 'Eliminar repte').trigger('click');
    await flushPromises();

    expect(wrapper.find('[role="alert"]').text()).toBe('No s’ha trobat el recurs.');
    expect(memoryRouter.currentRoute.value.fullPath).toBe('/challenges/ch1/videos');
  });
});
