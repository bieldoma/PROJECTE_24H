import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import { routes } from '../frontend/src/router/index.js';
import CompanyCard from '../frontend/src/components/company-card.vue';
import CompanyDetailView from '../frontend/src/views/company-detail-view.vue';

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

const companyDetail = {
  companyId: 'co1',
  youtubeChannelId: 'UC123',
  name: 'Reciclatges SA',
  handle: '@reciclatges',
  thumbnailUrl: 'https://example.test/reciclatges.png',
  description: 'Empresa de reciclatge',
  createdAt: '2026-12-10T10:00:00.000Z',
  updatedAt: '2026-12-17T10:00:00.000Z',
  wins: 1,
  challenges: [
    {
      challengeId: 'ch2',
      hashtag: '#reciclatge',
      material: 'plàstic',
      endDate: '2026-11-30T23:59:59.999Z',
      createdAt: '2026-12-16T10:00:00.000Z',
      totalViews: 1500,
      totalLikes: 120,
      videoCount: 3,
      won: true,
    },
    {
      challengeId: 'ch1',
      hashtag: '#vidre',
      material: 'vidre',
      endDate: '2026-12-31T23:59:59.999Z',
      createdAt: '2026-12-15T10:00:00.000Z',
      totalViews: 400,
      totalLikes: 20,
      videoCount: 1,
      won: false,
    },
  ],
};

async function mountDetailView() {
  const pinia = createPinia();
  setActivePinia(pinia);
  const memoryRouter = createRouter({ history: createMemoryHistory(), routes });
  await memoryRouter.push('/companies/co1');
  await memoryRouter.isReady();
  const wrapper = mount(CompanyDetailView, { global: { plugins: [pinia, memoryRouter] } });
  await flushPromises();
  return { wrapper, router: memoryRouter };
}

