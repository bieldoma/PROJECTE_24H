import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import AppHeader from '../frontend/src/components/app-header.vue';
import { routes } from '../frontend/src/router/index.js';
import { EMAIL_STORAGE_KEY, TOKEN_STORAGE_KEY } from '../frontend/src/services/api.js';
import AdminsView from '../frontend/src/views/admins-view.vue';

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

function setSession(email = 'admin@example.com', token = 'jwt-admin') {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
  localStorage.setItem(EMAIL_STORAGE_KEY, email);
}

const ownAdmin = {
  userId: 'u-own',
  email: 'admin@example.com',
  createdAt: '2026-12-01T00:00:00.000Z',
};

const otherAdmin = {
  userId: 'u-other',
  email: 'altre@example.com',
  createdAt: '2026-12-02T00:00:00.000Z',
};

async function mountAdminsView() {
  const pinia = createPinia();
  setActivePinia(pinia);
  const memoryRouter = createRouter({ history: createMemoryHistory(), routes });
  await memoryRouter.push('/admins');
  await memoryRouter.isReady();
  const wrapper = mount(AdminsView, { global: { plugins: [pinia, memoryRouter] } });
  await flushPromises();
  return { wrapper, router: memoryRouter };
}

function findModalCancel(wrapper) {
  return wrapper
    .find('.app-modal')
    .findAll('button')
    .find(function isCancel(button) {
      return button.text().trim() === 'Cancel·lar';
    });
}

function findModalConfirm(wrapper) {
  return wrapper
    .find('.app-modal')
    .findAll('button')
    .find(function isConfirm(button) {
      if (button.classes().includes('app-modal__close')) {
        return false;
      }
      const text = button.text().trim();
      return text !== '×' && text !== 'Cancel·lar';
    });
}

async function openDeleteModal(wrapper, index = 1) {
  await wrapper.findAll('.admins-list__delete')[index].trigger('click');
  await flushPromises();
}

async function pressEscape(wrapper) {
  const dialog = wrapper.find('.app-modal__dialog');
  if (dialog.exists()) {
    await dialog.trigger('keydown', { key: 'Escape' });
    await flushPromises();
  }
  if (wrapper.find('.app-modal').exists()) {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await flushPromises();
  }
}

beforeEach(function resetBrowserState() {
  localStorage.clear();
});

afterEach(function restoreGlobals() {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('T002 ruta y cabecera de administradores', function describeAdminsRoute() {
  it('T002-ruta /admins requereix admin i la cabecera mostra l’enllaç només amb sessió', async function protectsRouteAndHeaderLink() {
    const route = routes.find(function findRoute(entry) {
      return entry.path === '/admins';
    });
    expect(route).toBeDefined();
    expect(route.component).toBe(AdminsView);
    expect(route.meta?.requiresAdmin).toBe(true);

    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch() {
        return jsonResponse([]);
      }),
    );
    const pinia = createPinia();
    setActivePinia(pinia);
    const memoryRouter = createRouter({ history: createMemoryHistory(), routes });
    await memoryRouter.push('/challenges');
    await memoryRouter.isReady();
    const publicWrapper = mount(AppHeader, { global: { plugins: [pinia, memoryRouter] } });
    expect(publicWrapper.text()).not.toContain('Administradors');

    setSession();
    const adminPinia = createPinia();
    setActivePinia(adminPinia);
    const adminRouter = createRouter({ history: createMemoryHistory(), routes });
    await adminRouter.push('/challenges');
    await adminRouter.isReady();
    const adminWrapper = mount(AppHeader, { global: { plugins: [adminPinia, adminRouter] } });
    const adminsLink = adminWrapper
      .findAll('a')
      .find(function findAdminsLink(link) {
        return link.text() === 'Administradors';
      });
    expect(adminsLink).toBeDefined();
    expect(adminsLink.attributes('href')).toBe('/admins');
  });
});

