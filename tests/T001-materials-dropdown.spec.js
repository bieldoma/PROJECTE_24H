import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import { routes } from '../frontend/src/router/index.js';
import { TOKEN_STORAGE_KEY } from '../frontend/src/services/api.js';
import ChallengeCreateView from '../frontend/src/views/challenge-create-view.vue';

const MATERIALS = ['plastic', 'alumini', 'cartró', 'paper'];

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

beforeEach(function resetBrowserState() {
  localStorage.clear();
});

afterEach(function restoreGlobals() {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('T001 desplegable de materiales del formulario de crear reto', function describeMaterialsDropdown() {
  it('T001-el desplegable muestra exactamente plastic, alumini, cartró y paper con su valor', async function showsCatalanMaterials() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch(url) {
        if (apiPath(url) === '/materials') {
          return jsonResponse(MATERIALS);
        }
        return jsonResponse({}, 404);
      }),
    );

    const { wrapper } = await mountCreateView();

    const options = wrapper.findAll('#challenge-material option');
    expect(options.map(function optionText(option) { return option.text(); })).toEqual([
      'Tria un material',
      ...MATERIALS,
    ]);
    const valueOptions = options.slice(1).map(function optionValue(option) {
      return option.element.value;
    });
    expect(valueOptions).toEqual(MATERIALS);
  });

  it('T001-al seleccionar cartró s’envia el valor tal cual', async function submitsSelectedMaterial() {
    const fetchMock = vi.fn(async function mockFetch(url, options) {
      if (apiPath(url) === '/materials') {
        return jsonResponse(MATERIALS);
      }
      if (apiPath(url) === '/challenges' && options.method === 'POST') {
        return jsonResponse({ challengeId: 'ch-nou', hashtag: '#reciclatge', material: 'cartró' }, 201);
      }
      return jsonResponse({}, 404);
    });
    vi.stubGlobal('fetch', fetchMock);
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');

    const { wrapper, router: memoryRouter } = await mountCreateView();

    await wrapper.find('#challenge-hashtag').setValue('#reciclatge');
    await wrapper.find('#challenge-end-date').setValue('2099-12-31');
    await wrapper.find('#challenge-material').setValue('cartró');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    const postCall = fetchMock.mock.calls.find(function isPost(call) {
      return call[1]?.method === 'POST';
    });
    expect(postCall).toBeDefined();
    expect(JSON.parse(postCall[1].body)).toEqual({
      hashtag: '#reciclatge',
      endDate: '2099-12-31',
      material: 'cartró',
    });
    expect(memoryRouter.currentRoute.value.fullPath).toBe('/challenges/ch-nou');
  });
});
