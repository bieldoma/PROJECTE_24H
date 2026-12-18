import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import { routes } from '../frontend/src/router/index.js';
import { TOKEN_STORAGE_KEY } from '../frontend/src/services/api.js';
import ChallengeDetailView from '../frontend/src/views/challenge-detail-view.vue';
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
  winner: null,
};

const winner = {
  companyId: 'co1',
  name: 'Reciclatges SA',
  handle: '@reciclatges',
  thumbnailUrl: '',
  totalViews: 1500,
  totalLikes: 120,
  videoCount: 3,
  savedAt: '2026-12-17T10:00:00.000Z',
};

const videos = [
  {
    videoId: 'v1',
    challengeId: 'ch1',
    companyId: 'co1',
    companyName: 'Reciclatges SA',
    title: 'Reciclatge de plàstic',
    url: 'https://www.youtube.com/watch?v=v1',
    thumbnailUrl: '',
    isShort: false,
    publishedAt: '2026-12-16T10:00:00.000Z',
    views: 1200,
    likes: 90,
    fetchedAt: '2026-12-17T10:00:00.000Z',
  },
  {
    videoId: 'v2',
    challengeId: 'ch1',
    companyId: 'co2',
    companyName: 'Verd Net',
    title: 'Repte curt',
    url: 'https://www.youtube.com/shorts/v2',
    thumbnailUrl: '',
    isShort: true,
    publishedAt: '2026-12-15T10:00:00.000Z',
    views: 300,
    likes: 30,
    fetchedAt: '2026-12-17T10:00:00.000Z',
  },
];

async function mountDetailView() {
  const pinia = createPinia();
  setActivePinia(pinia);
  const memoryRouter = createRouter({ history: createMemoryHistory(), routes });
  await memoryRouter.push('/challenges/ch1/videos');
  await memoryRouter.isReady();
  const wrapper = mount(ChallengeDetailView, { global: { plugins: [pinia, memoryRouter] } });
  await flushPromises();
  return { wrapper, router: memoryRouter };
}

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

describe('T005 ruta detalle de reto', function describeDetailRoute() {
  it('T005-ruta challenge-detail és pública i apunta a la vista', function routeIsPublic() {
    const route = routes.find(function findRoute(entry) {
      return entry.name === 'challenge-detail';
    });

    expect(route).toBeDefined();
    expect(route.path).toBe('/challenges/:challengeId/videos');
    expect(route.component).toBe(ChallengeDetailView);
    expect(route.meta?.requiresAdmin).toBeUndefined();
  });
});

