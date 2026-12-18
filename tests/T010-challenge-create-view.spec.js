import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import { routes } from '../frontend/src/router/index.js';
import { TOKEN_STORAGE_KEY } from '../frontend/src/services/api.js';
import ChallengeCreateView from '../frontend/src/views/challenge-create-view.vue';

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

async function mountCreateView() {
  const pinia = createPinia();
  setActivePinia(pinia);
  const memoryRouter = createRouter({ history: createMemoryHistory(), routes });
  await memoryRouter.push('/challenges/new');
  await memoryRouter.isReady();
  const wrapper = mount(ChallengeCreateView, { global: { plugins: [pinia, memoryRouter] } });
  await flushPromises();
  return { wrapper, router: memoryRouter };
}

function findPostCall(fetchMock) {
  return fetchMock.mock.calls.find(function isPost(call) {
    return call[1]?.method === 'POST';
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

describe('T010 vista crear repte', function describeChallengeCreateView() {
  it('T010-materiales es carreguen des de l’API al desplegable', async function loadsMaterials() {
    const fetchMock = vi.fn(async function mockFetch(url) {
      if (apiPath(url) === '/materials') {
        return jsonResponse(['aluminio', 'plástico']);
      }
      return jsonResponse({}, 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper } = await mountCreateView();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(apiPath(fetchMock.mock.calls[0][0])).toBe('/materials');
    expect(wrapper.find('#challenge-hashtag').exists()).toBe(true);
    expect(wrapper.find('#challenge-end-date').attributes('type')).toBe('date');
    const options = wrapper.findAll('#challenge-material option');
    expect(options).toHaveLength(3);
    expect(options.map(function optionText(option) { return option.text(); })).toEqual([
      'Tria un material',
      'aluminio',
      'plástico',
    ]);
    expect(wrapper.find('#challenge-end-date').exists()).toBe(true);
  });

  it('T010-enviament envia { hashtag, endDate, material } i redirigeix al ranking', async function submitsChallenge() {
    const fetchMock = vi.fn(async function mockFetch(url, options) {
      if (apiPath(url) === '/materials') {
        return jsonResponse(['aluminio', 'plástico']);
      }
      if (apiPath(url) === '/challenges' && options.method === 'POST') {
        return jsonResponse({ challengeId: 'ch-nou', hashtag: '#reciclatge', material: 'plástico' }, 201);
      }
      return jsonResponse({}, 404);
    });
    vi.stubGlobal('fetch', fetchMock);
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');

    const { wrapper, router: memoryRouter } = await mountCreateView();

    await wrapper.find('#challenge-hashtag').setValue('#reciclatge');
    await wrapper.find('#challenge-end-date').setValue('2099-12-31');
    await wrapper.find('#challenge-material').setValue('plástico');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    const postCall = findPostCall(fetchMock);
    expect(postCall).toBeDefined();
    expect(apiPath(postCall[0])).toBe('/challenges');
    expect(JSON.parse(postCall[1].body)).toEqual({
      hashtag: '#reciclatge',
      endDate: '2099-12-31',
      material: 'plástico',
    });
    expect(postCall[1].headers.Authorization).toBe('Bearer jwt-admin');
    expect(postCall[1].headers['Content-Type']).toBe('application/json');
    expect(memoryRouter.currentRoute.value.fullPath).toBe('/challenges/ch-nou');
  });

  it('T010-error del backend es mostra en català', async function showsBackendError() {
    const fetchMock = vi.fn(async function mockFetch(url, options) {
      if (apiPath(url) === '/materials') {
        return jsonResponse(['aluminio', 'plástico']);
      }
      if (apiPath(url) === '/challenges' && options.method === 'POST') {
        return jsonResponse({ error: { code: 'VALIDATION_ERROR', message: 'Invalid endDate' } }, 400);
      }
      return jsonResponse({}, 404);
    });
    vi.stubGlobal('fetch', fetchMock);
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');

    const { wrapper, router: memoryRouter } = await mountCreateView();

    await wrapper.find('#challenge-hashtag').setValue('#reciclatge');
    await wrapper.find('#challenge-end-date').setValue('2020-01-01');
    await wrapper.find('#challenge-material').setValue('plástico');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.find('[role="alert"]').text()).toBe('Revisa les dades introduïdes.');
    expect(memoryRouter.currentRoute.value.path).toBe('/challenges/new');
  });
});
