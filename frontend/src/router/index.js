import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth.store.js';
import AdminsView from '../views/admins-view.vue';
import ChallengeCreateView from '../views/challenge-create-view.vue';
import ChallengeDetailView from '../views/challenge-detail-view.vue';
import ChallengeEditView from '../views/challenge-edit-view.vue';
import ChallengeListView from '../views/challenge-list-view.vue';
import ChallengeRankingView from '../views/challenge-ranking-view.vue';
import CompanyDetailView from '../views/company-detail-view.vue';
import CompanyFormView from '../views/company-form-view.vue';
import CompanyListView from '../views/company-list-view.vue';
import DashboardView from '../views/dashboard-view.vue';
import LoginView from '../views/login-view.vue';

export const routes = [
  { path: '/', redirect: '/login' },
  { path: '/challenges', name: 'challenges', component: ChallengeListView },
  { path: '/companies', name: 'companies', component: CompanyListView },
  {
    path: '/companies/new',
    name: 'company-create',
    component: CompanyFormView,
    meta: { requiresAdmin: true },
  },
  {
    path: '/companies/:companyId/edit',
    name: 'company-edit',
    component: CompanyFormView,
    meta: { requiresAdmin: true },
  },
  {
    path: '/companies/:companyId',
    name: 'company-detail',
    component: CompanyDetailView,
  },
  {
    path: '/challenges/new',
    name: 'challenge-create',
    component: ChallengeCreateView,
    meta: { requiresAdmin: true },
  },
  {
    path: '/challenges/:challengeId/edit',
    name: 'challenge-edit',
    component: ChallengeEditView,
    meta: { requiresAdmin: true },
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: DashboardView,
    meta: { requiresAdmin: true },
  },
  {
    path: '/admins',
    name: 'admins',
    component: AdminsView,
    meta: { requiresAdmin: true },
  },
  {
    path: '/challenges/:challengeId/videos',
    name: 'challenge-detail',
    component: ChallengeDetailView,
  },
  {
    path: '/challenges/:challengeId',
    name: 'challenge-ranking',
    component: ChallengeRankingView,
  },
  { path: '/login', name: 'login', component: LoginView },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
});

// EL GUARD ES SOLO DE INTERFAZ: la autorización real la hace el backend.
router.beforeEach(function protectAdminRoutes(to) {
  if (to.meta.requiresAdmin !== true) {
    return true;
  }
  const authStore = useAuthStore();
  if (authStore.isAdmin) {
    return true;
  }
  return { name: 'login' };
});

export default router;
