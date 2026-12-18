import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import { routes } from '../frontend/src/router/index.js';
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

function pagePayload(items, overrides = {}) {
  const total = overrides.total ?? items.length;
  const limit = overrides.limit ?? 10;
  return {
    items,
    total,
    page: overrides.page ?? 1,
    limit,
    totalPages: overrides.totalPages ?? Math.ceil(total / limit),
  };
}

function findButton(wrapper, text) {
  return wrapper.findAll('button').find(function matchesText(button) {
    return button.text() === text;
  });
}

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

describe('T004 paginación en la vista de retos', function describeChallengePaginationView() {
  it('T004-mostra controls, indicador i ordre de la pàgina amb els botons deshabilitats als extrems', async function showsPaginationControls() {
    const fetchMock = vi.fn(async function mockFetch() {
      return jsonResponse(pagePayload(challenges, { total: 12, totalPages: 2 }));
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper } = await mountListView();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(apiPath(fetchMock.mock.calls[0][0])).toBe('/challenges?hashtag=&page=1&limit=10');

    const nav = wrapper.find('.challenge-pagination');
    expect(nav.exists()).toBe(true);
    expect(nav.text()).toContain('Pàgina 1 de 2');
    expect(findButton(wrapper, 'Anterior').attributes('disabled')).toBeDefined();
    expect(findButton(wrapper, 'Següent').attributes('disabled')).toBeUndefined();

    const cards = wrapper.findAll('.challenge-card');
    expect(cards).toHaveLength(2);
    expect(cards[0].text()).toContain('#reciclatge');
    expect(cards[1].text()).toContain('#vidre');
  });

  it('T004-el botó Següent demana la pàgina 2 i actualitza l’indicador', async function goesToNextPage() {
    const fetchMock = vi.fn(async function mockFetch(url) {
      if (apiPath(url) === '/challenges?hashtag=&page=2&limit=10') {
        return jsonResponse(
          pagePayload([{ ...challenges[1], challengeId: 'c3', hashtag: '#cartró' }], {
            page: 2,
            total: 12,
            totalPages: 2,
          }),
        );
      }
      return jsonResponse(pagePayload(challenges, { total: 12, totalPages: 2 }));
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper } = await mountListView();

    await findButton(wrapper, 'Següent').trigger('click');
    await flushPromises();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(apiPath(fetchMock.mock.calls[1][0])).toBe('/challenges?hashtag=&page=2&limit=10');
    expect(wrapper.find('.challenge-pagination').text()).toContain('Pàgina 2 de 2');
    expect(findButton(wrapper, 'Anterior').attributes('disabled')).toBeUndefined();
    expect(findButton(wrapper, 'Següent').attributes('disabled')).toBeDefined();
    expect(wrapper.findAll('.challenge-card')).toHaveLength(1);
    expect(wrapper.text()).toContain('#cartró');
    expect(wrapper.text()).not.toContain('#reciclatge');
  });

  it('T004-en filtrar es torna a la pàgina 1', async function resetsToFirstPageOnFilter() {
    const fetchMock = vi.fn(async function mockFetch(url) {
      const path = apiPath(url);
      if (path === '/challenges?hashtag=%23reciclatge&page=1&limit=10') {
        return jsonResponse(pagePayload([challenges[0]], { total: 1, totalPages: 1 }));
      }
      if (path === '/challenges?hashtag=&page=2&limit=10') {
        return jsonResponse(pagePayload([], { page: 2, total: 12, totalPages: 2 }));
      }
      return jsonResponse(pagePayload(challenges, { total: 12, totalPages: 2 }));
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper } = await mountListView();

    await findButton(wrapper, 'Següent').trigger('click');
    await flushPromises();
    expect(wrapper.find('.challenge-pagination').text()).toContain('Pàgina 2 de 2');

    await wrapper.find('#hashtag-filter').setValue('#reciclatge');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(apiPath(fetchMock.mock.calls[2][0])).toBe(
      '/challenges?hashtag=%23reciclatge&page=1&limit=10',
    );
    expect(wrapper.find('.challenge-pagination').text()).toContain('Pàgina 1 de 1');
    expect(findButton(wrapper, 'Anterior').attributes('disabled')).toBeDefined();
    expect(findButton(wrapper, 'Següent').attributes('disabled')).toBeDefined();
    expect(wrapper.findAll('.challenge-card')).toHaveLength(1);
    expect(wrapper.text()).toContain('#reciclatge');
    expect(wrapper.text()).not.toContain('#vidre');
  });
});
