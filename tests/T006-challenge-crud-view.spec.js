import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import { routes } from '../frontend/src/router/index.js';
import { TOKEN_STORAGE_KEY } from '../frontend/src/services/api.js';
import ChallengeDetailView from '../frontend/src/views/challenge-detail-view.vue';
import ChallengeEditView from '../frontend/src/views/challenge-edit-view.vue';
import ChallengeListView from '../frontend/src/views/challenge-list-view.vue';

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

const secondChallenge = {
  ...challenge,
  challengeId: 'ch2',
  hashtag: '#vidre',
  endDate: '2027-01-15T23:59:59.999Z',
  material: 'vidrio',
  createdAt: '2026-12-16T10:00:00.000Z',
};

const materials = ['aluminio', 'plástico', 'vidrio'];

function pagePayload(items) {
  return {
    items,
    total: items.length,
    page: 1,
    limit: 10,
    totalPages: items.length > 0 ? 1 : 0,
  };
}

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

async function mountListView() {
  return mountView(ChallengeListView, '/challenges');
}

function findButton(wrapper, text) {
  return wrapper.findAll('button').find(function matchesText(button) {
    return button.text().trim() === text;
  });
}

function findButtons(wrapper, text) {
  return wrapper.findAll('button').filter(function matchesText(button) {
    return button.text().trim() === text;
  });
}

function findModalCancel(wrapper) {
  return wrapper
    .find('.app-modal')
    .findAll('button')
    .find(function isCancel(button) {
      return button.text().trim() === 'Cancel·lar';
    });
}

function findModalConfirm(wrapper) {
  return wrapper
    .find('.app-modal')
    .findAll('button')
    .find(function isConfirm(button) {
      if (button.classes().includes('app-modal__close')) {
        return false;
      }
      const text = button.text().trim();
      return text !== '×' && text !== 'Cancel·lar';
    });
}

function getModal(wrapper) {
  return wrapper.find('.app-modal');
}

function getChallengeModalFields(wrapper) {
  const modal = getModal(wrapper);
  const hashtagById = modal.find('#challenge-hashtag');
  const endDateById = modal.find('#challenge-end-date');
  const materialById = modal.find('#challenge-material');
  return {
    hashtag: hashtagById.exists() ? hashtagById : modal.find('input[type="text"]'),
    endDate: endDateById.exists() ? endDateById : modal.find('input[type="date"]'),
    material: materialById.exists() ? materialById : modal.find('select'),
  };
}