describe('T005 vista detalle de reto', function describeDetailView() {
  it('T005-mostra capçalera, vídeos enllaçats i marca de Short', async function rendersVideos() {
    const fetchMock = vi.fn(async function mockFetch(url) {
      if (apiPath(url) === '/challenges/ch1') {
        return jsonResponse(challenge);
      }
      if (apiPath(url) === '/challenges/ch1/videos') {
        return jsonResponse(videos);
      }
      return jsonResponse({}, 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper } = await mountDetailView();

    expect(wrapper.find('h2').text()).toBe('#reciclatge');
    expect(wrapper.text()).toContain('Material: plástico');
    expect(wrapper.text()).toContain('Data límit: 2026-12-31');
    expect(wrapper.find('table').exists()).toBe(true);
    expect(wrapper.findAll('tbody tr')).toHaveLength(2);

    const firstRow = wrapper.findAll('tbody tr')[0];
    const titleLink = firstRow.find('td a');
    expect(titleLink.text()).toBe('Reciclatge de plàstic');
    expect(titleLink.attributes('href')).toBe('https://www.youtube.com/watch?v=v1');
    expect(titleLink.attributes('target')).toBe('_blank');
    expect(titleLink.attributes('rel')).toBe('noopener noreferrer');
    const channelLink = firstRow.findAll('a')[1];
    expect(channelLink.text()).toBe('Reciclatges SA');
    expect(channelLink.attributes('href')).toBe('/companies/co1?from=challenge&challengeId=ch1');
    expect(firstRow.text()).toContain('1200');
    expect(firstRow.text()).toContain('90');
    expect(firstRow.text()).not.toContain('Short');

    const secondRow = wrapper.findAll('tbody tr')[1];
    expect(secondRow.text()).toContain('Short');
    expect(secondRow.findAll('a')[1].attributes('href')).toBe(
      '/companies/co2?from=challenge&challengeId=ch1',
    );

    const backLink = wrapper
      .findAll('a')
      .find(function findBackLink(link) {
        return link.text() === 'Tornar a Reptes';
      });
    expect(backLink.attributes('href')).toBe('/challenges');
    const rankingLink = wrapper
      .findAll('a')
      .find(function findRankingLink(link) {
        return link.text() === 'Veure classificació';
      });
    expect(rankingLink.attributes('href')).toBe('/challenges/ch1');
    expect(wrapper.find('.winner-card').exists()).toBe(false);
    expect(wrapper.text()).not.toContain('No hi ha vídeos.');
  });

  it('T005-mostra el cartell de guanyador amb nom, visites i likes', async function rendersWinner() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch(url) {
        if (apiPath(url) === '/challenges/ch1') {
          return jsonResponse({ ...challenge, winner });
        }
        if (apiPath(url) === '/challenges/ch1/videos') {
          return jsonResponse(videos);
        }
        return jsonResponse({}, 404);
      }),
    );

    const { wrapper } = await mountDetailView();

    const winnerCard = wrapper.find('.winner-card');
    expect(winnerCard.exists()).toBe(true);
    expect(winnerCard.text()).toContain('Guanyador');
    expect(winnerCard.text()).toContain('Reciclatges SA');
    expect(winnerCard.text()).toContain('1500');
    expect(winnerCard.text()).toContain('120');
    const winnerLink = winnerCard.find('a');
    expect(winnerLink.attributes('href')).toBe('/companies/co1?from=challenge&challengeId=ch1');
  });

  it('T005-estat buit en català si no hi ha vídeos', async function showsEmptyState() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch(url) {
        if (apiPath(url) === '/challenges/ch1') {
          return jsonResponse(challenge);
        }
        if (apiPath(url) === '/challenges/ch1/videos') {
          return jsonResponse([]);
        }
        return jsonResponse({}, 404);
      }),
    );

    const { wrapper } = await mountDetailView();

    expect(wrapper.text()).toContain('No hi ha vídeos.');
    expect(wrapper.find('table').exists()).toBe(false);
  });

  it('T005-botó Cercar només es mostra amb sessió admin', async function showsSearchOnlyForAdmin() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch(url) {
        if (apiPath(url) === '/challenges/ch1') {
          return jsonResponse(challenge);
        }
        return jsonResponse([]);
      }),
    );

    const { wrapper: publicWrapper } = await mountDetailView();
    const publicButton = publicWrapper
      .findAll('button')
      .find(function findSearchButton(button) {
        return button.text() === 'Cercar';
      });
    expect(publicButton).toBeUndefined();

    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
    const { wrapper: adminWrapper } = await mountDetailView();
    const adminButton = adminWrapper
      .findAll('button')
      .find(function findSearchButton(button) {
        return button.text() === 'Cercar';
      });
    expect(adminButton).toBeDefined();
  });

  it('T005-Cercar crida la cerca i recarrega reto i vídeos amb resum en català', async function searchesAndReloads() {
    let challengeCalls = 0;
    let videosCalls = 0;
    const fetchMock = vi.fn(async function mockFetch(url, options) {
      const path = apiPath(url);
      if (path === '/challenges/ch1') {
        challengeCalls += 1;
        return jsonResponse({ ...challenge, lastSearchAt: challengeCalls > 1 ? '2026-12-18T00:00:00.000Z' : null });
      }
      if (path === '/challenges/ch1/videos') {
        videosCalls += 1;
        return jsonResponse(videosCalls > 1 ? videos : []);
      }
      if (path === '/challenges/ch1/search' && options.method === 'POST') {
        return jsonResponse({ videosFound: 5, newVideos: 3, newCompanies: 2 });
      }
      return jsonResponse({}, 404);
    });
    vi.stubGlobal('fetch', fetchMock);
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');

    const { wrapper } = await mountDetailView();

    expect(wrapper.text()).toContain('No hi ha vídeos.');
    expect(challengeCalls).toBe(1);
    expect(videosCalls).toBe(1);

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
    expect(videosCalls).toBe(2);
    expect(wrapper.find('[role="status"]').text()).toBe(
      'Cerca finalitzada: 5 vídeos trobats, 3 de nous i 2 empreses noves.',
    );
    expect(wrapper.findAll('tbody tr')).toHaveLength(2);
    expect(wrapper.text()).not.toContain('No hi ha vídeos.');
  });

  it('T005-error de reto inexistent es mostra en català', async function showsNotFoundError() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch() {
        return jsonResponse({ error: { code: 'NOT_FOUND', message: 'Challenge not found' } }, 404);
      }),
    );

    const { wrapper } = await mountDetailView();

    expect(wrapper.find('[role="alert"]').text()).toBe('No s’ha trobat el recurs.');
    expect(wrapper.text()).not.toContain('Challenge not found');
  });

  it('T005-error de cerca es mostra en català', async function showsSearchError() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch(url, options) {
        const path = apiPath(url);
        if (path === '/challenges/ch1') {
          return jsonResponse(challenge);
        }
        if (path === '/challenges/ch1/videos') {
          return jsonResponse([]);
        }
        if (path === '/challenges/ch1/search' && options.method === 'POST') {
          return jsonResponse({ error: { code: 'YOUTUBE_API_ERROR', message: 'YouTube API error' } }, 502);
        }
        return jsonResponse({}, 404);
      }),
    );
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');

    const { wrapper } = await mountDetailView();

    await wrapper.find('button').trigger('click');
    await flushPromises();

    expect(wrapper.find('[role="alert"]').text()).toBe('S’ha produït un error. Torna-ho a provar.');
    expect(wrapper.text()).not.toContain('YouTube API error');
  });

  it('T005-error de xarxa es mostra en català', async function showsNetworkError() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch() {
        throw new Error('offline');
      }),
    );

    const { wrapper } = await mountDetailView();

    expect(wrapper.find('[role="alert"]').text()).toBe(
      'No s’ha pogut connectar amb el servidor. Torna-ho a provar.',
    );
  });
});