async function mountCompanyCard(company) {
  const pinia = createPinia();
  setActivePinia(pinia);
  const memoryRouter = createRouter({ history: createMemoryHistory(), routes });
  await memoryRouter.push('/companies');
  await memoryRouter.isReady();
  const wrapper = mount(CompanyCard, {
    props: { company },
    global: { plugins: [pinia, memoryRouter] },
  });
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

describe('T006 ruta detalle de empresa', function describeCompanyDetailRoute() {
  it('T006-ruta company-detail és pública i apunta a la vista', function routeIsPublic() {
    const route = routes.find(function findRoute(entry) {
      return entry.name === 'company-detail';
    });

    expect(route).toBeDefined();
    expect(route.path).toBe('/companies/:companyId');
    expect(route.component).toBe(CompanyDetailView);
    expect(route.meta?.requiresAdmin).toBeUndefined();
  });
});

describe('T006 vista detalle de empresa', function describeDetailView() {
  it('T006-mostra empresa, victòries i retos amb enllaç al detall', async function rendersCompanyDetail() {
    const fetchMock = vi.fn(async function mockFetch(url) {
      if (apiPath(url) === '/companies/co1/detail') {
        return jsonResponse(companyDetail);
      }
      return jsonResponse({}, 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper } = await mountDetailView();

    expect(apiPath(fetchMock.mock.calls[0][0])).toBe('/companies/co1/detail');

    const header = wrapper.find('.company-header');
    expect(header.exists()).toBe(true);
    expect(header.find('h1').text()).toBe('Reciclatges SA');
    expect(header.text()).toContain('@reciclatges');
    expect(header.text()).toContain('Empresa de reciclatge');
    expect(header.find('.company-hero__desc').text()).toBe('Empresa de reciclatge');
    expect(header.find('img').attributes('src')).toBe('https://example.test/reciclatges.png');
    expect(header.text()).toContain('Victòries');
    expect(header.find('.company-header__wins-value').text()).toBe('1');
    const summaryValues = header.findAll('.company-summary__value').map(function readValue(cell) {
      return cell.text();
    });
    expect(header.findAll('.company-summary__cell')).toHaveLength(3);
    expect(summaryValues).toEqual(['2', '1900', '4']);

    const backLink = wrapper
      .findAll('a')
      .find(function findBackLink(link) {
        return link.text() === 'Tornar a Empreses';
      });
    expect(backLink).toBeDefined();
    expect(backLink.attributes('href')).toBe('/companies');

    expect(wrapper.find('table').exists()).toBe(false);
    const cards = wrapper.findAll('.challenge-card');
    expect(cards).toHaveLength(2);

    const firstCard = cards[0];
    expect(firstCard.element.tagName).toBe('A');
    expect(firstCard.attributes('href')).toBe('/challenges/ch2/videos');
    expect(firstCard.find('.challenge-card__hashtag').text()).toBe('#reciclatge');
    expect(firstCard.find('.challenge-card__material').text()).toBe('plàstic');
    expect(firstCard.text()).toContain('plàstic');
    expect(firstCard.text()).toContain('2026-11-30');
    expect(firstCard.text()).toContain('1500');
    expect(firstCard.text()).toContain('120');
    expect(firstCard.text()).toContain('3');
    expect(firstCard.find('.winner-badge').exists()).toBe(true);
    expect(firstCard.text()).toContain('Guanyador');

    const secondCard = cards[1];
    expect(secondCard.element.tagName).toBe('A');
    expect(secondCard.attributes('href')).toBe('/challenges/ch1/videos');
    expect(secondCard.find('.challenge-card__hashtag').text()).toBe('#vidre');
    expect(secondCard.find('.challenge-card__material').text()).toBe('vidre');
    expect(secondCard.text()).toContain('vidre');
    expect(secondCard.text()).toContain('2026-12-31');
    expect(secondCard.text()).toContain('400');
    expect(secondCard.text()).toContain('20');
    expect(secondCard.find('.winner-badge').exists()).toBe(false);
    expect(secondCard.text()).not.toContain('Guanyador');
    expect(wrapper.text()).not.toContain('No participa en cap repte.');
  });

  it('T006-estat buit en català si no participa en cap reto', async function showsEmptyState() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch() {
        return jsonResponse({ ...companyDetail, wins: 0, challenges: [] });
      }),
    );

    const { wrapper } = await mountDetailView();

    expect(wrapper.text()).toContain('No participa en cap repte.');
    expect(wrapper.find('table').exists()).toBe(false);
    expect(wrapper.find('.challenge-card').exists()).toBe(false);
    expect(wrapper.find('.empty-state').exists()).toBe(true);
    expect(wrapper.find('.company-header__wins-value').text()).toBe('0');
  });

  it('T006-error d’empresa inexistent es mostra en català', async function showsNotFoundError() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch() {
        return jsonResponse({ error: { code: 'NOT_FOUND', message: 'Company not found' } }, 404);
      }),
    );

    const { wrapper } = await mountDetailView();

    expect(wrapper.find('[role="alert"]').text()).toBe('No s’ha trobat el recurs.');
    expect(wrapper.text()).not.toContain('Company not found');
    expect(wrapper.find('.company-header').exists()).toBe(false);
    expect(wrapper.text()).not.toContain('No participa en cap repte.');
  });

  it('T006-error de xarxa es mostra en català', async function showsNetworkError() {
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
    expect(wrapper.find('.company-header').exists()).toBe(false);
  });
});

describe('T006 tarjeta d’empresa', function describeCompanyCard() {
  it('T006-el nom de la targeta enllaça al detall de l’empresa', async function cardLinksToDetail() {
    const { wrapper } = await mountCompanyCard({
      companyId: 'co1',
      name: 'Reciclatges SA',
      handle: '@reciclatges',
      description: 'Empresa de reciclatge',
      thumbnailUrl: '',
    });

    const nameLink = wrapper.find('.company-card__name a');
    expect(nameLink.exists()).toBe(true);
    expect(nameLink.text()).toBe('Reciclatges SA');
    expect(nameLink.attributes('href')).toBe('/companies/co1');
  });
});