async function submitModalForm(wrapper) {
  const modal = getModal(wrapper);
  const form = modal.find('form');
  if (form.exists()) {
    await form.trigger('submit');
  } else {
    const submitButton = modal
      .findAll('button')
      .find(function isSubmit(button) {
        return (
          button.attributes('type') === 'submit' ||
          button.text().trim() === 'Desar canvis' ||
          button.text().trim() === 'Desar'
        );
      });
    await submitButton.trigger('click');
  }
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

describe('T006 modales en el detalle de reto', function describeChallengeDetailModals() {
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
    expect(findButton(publicWrapper, 'Editar repte')).toBeUndefined();

    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
    const { wrapper: adminWrapper } = await mountDetailView();
    expect(findButton(adminWrapper, 'Editar repte')).toBeDefined();
    expect(findButton(adminWrapper, 'Eliminar repte')).toBeDefined();
  });

  it('T006-enllaços a empresa del detall de reto porten from=challenge i challengeId', async function linksToCompanyCarryOrigin() {
    const winner = {
      companyId: 'UC-alfa',
      name: 'Alfa Reciclat',
      handle: '@alfa',
      thumbnailUrl: '',
      totalViews: 10,
      totalLikes: 1,
      videoCount: 1,
      savedAt: '2026-12-17T10:00:00.000Z',
    };
    const videos = [
      {
        videoId: 'v1',
        challengeId: 'ch1',
        companyId: 'UC-beta',
        companyName: 'Beta Reciclat',
        title: 'Vídeo 1',
        url: 'https://www.youtube.com/watch?v=v1',
        thumbnailUrl: '',
        isShort: false,
        publishedAt: '2026-12-16T10:00:00.000Z',
        views: 5,
        likes: 1,
        fetchedAt: '2026-12-17T10:00:00.000Z',
      },
    ];
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch(url) {
        const path = apiPath(url);
        if (path === '/challenges/ch1') {
          return jsonResponse({ ...challenge, winner });
        }
        if (path === '/challenges/ch1/videos') {
          return jsonResponse(videos);
        }
        return jsonResponse({}, 404);
      }),
    );

    const { wrapper } = await mountDetailView();

    const winnerLink = wrapper.find('.winner-card a');
    expect(winnerLink.attributes('href')).toBe(
      '/companies/UC-alfa?from=challenge&challengeId=ch1',
    );
    const videoCompanyLink = wrapper.find('.company-cell a');
    expect(videoCompanyLink.text()).toBe('Beta Reciclat');
    expect(videoCompanyLink.attributes('href')).toBe(
      '/companies/UC-beta?from=challenge&challengeId=ch1',
    );
  });

  it('T006-Editar repte obre un modal preomplert, guarda amb PUT, tanca i refresca', async function editsChallengeFromModal() {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
    let currentChallenge = { ...challenge };
    const fetchMock = vi.fn(async function mockFetch(url, options) {
      const path = apiPath(url);
      if (path === '/challenges/ch1' && options?.method === 'PUT') {
        const body = JSON.parse(options.body);
        currentChallenge = {
          ...currentChallenge,
          ...body,
          endDate: `${body.endDate}T23:59:59.999Z`,
        };
        return jsonResponse(currentChallenge);
      }
      if (path === '/challenges/ch1') {
        return jsonResponse(currentChallenge);
      }
      if (path === '/challenges/ch1/videos') {
        return jsonResponse([]);
      }
      if (path === '/materials') {
        return jsonResponse(materials);
      }
      return jsonResponse({}, 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper } = await mountDetailView();

    await findButton(wrapper, 'Editar repte').trigger('click');
    await flushPromises();

    let modal = getModal(wrapper);
    expect(modal.exists()).toBe(true);
    expect(modal.attributes('role')).toBe('dialog');
    expect(modal.attributes('aria-modal')).toBe('true');
    const closeButton = modal.find('.app-modal__close');
    expect(closeButton.attributes('aria-label')).toBe('Tancar');
    expect(closeButton.text()).toContain('×');
    await closeButton.trigger('click');
    await flushPromises();
    expect(getModal(wrapper).exists()).toBe(false);
    expect(
      fetchMock.mock.calls.filter(function isPut(call) {
        return call[1]?.method === 'PUT';
      }),
    ).toHaveLength(0);

    await findButton(wrapper, 'Editar repte').trigger('click');
    await flushPromises();

    modal = getModal(wrapper);
    const fields = getChallengeModalFields(wrapper);
    expect(fields.hashtag.element.value).toBe('#reciclatge');
    expect(fields.endDate.element.value).toBe('2026-12-31');
    expect(fields.material.element.value).toBe('plástico');

    await fields.hashtag.setValue('#nourepte');
    await fields.endDate.setValue('2099-06-30');
    await fields.material.setValue('vidrio');
    await submitModalForm(wrapper);

    const putIndex = fetchMock.mock.calls.findIndex(function isPut(call) {
      return call[1]?.method === 'PUT';
    });
    expect(putIndex).toBeGreaterThanOrEqual(0);
    const putCall = fetchMock.mock.calls[putIndex];
    expect(apiPath(putCall[0])).toBe('/challenges/ch1');
    expect(putCall[1].headers.Authorization).toBe('Bearer jwt-admin');
    expect(JSON.parse(putCall[1].body)).toEqual({
      hashtag: '#nourepte',
      endDate: '2099-06-30',
      material: 'vidrio',
    });
    expect(getModal(wrapper).exists()).toBe(false);
    const callsAfterPut = fetchMock.mock.calls.slice(putIndex + 1).map(function readCall(call) {
      return apiPath(call[0]);
    });
    expect(callsAfterPut).toContain('/challenges/ch1');
    expect(wrapper.text()).toContain('#nourepte');
  });

  it('T006-Eliminar repte obre un modal de confirmació, envia DELETE i navega a /challenges', async function deletesChallengeFromDetailModal() {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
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

    const modal = getModal(wrapper);
    expect(modal.exists()).toBe(true);
    expect(modal.find('.app-modal__title').exists()).toBe(true);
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
    expect(apiPath(deleteCall[0])).toBe('/challenges/ch1');
    expect(deleteCall[1].headers.Authorization).toBe('Bearer jwt-admin');
    expect(getModal(wrapper).exists()).toBe(false);
    expect(memoryRouter.currentRoute.value.fullPath).toBe('/challenges');
  });

  it('T006-el modal d’eliminar es tanca amb Cancel·lar, ×, clic fora i Escape', async function closesDetailDeleteModal() {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
    const fetchMock = vi.fn(async function mockFetch(url) {
      const path = apiPath(url);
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
    expect(getModal(wrapper).exists()).toBe(true);
    const cancelButton = findModalCancel(wrapper);
    expect(cancelButton).toBeDefined();
    await cancelButton.trigger('click');
    await flushPromises();
    expect(getModal(wrapper).exists()).toBe(false);

    await findButton(wrapper, 'Eliminar repte').trigger('click');
    await flushPromises();
    await wrapper.find('.app-modal__close').trigger('click');
    await flushPromises();
    expect(getModal(wrapper).exists()).toBe(false);

    await findButton(wrapper, 'Eliminar repte').trigger('click');
    await flushPromises();
    await wrapper.find('.app-modal').trigger('click');
    await flushPromises();
    expect(getModal(wrapper).exists()).toBe(false);

    await findButton(wrapper, 'Eliminar repte').trigger('click');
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
    expect(memoryRouter.currentRoute.value.fullPath).toBe('/challenges/ch1/videos');
  });
});

describe('T006 modales de edición y borrado en el listado de retos', function describeChallengeListModals() {
  it('T006-al llistat un admin veu Editar i Eliminar per targeta i el modal d’edició funciona', async function editsChallengeFromList() {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
    let listChallenges = [{ ...challenge }, { ...secondChallenge }];
    const fetchMock = vi.fn(async function mockFetch(url, options) {
      const path = apiPath(url);
      if (path.startsWith('/challenges?') && (!options?.method || options.method === 'GET')) {
        return jsonResponse(pagePayload(listChallenges));
      }
      if (path === '/challenges/ch1' && options?.method === 'PUT') {
        const body = JSON.parse(options.body);
        const updated = { ...challenge, ...body, endDate: `${body.endDate}T23:59:59.999Z` };
        listChallenges = [updated, listChallenges[1]];
        return jsonResponse(updated);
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

    const { wrapper } = await mountListView();

    expect(findButtons(wrapper, 'Editar')).toHaveLength(2);
    expect(findButtons(wrapper, 'Eliminar')).toHaveLength(2);

    await findButtons(wrapper, 'Editar')[0].trigger('click');
    await flushPromises();

    expect(getModal(wrapper).exists()).toBe(true);
    const fields = getChallengeModalFields(wrapper);
    expect(fields.hashtag.element.value).toBe('#reciclatge');
    expect(fields.endDate.element.value).toBe('2026-12-31');
    expect(fields.material.element.value).toBe('plástico');

    await fields.hashtag.setValue('#nourepte');
    await fields.endDate.setValue('2099-06-30');
    await fields.material.setValue('vidrio');
    await submitModalForm(wrapper);

    const putIndex = fetchMock.mock.calls.findIndex(function isPut(call) {
      return call[1]?.method === 'PUT';
    });
    expect(putIndex).toBeGreaterThanOrEqual(0);
    const putCall = fetchMock.mock.calls[putIndex];
    expect(apiPath(putCall[0])).toBe('/challenges/ch1');
    expect(putCall[1].headers.Authorization).toBe('Bearer jwt-admin');
    expect(JSON.parse(putCall[1].body)).toEqual({
      hashtag: '#nourepte',
      endDate: '2099-06-30',
      material: 'vidrio',
    });
    expect(getModal(wrapper).exists()).toBe(false);
    const refreshed = fetchMock.mock.calls
      .slice(putIndex + 1)
      .some(function isListRefresh(call) {
        return apiPath(call[0]).startsWith('/challenges?');
      });
    expect(refreshed).toBe(true);
    expect(wrapper.text()).toContain('#nourepte');
  });

  it('T006-al llistat un admin elimina una targeta amb el modal i la llista es refresca', async function deletesChallengeFromList() {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
    let listChallenges = [{ ...challenge }, { ...secondChallenge }];
    const fetchMock = vi.fn(async function mockFetch(url, options) {
      const path = apiPath(url);
      if (path.startsWith('/challenges?') && (!options?.method || options.method === 'GET')) {
        return jsonResponse(pagePayload(listChallenges));
      }
      if (path === '/challenges/ch1' && options?.method === 'DELETE') {
        listChallenges = listChallenges.filter(function keepsOther(item) {
          return item.challengeId !== 'ch1';
        });
        return jsonResponse(null, 204);
      }
      if (path === '/challenges/ch1') {
        return jsonResponse(challenge);
      }
      return jsonResponse({}, 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper } = await mountListView();

    await findButtons(wrapper, 'Eliminar')[0].trigger('click');
    await flushPromises();

    const modal = getModal(wrapper);
    expect(modal.exists()).toBe(true);
    const cancelButton = findModalCancel(wrapper);
    expect(cancelButton).toBeDefined();
    await cancelButton.trigger('click');
    await flushPromises();
    expect(getModal(wrapper).exists()).toBe(false);
    expect(
      fetchMock.mock.calls.filter(function isDelete(call) {
        return call[1]?.method === 'DELETE';
      }),
    ).toHaveLength(0);

    await findButtons(wrapper, 'Eliminar')[0].trigger('click');
    await flushPromises();
    const confirmButton = findModalConfirm(wrapper);
    expect(confirmButton).toBeDefined();
    await confirmButton.trigger('click');
    await flushPromises();
    await flushPromises();

    const deleteIndex = fetchMock.mock.calls.findIndex(function isDelete(call) {
      return call[1]?.method === 'DELETE';
    });
    expect(deleteIndex).toBeGreaterThanOrEqual(0);
    const deleteCall = fetchMock.mock.calls[deleteIndex];
    expect(apiPath(deleteCall[0])).toBe('/challenges/ch1');
    expect(deleteCall[1].headers.Authorization).toBe('Bearer jwt-admin');
    expect(getModal(wrapper).exists()).toBe(false);
    expect(fetchMock.mock.calls.slice(deleteIndex + 1).some(function isListRefresh(call) {
      return apiPath(call[0]).startsWith('/challenges?');
    })).toBe(true);
    expect(wrapper.findAll('.challenge-card')).toHaveLength(1);
    expect(wrapper.text()).toContain('#vidre');
    expect(wrapper.text()).not.toContain('#reciclatge');
  });

  it('T006-al llistat un no-admin no veu els botons Editar ni Eliminar', async function hidesListActionsFromPublic() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch() {
        return jsonResponse(pagePayload([challenge, secondChallenge]));
      }),
    );

    const { wrapper } = await mountListView();

    expect(wrapper.findAll('.challenge-card')).toHaveLength(2);
    expect(findButtons(wrapper, 'Editar')).toHaveLength(0);
    expect(findButtons(wrapper, 'Eliminar')).toHaveLength(0);
  });
});