describe('T002 vista de administradores', function describeAdminsView() {
  it('T002-llista els administradors en català sense mostrar hashes', async function listsAdmins() {
    setSession();
    const fetchMock = vi.fn(async function mockFetch() {
      return jsonResponse([ownAdmin, otherAdmin]);
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper } = await mountAdminsView();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(apiPath(fetchMock.mock.calls[0][0])).toBe('/admins');
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer jwt-admin');
    expect(wrapper.text()).toContain('Administradors');
    expect(wrapper.text()).toContain('Correu electrònic');
    expect(wrapper.text()).toContain('Contrasenya');
    expect(wrapper.text()).toContain('Crear administrador');
    expect(wrapper.text()).toContain('Administradors registrats');
    expect(wrapper.text()).toContain('admin@example.com');
    expect(wrapper.text()).toContain('altre@example.com');
    expect(wrapper.text()).not.toContain('passwordHash');
    const items = wrapper.findAll('.admins-list__item');
    expect(items).toHaveLength(2);
    expect(items[1].find('.admins-list__delete').text()).toBe('Eliminar');
  });

  it('T002-crea un administrador des del formulari i recarrega la llista', async function createsAdminFromForm() {
    setSession();
    let admins = [ownAdmin];
    const fetchMock = vi.fn(async function mockFetch(url, options) {
      const path = apiPath(url);
      if (path === '/admins' && (!options?.method || options.method === 'GET')) {
        return jsonResponse(admins);
      }
      if (path === '/admins' && options.method === 'POST') {
        const body = JSON.parse(options.body);
        const created = {
          userId: 'u-nou',
          email: body.email,
          createdAt: '2026-12-18T00:00:00.000Z',
        };
        admins = [...admins, created];
        return jsonResponse(created, 201);
      }
      return jsonResponse({}, 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper } = await mountAdminsView();

    await wrapper.find('#admin-email').setValue('nou@example.com');
    await wrapper.find('#admin-password').setValue('contrasenya-llarga');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(fetchMock).toHaveBeenCalledTimes(3);
    const postCall = fetchMock.mock.calls[1];
    expect(apiPath(postCall[0])).toBe('/admins');
    expect(postCall[1].method).toBe('POST');
    expect(postCall[1].headers.Authorization).toBe('Bearer jwt-admin');
    expect(JSON.parse(postCall[1].body)).toEqual({
      email: 'nou@example.com',
      password: 'contrasenya-llarga',
    });
    expect(apiPath(fetchMock.mock.calls[2][0])).toBe('/admins');
    expect(wrapper.findAll('.admins-list__item')).toHaveLength(2);
    expect(wrapper.text()).toContain('nou@example.com');
  });

  it('T002-el borrado abre un modal con el email i confirmar elimina l’administrador', async function deletesAdminWithModal() {
    setSession();
    let admins = [ownAdmin, otherAdmin];
    const fetchMock = vi.fn(async function mockFetch(url, options) {
      const path = apiPath(url);
      if (path === '/admins' && (!options?.method || options.method === 'GET')) {
        return jsonResponse(admins);
      }
      if (path === `/admins/${otherAdmin.userId}` && options.method === 'DELETE') {
        admins = admins.filter(function keepsOthers(admin) {
          return admin.userId !== otherAdmin.userId;
        });
        return jsonResponse(null, 204);
      }
      return jsonResponse({}, 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper } = await mountAdminsView();
    expect(wrapper.find('.app-modal').exists()).toBe(false);

    await openDeleteModal(wrapper);

    const modal = wrapper.find('.app-modal');
    expect(modal.exists()).toBe(true);
    expect(modal.attributes('role')).toBe('dialog');
    expect(modal.attributes('aria-modal')).toBe('true');
    expect(modal.find('.app-modal__dialog').exists()).toBe(true);
    expect(modal.find('.app-modal__title').exists()).toBe(true);
    expect(modal.text()).toContain('altre@example.com');
    expect(
      fetchMock.mock.calls.filter(function isDelete(call) {
        return call[1]?.method === 'DELETE';
      }),
    ).toHaveLength(0);

    const confirmButton = findModalConfirm(wrapper);
    expect(confirmButton).toBeDefined();
    await confirmButton.trigger('click');
    await flushPromises();

    const deleteCall = fetchMock.mock.calls.find(function findDelete(call) {
      return call[1]?.method === 'DELETE';
    });
    expect(deleteCall).toBeDefined();
    expect(apiPath(deleteCall[0])).toBe('/admins/u-other');
    expect(deleteCall[1].headers.Authorization).toBe('Bearer jwt-admin');
    expect(wrapper.find('.app-modal').exists()).toBe(false);
    expect(wrapper.findAll('.admins-list__item')).toHaveLength(1);
    expect(wrapper.text()).not.toContain('altre@example.com');
  });

  it('T002-Cancel·lar tanca el modal de borrado i no crida la API', async function cancelsAdminDelete() {
    setSession();
    const fetchMock = vi.fn(async function mockFetch(url, options) {
      const path = apiPath(url);
      if (path === '/admins' && (!options?.method || options.method === 'GET')) {
        return jsonResponse([ownAdmin, otherAdmin]);
      }
      return jsonResponse({}, 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper } = await mountAdminsView();
    await openDeleteModal(wrapper);

    const cancelButton = findModalCancel(wrapper);
    expect(cancelButton).toBeDefined();
    await cancelButton.trigger('click');
    await flushPromises();

    expect(wrapper.find('.app-modal').exists()).toBe(false);
    expect(
      fetchMock.mock.calls.filter(function isDelete(call) {
        return call[1]?.method === 'DELETE';
      }),
    ).toHaveLength(0);
    expect(wrapper.findAll('.admins-list__item')).toHaveLength(2);
  });

  it('T002-el modal de borrado es tanca amb ×, clic a l’overlay i Escape', async function closesAdminModal() {
    setSession();
    const fetchMock = vi.fn(async function mockFetch(url, options) {
      const path = apiPath(url);
      if (path === '/admins' && (!options?.method || options.method === 'GET')) {
        return jsonResponse([ownAdmin, otherAdmin]);
      }
      return jsonResponse({}, 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper } = await mountAdminsView();

    await openDeleteModal(wrapper);
    const closeButton = wrapper.find('.app-modal__close');
    expect(closeButton.exists()).toBe(true);
    expect(closeButton.attributes('aria-label')).toBe('Tancar');
    expect(closeButton.text()).toContain('×');
    await closeButton.trigger('click');
    await flushPromises();
    expect(wrapper.find('.app-modal').exists()).toBe(false);

    await openDeleteModal(wrapper);
    await wrapper.find('.app-modal').trigger('click');
    await flushPromises();
    expect(wrapper.find('.app-modal').exists()).toBe(false);

    await openDeleteModal(wrapper);
    await wrapper.find('.app-modal__dialog').trigger('click');
    await flushPromises();
    expect(wrapper.find('.app-modal').exists()).toBe(true);

    await pressEscape(wrapper);
    expect(wrapper.find('.app-modal').exists()).toBe(false);

    expect(
      fetchMock.mock.calls.filter(function isDelete(call) {
        return call[1]?.method === 'DELETE';
      }),
    ).toHaveLength(0);
  });

  it('T002-deshabilita el botó d’eliminar del propi administrador', async function disablesOwnDelete() {
    setSession('Admin@Example.com');
    vi.stubGlobal(
      'fetch',
      vi.fn(async function mockFetch() {
        return jsonResponse([ownAdmin, otherAdmin]);
      }),
    );

    const { wrapper } = await mountAdminsView();
    const buttons = wrapper.findAll('.admins-list__delete');

    expect(buttons[0].attributes('disabled')).toBeDefined();
    expect(buttons[1].attributes('disabled')).toBeUndefined();
  });

  it('T002-tradueix els errors nous al català en crear i eliminar', async function translatesNewErrors() {
    setSession();
    const fetchMock = vi.fn(async function mockFetch(url, options) {
      const path = apiPath(url);
      if (path === '/admins' && (!options?.method || options.method === 'GET')) {
        return jsonResponse([ownAdmin, otherAdmin]);
      }
      if (path === '/admins' && options.method === 'POST') {
        return jsonResponse(
          { error: { code: 'EMAIL_ALREADY_EXISTS', message: 'Email already exists' } },
          409,
        );
      }
      return jsonResponse({}, 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    const { wrapper } = await mountAdminsView();

    await wrapper.find('#admin-email').setValue('altre@example.com');
    await wrapper.find('#admin-password').setValue('contrasenya-llarga');
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(wrapper.text()).toContain('Ja existeix un administrador amb aquest correu electrònic.');

    const deleteScenarios = [
      {
        code: 'CANNOT_DELETE_SELF',
        message: 'Cannot delete your own administrator account',
        expected: 'No pots eliminar el teu propi compte.',
      },
      {
        code: 'LAST_ADMIN',
        message: 'Cannot delete the last administrator',
        expected: 'No pots eliminar l’últim administrador.',
      },
    ];

    for (const scenario of deleteScenarios) {
      setSession();
      vi.stubGlobal(
        'fetch',
        vi.fn(async function mockFetch(url, options) {
          const path = apiPath(url);
          if (path === '/admins' && (!options?.method || options.method === 'GET')) {
            return jsonResponse([ownAdmin, otherAdmin]);
          }
          if (path === '/admins/u-other' && options.method === 'DELETE') {
            return jsonResponse(
              { error: { code: scenario.code, message: scenario.message } },
              409,
            );
          }
          return jsonResponse({}, 404);
        }),
      );

      const mounted = await mountAdminsView();
      await openDeleteModal(mounted.wrapper);
      await findModalConfirm(mounted.wrapper).trigger('click');
      await flushPromises();

      expect(mounted.wrapper.text()).toContain(scenario.expected);
      mounted.wrapper.unmount();
    }
  });
});
