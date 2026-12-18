import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import { routes } from '../frontend/src/router/index.js';
import { TOKEN_STORAGE_KEY } from '../frontend/src/services/api.js';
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

function pagePayload(items) {
  return {
    items,
    total: items.length,
    page: 1,
    limit: 10,
    totalPages: items.length > 0 ? 1 : 0,
  };
}

const challenges = [
  {
    challengeId: 'c1',
    hashtag: '#reciclatge',
    endDate: '2026-12-31T23:59:59.999Z',
    material: 'plástico',
    createdBy: 'u1',
    createdAt: '2026-12-17T10:00:00.000Z',
    lastSearchAt: null,
  },
  {
    challengeId: 'c2',
    hashtag: '#vidre',
    endDate: '2027-01-15T23:59:59.999Z',
    material: 'vidrio',
    createdBy: 'u1',
    createdAt: '2026-12-16T10:00:00.000Z',
    lastSearchAt: null,
  },
];

async function mountListView() {
  const pinia = createPinia();
  setActivePinia(pinia);
  const memoryRouter = createRouter({ history: createMemoryHistory(), routes });
  await memoryRouter.push('/challenges');
  await memoryRouter.isReady();
  const wrapper = mount(ChallengeListView, { global: { plugins: [pinia, memoryRouter] } });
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

describe('T009 listado de retos', function describeChallengeList() {
  it('T009-lista mostra els retos amb targeta i enllaç al ranking', async function rendersChallenges() {
    const fetchMock = vi.fn(async function mockFetch() {
      return jsonResponse(pagePayload(challenges));
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper } = await mountListView();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(apiPath(fetchMock.mock.calls[0][0])).toBe('/challenges?hashtag=&page=1&limit=10');
    expect(wrapper.text()).toContain('Reptes');
    expect(wrapper.findAll('.challenge-card')).toHaveLength(2);
    expect(wrapper.text()).toContain('#reciclatge');
    expect(wrapper.text()).toContain('Material: plástico');
    expect(wrapper.text()).toContain('Data límit: 2026-12-31T23:59:59.999Z');
    const rankingLink = wrapper
      .findAll('a')
      .find(function findRankingLink(link) {
        return link.text() === 'Veure classificació' && link.attributes('href') === '/challenges/c1';
      });
    expect(rankingLink).toBeDefined();
  });

  it('T009-filtre consulta la API amb el hashtag i actualitza la llista', async function filtersByHashtag() {
    const fetchMock = vi.fn(async function mockFetch(url) {
      if (apiPath(url) === '/challenges?hashtag=%23reciclatge&page=1&limit=10') {
        return jsonResponse(pagePayload([challenges[0]]));
      }
      return jsonResponse(pagePayload(challenges));
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper } = await mountListView();

    await wrapper.find('#hashtag-filter').setValue('#reciclatge');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(apiPath(fetchMock.mock.calls[1][0])).toBe(
      '/challenges?hashtag=%23reciclatge&page=1&limit=10',
    );
    expect(wrapper.findAll('.challenge-card')).toHaveLength(1);
    expect(wrapper.text()).toContain('#reciclatge');
    expect(wrapper.text()).not.toContain('#vidre');
  });

  it('T009-crear repte només es mostra amb sessió admin', async function showsCreateOnlyForAdmin() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch() {
        return jsonResponse(pagePayload([]));
      }),
    );

    const { wrapper: publicWrapper } = await mountListView();
    const publicCreateLink = publicWrapper
      .findAll('a')
      .find(function findCreateLink(link) {
        return link.text() === 'Crear repte';
      });
    expect(publicCreateLink).toBeUndefined();

    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
    const { wrapper: adminWrapper } = await mountListView();
    const adminCreateLink = adminWrapper
      .findAll('a')
      .find(function findCreateLink(link) {
        return link.text() === 'Crear repte';
      });
    expect(adminCreateLink).toBeDefined();
    expect(adminCreateLink.attributes('href')).toBe('/challenges/new');
  });

  it('T009-estat buit en català si no hi ha retos', async function showsEmptyState() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch() {
        return jsonResponse(pagePayload([]));
      }),
    );

    const { wrapper } = await mountListView();

    expect(wrapper.text()).toContain('No hi ha reptes.');
    expect(wrapper.findAll('.challenge-card')).toHaveLength(0);
  });

  it('T009-error de xarxa visible en català', async function showsNetworkError() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch() {
        throw new Error('offline');
      }),
    );

    const { wrapper } = await mountListView();

    expect(wrapper.find('[role="alert"]').text()).toBe(
      'No s’ha pogut connectar amb el servidor. Torna-ho a provar.',
    );
    expect(wrapper.text()).not.toContain('No hi ha reptes.');
  });
});
