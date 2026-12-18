import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import AppHeader from '../frontend/src/components/app-header.vue';
import router, { routes } from '../frontend/src/router/index.js';
import { apiFetch, EMAIL_STORAGE_KEY, TOKEN_STORAGE_KEY } from '../frontend/src/services/api.js';
import { useAuthStore } from '../frontend/src/stores/auth.store.js';
import LoginView from '../frontend/src/views/login-view.vue';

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

function createMemoryRouter() {
  return createRouter({ history: createMemoryHistory(), routes });
}

async function mountWithRouter(component) {
  const pinia = createPinia();
  setActivePinia(pinia);
  const memoryRouter = createMemoryRouter();
  await memoryRouter.push('/login');
  await memoryRouter.isReady();
  const wrapper = mount(component, { global: { plugins: [pinia, memoryRouter] } });
  await flushPromises();
  return { wrapper, router: memoryRouter, pinia };
}

beforeEach(function resetBrowserState() {
  localStorage.clear();
});

afterEach(function restoreGlobals() {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('T008 auth store y api', function describeAuthStore() {
  it('T008-auth store register guarda token, correu i sessió a localStorage', async function registersAdmin() {
    const fetchMock = vi.fn(async function mockFetch() {
      return jsonResponse({ token: 'jwt-registro' }, 201);
    });
    vi.stubGlobal('fetch', fetchMock);
    setActivePinia(createPinia());
    const authStore = useAuthStore();

    expect(authStore.isAdmin).toBe(false);
    await authStore.register('admin@example.com', 'password123');

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(apiPath(fetchMock.mock.calls[0][0])).toBe('/auth/register');
    expect(fetchMock.mock.calls[0][1].method).toBe('POST');
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      email: 'admin@example.com',
      password: 'password123',
    });
    expect(authStore.token).toBe('jwt-registro');
    expect(authStore.email).toBe('admin@example.com');
    expect(authStore.isAdmin).toBe(true);
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe('jwt-registro');
    expect(localStorage.getItem(EMAIL_STORAGE_KEY)).toBe('admin@example.com');
  });

  it('T008-auth store login persisteix la sessió i logout l’esborra', async function logsInAndOut() {
    const fetchMock = vi.fn(async function mockFetch() {
      return jsonResponse({ token: 'jwt-login' });
    });
    vi.stubGlobal('fetch', fetchMock);
    setActivePinia(createPinia());
    const authStore = useAuthStore();

    await authStore.login('admin@example.com', 'password123');

    expect(apiPath(fetchMock.mock.calls[0][0])).toBe('/auth/login');
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      email: 'admin@example.com',
      password: 'password123',
    });
    expect(authStore.isAdmin).toBe(true);
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe('jwt-login');
    expect(localStorage.getItem(EMAIL_STORAGE_KEY)).toBe('admin@example.com');

    authStore.logout();

    expect(authStore.token).toBe('');
    expect(authStore.email).toBe('');
    expect(authStore.isAdmin).toBe(false);
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
    expect(localStorage.getItem(EMAIL_STORAGE_KEY)).toBeNull();
  });

  it('T008-auth store carrega la sessió de localStorage en inicialitzar', function loadsStoredSession() {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'token-guardat');
    localStorage.setItem(EMAIL_STORAGE_KEY, 'admin@example.com');
    setActivePinia(createPinia());

    const authStore = useAuthStore();

    expect(authStore.token).toBe('token-guardat');
    expect(authStore.email).toBe('admin@example.com');
    expect(authStore.isAdmin).toBe(true);
  });

  it('T008-auth store fetchMe envia Bearer i actualitza el correu', async function fetchesMe() {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'token-guardat');
    localStorage.setItem(EMAIL_STORAGE_KEY, 'vell@example.com');
    const fetchMock = vi.fn(async function mockFetch() {
      return jsonResponse({ userId: 'u1', email: 'nou@example.com' });
    });
    vi.stubGlobal('fetch', fetchMock);
    setActivePinia(createPinia());
    const authStore = useAuthStore();

    await authStore.fetchMe();

    expect(apiPath(fetchMock.mock.calls[0][0])).toBe('/auth/me');
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer token-guardat');
    expect(authStore.email).toBe('nou@example.com');
    expect(localStorage.getItem(EMAIL_STORAGE_KEY)).toBe('nou@example.com');
  });

  it('T008-apiFetch tradueix errors de xarxa i de l’API al català', async function translatesApiErrors() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function failingFetch() {
        throw new Error('Failed to fetch');
      }),
    );

    await expect(apiFetch('/challenges')).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
      message: 'No s’ha pogut connectar amb el servidor. Torna-ho a provar.',
      status: 0,
    });

    vi.stubGlobal(
      'fetch',
      vi.fn(async function validationResponse() {
        return jsonResponse({ error: { code: 'VALIDATION_ERROR', message: 'Invalid payload' } }, 400);
      }),
    );

    await expect(apiFetch('/challenges', { method: 'POST', body: {} })).rejects.toMatchObject({
      code: 'VALIDATION_ERROR',
      message: 'Revisa les dades introduïdes.',
      status: 400,
    });
  });
});