describe('T005 canvis a la vista de ranking', function describeRankingChanges() {
  it('T005-ranking afegeix enllaç Veure vídeos', async function rankingHasVideosLink() {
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

    const videosLink = wrapper
      .findAll('a')
      .find(function findVideosLink(link) {
        return link.text() === 'Veure vídeos';
      });
    expect(videosLink).toBeDefined();
    expect(videosLink.attributes('href')).toBe('/challenges/ch1/videos');
    expect(wrapper.find('.winner-card').exists()).toBe(false);
  });

  it('T005-ranking mostra el cartell de guanyador amb enllaç a la empresa', async function rankingShowsWinner() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch(url) {
        if (apiPath(url) === '/challenges/ch1') {
          return jsonResponse({ ...challenge, winner });
        }
        if (apiPath(url) === '/challenges/ch1/ranking') {
          return jsonResponse([]);
        }
        return jsonResponse({}, 404);
      }),
    );

    const { wrapper } = await mountRankingView();

    const winnerCard = wrapper.find('.winner-card');
    expect(winnerCard.exists()).toBe(true);
    expect(winnerCard.text()).toContain('Guanyador');
    expect(winnerCard.text()).toContain('Reciclatges SA');
    expect(winnerCard.find('a').attributes('href')).toBe('/companies/co1');
  });
});
