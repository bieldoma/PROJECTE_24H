import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import { routes } from '../frontend/src/router/index.js';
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

const companies = [
  {
    companyId: 'co1',
    name: 'Reciclatges SA',
    handle: '@reciclatges',
    description: 'Empresa de reciclatge',
    thumbnailUrl: 'https://example.test/reciclatges.png',
  },
  {
    companyId: 'co2',
    name: 'Verd Net',
    handle: '@verdnet',
    description: '',
    thumbnailUrl: '',
  },
];

async function mountCompanyListView() {
  const pinia = createPinia();
  setActivePinia(pinia);
  const memoryRouter = createRouter({ history: createMemoryHistory(), routes });
  await memoryRouter.push('/companies');
  await memoryRouter.isReady();
  const wrapper = mount(CompanyListView, { global: { plugins: [pinia, memoryRouter] } });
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

describe('T012 vista empresas', function describeCompanyListView() {
  it('T012-llista mostra les empreses amb targeta', async function rendersCompanies() {
    const fetchMock = vi.fn(async function mockFetch() {
      return jsonResponse(companies);
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper } = await mountCompanyListView();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(apiPath(fetchMock.mock.calls[0][0])).toBe('/companies?q=');
    expect(wrapper.text()).toContain('Empreses');
    expect(wrapper.findAll('.company-card')).toHaveLength(2);
    expect(wrapper.text()).toContain('Reciclatges SA');
    expect(wrapper.text()).toContain('@reciclatges');
    expect(wrapper.text()).toContain('Empresa de reciclatge');
    expect(wrapper.find('.company-card img').attributes('src')).toBe(
      'https://example.test/reciclatges.png',
    );
    expect(wrapper.text()).toContain('Verd Net');
  });

  it('T012-búsqueda consulta la API amb el nom i actualitza la llista', async function searchesByName() {
    const fetchMock = vi.fn(async function mockFetch(url) {
      if (apiPath(url) === '/companies?q=Reciclat') {
        return jsonResponse([companies[0]]);
      }
      return jsonResponse(companies);
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper } = await mountCompanyListView();

    await wrapper.find('#company-name-filter').setValue('Reciclat');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(apiPath(fetchMock.mock.calls[1][0])).toBe('/companies?q=Reciclat');
    expect(wrapper.findAll('.company-card')).toHaveLength(1);
    expect(wrapper.text()).toContain('Reciclatges SA');
    expect(wrapper.text()).not.toContain('Verd Net');
  });

  it('T012-estat buit en català si no hi ha empreses', async function showsEmptyState() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch() {
        return jsonResponse([]);
      }),
    );

    const { wrapper } = await mountCompanyListView();

    expect(wrapper.text()).toContain('No hi ha empreses.');
    expect(wrapper.findAll('.company-card')).toHaveLength(0);
  });

  it('T012-error de xarxa visible en català', async function showsNetworkError() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch() {
        throw new Error('offline');
      }),
    );

    const { wrapper } = await mountCompanyListView();

    expect(wrapper.find('[role="alert"]').text()).toBe(
      'No s’ha pogut connectar amb el servidor. Torna-ho a provar.',
    );
    expect(wrapper.text()).not.toContain('No hi ha empreses.');
  });
});
