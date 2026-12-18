import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import { routes } from '../frontend/src/router/index.js';
import { TOKEN_STORAGE_KEY } from '../frontend/src/services/api.js';
import AppHeader from '../frontend/src/components/app-header.vue';
import DashboardView from '../frontend/src/views/dashboard-view.vue';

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

const dashboard = {
  counts: {
    challenges: 5,
    activeChallenges: 2,
    finishedChallenges: 3,
    companies: 3,
  },
  activeChallenges: [
    {
      challengeId: 'ch3',
      hashtag: '#vidre',
      endDate: '2027-01-31T23:59:59.999Z',
      material: 'vidre',
      createdBy: 'u1',
      createdAt: '2026-12-17T10:00:00.000Z',
      lastSearchAt: null,
      winner: null,
    },
    {
      challengeId: 'ch4',
      hashtag: '#cartró',
      endDate: '2027-02-15T23:59:59.999Z',
      material: 'cartró',
      createdBy: 'u1',
      createdAt: '2026-12-18T10:00:00.000Z',
      lastSearchAt: null,
      winner: null,
    },
  ],
  finishedChallenges: [
    {
      challengeId: 'ch2',
      hashtag: '#reciclatge',
      endDate: '2026-11-30T23:59:59.999Z',
      material: 'plàstic',
      createdBy: 'u1',
      createdAt: '2026-11-01T10:00:00.000Z',
      lastSearchAt: null,
      winner: {
        companyId: 'co1',
        name: 'Reciclatges SA',
        handle: '@reciclatges',
        thumbnailUrl: '',
        totalViews: 1500,
        totalLikes: 120,
        videoCount: 3,
        savedAt: '2026-12-01T00:00:00.000Z',
      },
    },
    {
      challengeId: 'ch1',
      hashtag: '#paper',
      endDate: '2026-10-31T23:59:59.999Z',
      material: 'paper',
      createdBy: 'u1',
      createdAt: '2026-10-01T10:00:00.000Z',
      lastSearchAt: null,
      winner: null,
    },
  ],
};

async function mountDashboardView(path = '/dashboard') {
  const pinia = createPinia();
  setActivePinia(pinia);
  const memoryRouter = createRouter({ history: createMemoryHistory(), routes });
  await memoryRouter.push(path);
  await memoryRouter.isReady();
  const wrapper = mount(DashboardView, { global: { plugins: [pinia, memoryRouter] } });
  await flushPromises();
  return { wrapper, router: memoryRouter };
}