describe('T008 vista login y registro', function describeLoginView() {
  it('T008-login view mostra els formularis en català i inicia sessió redirigint a /challenges', async function logsInFromView() {
    const fetchMock = vi.fn(async function mockFetch() {
      return jsonResponse({ token: 'jwt-view' });
    });
    vi.stubGlobal('fetch', fetchMock);
    const { wrapper, router: memoryRouter } = await mountWithRouter(LoginView);

    expect(wrapper.text()).toContain('Iniciar sessió');
    expect(wrapper.text()).toContain('Registrar administrador');
    expect(wrapper.text()).toContain('Correu electrònic');
    expect(wrapper.text()).toContain('Contrasenya');
    expect(wrapper.text()).toContain('Registrar administrador');

    await wrapper.find('#login-email').setValue('admin@example.com');
    await wrapper.find('#login-password').setValue('password123');
    await wrapper.findAll('form')[0].trigger('submit');
    await flushPromises();

    expect(apiPath(fetchMock.mock.calls[0][0])).toBe('/auth/login');
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe('jwt-view');
    expect(memoryRouter.currentRoute.value.path).toBe('/challenges');
  });

  it('T008-login view registra l’administrador inicial i redirigeix a /challenges', async function registersFromView() {
    const fetchMock = vi.fn(async function mockFetch() {
      return jsonResponse({ token: 'jwt-register-view' }, 201);
    });
    vi.stubGlobal('fetch', fetchMock);
    const { wrapper, router: memoryRouter } = await mountWithRouter(LoginView);

    await wrapper.find('#register-email').setValue('admin@example.com');
    await wrapper.find('#register-password').setValue('password123');
    await wrapper.findAll('form')[1].trigger('submit');
    await flushPromises();

    expect(apiPath(fetchMock.mock.calls[0][0])).toBe('/auth/register');
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe('jwt-register-view');
    expect(memoryRouter.currentRoute.value.path).toBe('/challenges');
  });

  it('T008-login view mostra missatge català si l’administrador ja existeix', async function showsAdminAlreadyExists() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch() {
        return jsonResponse(
          { error: { code: 'ADMIN_ALREADY_EXISTS', message: 'Administrator already exists' } },
          409,
        );
      }),
    );
    const { wrapper, router: memoryRouter } = await mountWithRouter(LoginView);

    await wrapper.find('#register-email').setValue('admin@example.com');
    await wrapper.find('#register-password').setValue('password123');
    await wrapper.findAll('form')[1].trigger('submit');
    await flushPromises();

    expect(wrapper.find('[role="alert"]').text()).toBe('Ja existeix un administrador. Inicia sessió.');
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
    expect(memoryRouter.currentRoute.value.path).toBe('/login');
  });

  it('T008-login view mostra error català de credencials incorrectes', async function showsInvalidCredentials() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch() {
        return jsonResponse({ error: { code: 'INVALID_CREDENTIALS', message: 'Invalid credentials' } }, 401);
      }),
    );
    const { wrapper } = await mountWithRouter(LoginView);

    await wrapper.find('#login-email').setValue('admin@example.com');
    await wrapper.find('#login-password').setValue('incorrecta');
    await wrapper.findAll('form')[0].trigger('submit');
    await flushPromises();

    expect(wrapper.find('[role="alert"]').text()).toBe('Correu electrònic o contrasenya incorrectes.');
  });

  it('T008-login view mostra error català de xarxa', async function showsNetworkError() {
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch() {
        throw new Error('offline');
      }),
    );
    const { wrapper } = await mountWithRouter(LoginView);

    await wrapper.find('#login-email').setValue('admin@example.com');
    await wrapper.find('#login-password').setValue('password123');
    await wrapper.findAll('form')[0].trigger('submit');
    await flushPromises();

    expect(wrapper.find('[role="alert"]').text()).toBe(
      'No s’ha pogut connectar amb el servidor. Torna-ho a provar.',
    );
  });
});

describe('T008 router guard', function describeRouterGuard() {
  it('T008-router guard redirigeix /challenges/new a /login sense token', async function redirectsWithoutToken() {
    setActivePinia(createPinia());

    await router.push('/challenges/new');

    expect(router.currentRoute.value.name).toBe('login');
    expect(router.currentRoute.value.path).toBe('/login');
  });

  it('T008-router guard permet /challenges/new amb token i / redirigeix a /login', async function allowsWithToken() {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
    setActivePinia(createPinia());

    await router.push('/challenges/new');
    expect(router.currentRoute.value.name).toBe('challenge-create');

    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setActivePinia(createPinia());
    await router.push('/');
    expect(router.currentRoute.value.name).toBe('login');
  });
});

describe('T008 app-header', function describeAppHeader() {
  it('T008-header mostra estat de sessió i tanca sessió', async function togglesHeaderSession() {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'jwt-admin');
    localStorage.setItem(EMAIL_STORAGE_KEY, 'admin@example.com');
    const pinia = createPinia();
    setActivePinia(pinia);
    const memoryRouter = createMemoryRouter();
    await memoryRouter.push('/challenges');
    await memoryRouter.isReady();
    const wrapper = mount(AppHeader, { global: { plugins: [pinia, memoryRouter] } });

    expect(wrapper.text()).toContain('Reptes');
    expect(wrapper.text()).toContain('Empreses');
    expect(wrapper.text()).toContain('Crear repte');
    expect(wrapper.text()).toContain('Tancar sessió');
    expect(wrapper.text()).not.toContain('Iniciar sessió');

    await wrapper.find('button').trigger('click');

    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
    expect(wrapper.text()).toContain('Iniciar sessió');
    expect(wrapper.text()).not.toContain('Crear repte');
    expect(wrapper.text()).not.toContain('Tancar sessió');
  });
});
