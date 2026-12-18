import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import { routes } from '../frontend/src/router/index.js';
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
  thumbnailUrl: '',
  description: 'Empresa de reciclatge',
  createdAt: '2026-12-10T10:00:00.000Z',
  updatedAt: '2026-12-17T10:00:00.000Z',
  wins: 1,
  challenges: [
    {
      challengeId: 'ch2',
      hashtag: '#reciclatge',
      material: 'plastic',
      endDate: '2026-11-30T23:59:59.999Z',
      createdAt: '2026-12-16T10:00:00.000Z',
      totalViews: 1500,
      totalLikes: 120,
      videoCount: 3,
      won: true,
    },
    {
      challengeId: 'ch1',
      hashtag: '#paper',
      material: 'paper',
      endDate: '2026-12-31T23:59:59.999Z',
      createdAt: '2026-12-15T10:00:00.000Z',
      totalViews: 400,
      totalLikes: 20,
      videoCount: 1,
      won: false,
    },
  ],
};

async function mountDetailView(detail = companyDetail) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async function mockFetch(url) {
      if (apiPath(url) === '/companies/co1/detail') {
        return jsonResponse(detail);
      }
      return jsonResponse({}, 404);
    }),
  );
  const pinia = createPinia();
  setActivePinia(pinia);
  const memoryRouter = createRouter({ history: createMemoryHistory(), routes });
  await memoryRouter.push('/companies/co1');
  await memoryRouter.isReady();
  const wrapper = mount(CompanyDetailView, {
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

describe('T002 retos de empresa como tarjetas clicables', function describeChallengeCards() {
  it('T002-renderitza una tarjeta per repte enllaçada al llistat de vídeos', async function rendersLinkedCards() {
    const { wrapper } = await mountDetailView();

    expect(wrapper.find('table').exists()).toBe(false);
    const cards = wrapper.findAll('.challenge-card');
    expect(cards).toHaveLength(2);

    expect(cards[0].element.tagName).toBe('A');
    expect(cards[0].attributes('href')).toBe('/challenges/ch2/videos');
    expect(cards[0].text()).toContain('#reciclatge');
    expect(cards[0].text()).toContain('plastic');
    expect(cards[0].text()).toContain('2026-11-30');
    expect(cards[0].text()).toContain('1500');
    expect(cards[0].text()).toContain('120');
    expect(cards[0].text()).toContain('3');
    expect(cards[0].find('.winner-badge').exists()).toBe(true);
    expect(cards[0].text()).toContain('Guanyador');

    expect(cards[1].element.tagName).toBe('A');
    expect(cards[1].attributes('href')).toBe('/challenges/ch1/videos');
    expect(cards[1].text()).toContain('#paper');
    expect(cards[1].text()).toContain('paper');
    expect(cards[1].text()).toContain('2026-12-31');
    expect(cards[1].find('.winner-badge').exists()).toBe(false);
    expect(cards[1].text()).not.toContain('Guanyador');

    const backLink = wrapper.find('a.back-link');
    expect(backLink.exists()).toBe(true);
    expect(backLink.attributes('href')).toBe('/companies');
  });

  it('T002-en clicar una tarjeta navega a /challenges/:id/videos', async function navigatesToChallengeVideos() {
    const { wrapper, router: memoryRouter } = await mountDetailView();

    await wrapper.findAll('.challenge-card')[0].trigger('click');
    await flushPromises();

    expect(memoryRouter.currentRoute.value.fullPath).toBe('/challenges/ch2/videos');
  });

  it('T002-sense retos manté l’estat buit en català', async function keepsEmptyState() {
    const { wrapper } = await mountDetailView({ ...companyDetail, wins: 0, challenges: [] });

    expect(wrapper.text()).toContain('No participa en cap repte.');
    expect(wrapper.find('.empty-state').exists()).toBe(true);
    expect(wrapper.find('.challenge-card').exists()).toBe(false);
    expect(wrapper.find('table').exists()).toBe(false);
    expect(wrapper.find('.company-header').exists()).toBe(true);
  });
});