async function mountHeader() {
  const pinia = createPinia();
  setActivePinia(pinia);
  const memoryRouter = createRouter({ history: createMemoryHistory(), routes });
  await memoryRouter.push('/challenges');
  await memoryRouter.isReady();
  const wrapper = mount(AppHeader, { global: { plugins: [pinia, memoryRouter] } });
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

describe('T007 ruta dashboard', function describeDashboardRoute() {
  it('T007-ruta dashboard és admin i apunta a la vista', function routeRequiresAdmin() {
    const route = routes.find(function findRoute(entry) {
      return entry.name === 'dashboard';
    });

    expect(route).toBeDefined();
    expect(route.path).toBe('/dashboard');
    expect(route.component).toBe(DashboardView);
    expect(route.meta?.requiresAdmin).toBe(true);
  });
});

describe('T007 vista dashboard', function describeDashboardView() {
  it('T007-mostra contadors i llistes de retos actius i acabats', async function rendersDashboard() {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
    const fetchMock = vi.fn(async function mockFetch(url) {
      if (apiPath(url) === '/dashboard') {
        return jsonResponse(dashboard);
      }
      return jsonResponse({}, 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper } = await mountDashboardView();

    expect(apiPath(fetchMock.mock.calls[0][0])).toBe('/dashboard');
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer jwt-admin');

    const statCards = wrapper.findAll('.stat-card');
    expect(statCards).toHaveLength(4);
    expect(statCards[0].text()).toContain('Reptes');
    expect(statCards[0].text()).toContain('5');
    expect(statCards[1].text()).toContain('Actius');
    expect(statCards[1].text()).toContain('2');
    expect(statCards[2].text()).toContain('Acabats');
    expect(statCards[2].text()).toContain('3');
    expect(statCards[3].text()).toContain('Empreses');
    expect(statCards[3].text()).toContain('3');

    const lists = wrapper.findAll('.dashboard-list');
    expect(lists).toHaveLength(2);
    const activeList = lists[0];
    expect(activeList.find('h2').text()).toBe('Reptes actius');
    const activeCards = activeList.findAll('.dashboard-active-card');
    expect(activeCards).toHaveLength(2);
    expect(activeList.findAll('.dashboard-list__item')).toHaveLength(0);
    expect(activeCards[0].element.tagName).toBe('A');
    expect(activeCards[0].attributes('href')).toBe('/challenges/ch3/videos');
    expect(activeCards[0].find('.dashboard-active-card__hashtag').text()).toBe('#vidre');
    expect(activeCards[0].find('.dashboard-active-card__material').text()).toBe('vidre');
    expect(activeCards[0].find('.dashboard-active-card__meta').text()).toContain(
      'Data límit: 31/01/27',
    );
    expect(activeCards[0].find('.dashboard-active-card__meta').text()).not.toContain('Material:');
    expect(activeCards[1].element.tagName).toBe('A');
    expect(activeCards[1].attributes('href')).toBe('/challenges/ch4/videos');
    expect(activeCards[1].find('.dashboard-active-card__hashtag').text()).toBe('#cartró');
    expect(activeCards[1].find('.dashboard-active-card__material').text()).toBe('cartró');
    expect(activeCards[1].find('.dashboard-active-card__meta').text()).toContain(
      'Data límit: 15/02/27',
    );

    const finishedList = lists[1];
    expect(finishedList.find('h2').text()).toBe('Reptes acabats');
    const finishedItems = finishedList.findAll('.dashboard-list__item');
    expect(finishedItems).toHaveLength(2);
    const winnerItem = finishedItems[0];
    expect(winnerItem.find('a').text()).toBe('#reciclatge');
    expect(winnerItem.find('a').attributes('href')).toBe('/challenges/ch2/videos');
    expect(winnerItem.text()).toContain('plàstic');
    expect(winnerItem.text()).toContain('2026-11-30');
    expect(winnerItem.find('.dashboard-list__winner').text()).toContain('Guanyador');
    expect(winnerItem.find('.dashboard-list__winner').text()).toContain('Reciclatges SA');
    const noWinnerItem = finishedItems[1];
    expect(noWinnerItem.find('a').text()).toBe('#paper');
    expect(noWinnerItem.find('a').attributes('href')).toBe('/challenges/ch1/videos');
    expect(noWinnerItem.text()).toContain('paper');
    expect(noWinnerItem.text()).toContain('2026-10-31');
    expect(noWinnerItem.find('.dashboard-list__winner').exists()).toBe(false);

    expect(wrapper.text()).not.toContain('No hi ha reptes actius.');
    expect(wrapper.text()).not.toContain('No hi ha reptes acabats.');
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
  });

  it('T007-estats buits en català si no hi ha retos', async function showsEmptyStates() {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch() {
        return jsonResponse({
          counts: { challenges: 0, activeChallenges: 0, finishedChallenges: 0, companies: 0 },
          activeChallenges: [],
          finishedChallenges: [],
        });
      }),
    );

    const { wrapper } = await mountDashboardView();

    expect(wrapper.text()).toContain('No hi ha reptes actius.');
    expect(wrapper.text()).toContain('No hi ha reptes acabats.');
    expect(wrapper.findAll('.dashboard-active-card')).toHaveLength(0);
    expect(wrapper.findAll('.dashboard-list__item')).toHaveLength(0);
    const statCards = wrapper.findAll('.stat-card');
    expect(statCards[0].text()).toContain('0');
  });

  it('T007-error 401 es mostra en català', async function showsUnauthorizedError() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch() {
        return jsonResponse({ error: { code: 'UNAUTHORIZED', message: 'Unauthorized' } }, 401);
      }),
    );

    const { wrapper } = await mountDashboardView('/challenges');

    expect(wrapper.find('[role="alert"]').text()).toBe('Cal iniciar sessió.');
    expect(wrapper.text()).not.toContain('Unauthorized');
    expect(wrapper.findAll('.stat-card')[0].text()).toContain('0');
    expect(wrapper.text()).toContain('No hi ha reptes actius.');
    expect(wrapper.text()).toContain('No hi ha reptes acabats.');
  });

  it('T007-error de xarxa es mostra en català', async function showsNetworkError() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch() {
        throw new Error('offline');
      }),
    );

    const { wrapper } = await mountDashboardView('/challenges');

    expect(wrapper.find('[role="alert"]').text()).toBe(
      'No s’ha pogut connectar amb el servidor. Torna-ho a provar.',
    );
    expect(wrapper.findAll('.dashboard-list__item')).toHaveLength(0);
  });
});

describe('T007 enllaç Panell al header', function describeHeaderDashboardLink() {
  it('T007-Panell només es mostra amb sessió admin', async function showsPanelOnlyForAdmin() {
    const { wrapper: publicWrapper } = await mountHeader();
    const publicLink = publicWrapper
      .findAll('a')
      .find(function findPanel(link) {
        return link.text() === 'Panell';
      });
    expect(publicLink).toBeUndefined();

    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
    const { wrapper: adminWrapper } = await mountHeader();
    const adminLink = adminWrapper
      .findAll('a')
      .find(function findPanel(link) {
        return link.text() === 'Panell';
      });
    expect(adminLink).toBeDefined();
    expect(adminLink.attributes('href')).toBe('/dashboard');
  });
});
