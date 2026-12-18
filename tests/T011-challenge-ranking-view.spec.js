import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import { routes } from '../frontend/src/router/index.js';
import { TOKEN_STORAGE_KEY } from '../frontend/src/services/api.js';
import ChallengeRankingView from '../frontend/src/views/challenge-ranking-view.vue';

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
};

const ranking = [
  {
    position: 1,
    companyId: 'co1',
    name: 'Reciclatges SA',
    handle: '@reciclatges',
    thumbnailUrl: '',
    totalViews: 1500,
    totalLikes: 120,
    videoCount: 3,
  },
  {
    position: 2,
    companyId: 'co2',
    name: 'Verd Net',
    handle: '@verdnet',
    thumbnailUrl: '',
    totalViews: 800,
    totalLikes: 40,
    videoCount: 1,
  },
];

async function mountRankingView() {
  const pinia = createPinia();
  setActivePinia(pinia);
  const memoryRouter = createRouter({ history: createMemoryHistory(), routes });
  await memoryRouter.push('/challenges/ch1');
  await memoryRouter.isReady();
  const wrapper = mount(ChallengeRankingView, { global: { plugins: [pinia, memoryRouter] } });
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

describe('T011 vista ranking del reto', function describeRankingView() {
  it('T011-ranking mostra el reto i la taula de classificació', async function rendersRanking() {
    const fetchMock = vi.fn(async function mockFetch(url) {
      if (apiPath(url) === '/challenges/ch1') {
        return jsonResponse(challenge);
      }
      if (apiPath(url) === '/challenges/ch1/ranking') {
        return jsonResponse(ranking);
      }
      return jsonResponse({}, 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper } = await mountRankingView();

    expect(wrapper.find('h2').text()).toBe('#reciclatge');
    expect(wrapper.text()).toContain('Material: plástico');
    expect(wrapper.text()).toContain('Data límit: 2026-12-31');
    expect(wrapper.find('table').exists()).toBe(true);
    expect(wrapper.findAll('tbody tr')).toHaveLength(2);
    expect(wrapper.findAll('tbody tr')[0].text()).toContain('Reciclatges SA');
    expect(wrapper.findAll('tbody tr')[0].text()).toContain('1500');
    expect(wrapper.findAll('tbody tr')[0].text()).toContain('120');
    expect(wrapper.findAll('tbody tr')[0].text()).toContain('3');
    expect(wrapper.text()).toContain('Posició');
    expect(wrapper.text()).toContain('Empresa');
    expect(wrapper.text()).toContain('Visites');
    expect(wrapper.text()).toContain("M'agrada");
    expect(wrapper.text()).toContain('Vídeos');
    expect(wrapper.text()).not.toContain('No hi ha vídeos.');
  });

  it('T011-estat buit en català si no hi ha vídeos', async function showsEmptyRanking() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch(url) {
        if (apiPath(url) === '/challenges/ch1') {
          return jsonResponse(challenge);
        }
        if (apiPath(url) === '/challenges/ch1/ranking') {
          return jsonResponse([]);
        }
        return jsonResponse({}, 404);
      }),
    );

    const { wrapper } = await mountRankingView();

    expect(wrapper.text()).toContain('No hi ha vídeos.');
    expect(wrapper.find('table').exists()).toBe(false);
  });

  it('T011-botó Cercar només es mostra amb sessió admin', async function showsSearchOnlyForAdmin() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch(url) {
        if (apiPath(url) === '/challenges/ch1') {
          return jsonResponse(challenge);
        }
        return jsonResponse([]);
      }),
    );

    const { wrapper: publicWrapper } = await mountRankingView();
    const publicButton = publicWrapper
      .findAll('button')
      .find(function findSearchButton(button) {
        return button.text() === 'Cercar';
      });
    expect(publicButton).toBeUndefined();

    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
    const { wrapper: adminWrapper } = await mountRankingView();
    const adminButton = adminWrapper
      .findAll('button')
      .find(function findSearchButton(button) {
        return button.text() === 'Cercar';
      });
    expect(adminButton).toBeDefined();
  });

  it('T011-Cercar crida la cerca i refresca el ranking amb resum en català', async function searchesAndRefreshes() {
    let challengeCalls = 0;
    let rankingCalls = 0;
    const fetchMock = vi.fn(async function mockFetch(url, options) {
      const path = apiPath(url);
      if (path === '/challenges/ch1') {
        challengeCalls += 1;
        return jsonResponse({ ...challenge, lastSearchAt: challengeCalls > 1 ? '2026-12-18T00:00:00.000Z' : null });
      }
      if (path === '/challenges/ch1/ranking') {
        rankingCalls += 1;
        return jsonResponse(rankingCalls > 1 ? [ranking[0]] : []);
      }
      if (path === '/challenges/ch1/search' && options.method === 'POST') {
        return jsonResponse({ videosFound: 5, newVideos: 3, newCompanies: 2 });
      }
      return jsonResponse({}, 404);
    });
    vi.stubGlobal('fetch', fetchMock);
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');

    const { wrapper } = await mountRankingView();

    expect(wrapper.text()).toContain('No hi ha vídeos.');
    expect(challengeCalls).toBe(1);
    expect(rankingCalls).toBe(1);

    await wrapper.find('button').trigger('click');
    await flushPromises();
    await flushPromises();

    const searchCall = fetchMock.mock.calls.find(function findSearch(call) {
      return apiPath(call[0]) === '/challenges/ch1/search';
    });
    expect(searchCall).toBeDefined();
    expect(searchCall[1].method).toBe('POST');
    expect(searchCall[1].headers.Authorization).toBe('Bearer jwt-admin');
    expect(challengeCalls).toBe(2);
    expect(rankingCalls).toBe(2);
    expect(wrapper.find('[role="status"]').text()).toBe(
      'Cerca finalitzada: 5 vídeos trobats, 3 de nous i 2 empreses noves.',
    );
    expect(wrapper.findAll('tbody tr')).toHaveLength(1);
    expect(wrapper.text()).toContain('Reciclatges SA');
    expect(wrapper.text()).not.toContain('No hi ha vídeos.');
  });

  it('T011-error de reto inexistent es mostra en català', async function showsNotFoundError() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch() {
        return jsonResponse({ error: { code: 'NOT_FOUND', message: 'Challenge not found' } }, 404);
      }),
    );

    const { wrapper } = await mountRankingView();

    expect(wrapper.find('[role="alert"]').text()).toBe('No s’ha trobat el recurs.');
    expect(wrapper.text()).not.toContain('Challenge not found');
  });

  it('T011-error de cerca es mostra en català', async function showsSearchError() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch(url, options) {
        const path = apiPath(url);
        if (path === '/challenges/ch1') {
          return jsonResponse(challenge);
        }
        if (path === '/challenges/ch1/ranking') {
          return jsonResponse([]);
        }
        if (path === '/challenges/ch1/search' && options.method === 'POST') {
          return jsonResponse({ error: { code: 'YOUTUBE_API_ERROR', message: 'YouTube API error' } }, 502);
        }
        return jsonResponse({}, 404);
      }),
    );
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');

    const { wrapper } = await mountRankingView();

    await wrapper.find('button').trigger('click');
    await flushPromises();

    expect(wrapper.find('[role="alert"]').text()).toBe('S’ha produït un error. Torna-ho a provar.');
    expect(wrapper.text()).not.toContain('YouTube API error');
  });

  it('T011-error de xarxa es mostra en català', async function showsNetworkError() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch() {
        throw new Error('offline');
      }),
    );

    const { wrapper } = await mountRankingView();

    expect(wrapper.find('[role="alert"]').text()).toBe(
      'No s’ha pogut connectar amb el servidor. Torna-ho a provar.',
    );
  });
});
