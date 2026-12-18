<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth.store.js';
import '../assets/login.css';

const authStore = useAuthStore();
const router = useRouter();

const loginEmail = ref('');
const loginPassword = ref('');
const registerEmail = ref('');
const registerPassword = ref('');
const errorMessage = ref('');

async function handleLogin() {
  errorMessage.value = '';
  try {
    await authStore.login(loginEmail.value, loginPassword.value);
    await router.push('/challenges');
  } catch (error) {
    errorMessage.value = error.message;
  }
}

async function handleRegister() {
  errorMessage.value = '';
  try {
    await authStore.register(registerEmail.value, registerPassword.value);
    await router.push('/challenges');
  } catch (error) {
    if (error.code === 'ADMIN_ALREADY_EXISTS') {
      errorMessage.value = 'Ja existeix un administrador. Inicia sessió.';
      return;
    }
    errorMessage.value = error.message;
  }
}
</script>

<template>
  <section class="auth-view page">
    <header class="auth-intro">
      <h1 class="auth-intro__title">Accés de l'administrador</h1>
      <p class="auth-intro__subtitle">
        Inicia sessió per crear nous reptes o executar cerques de vídeos a YouTube.
      </p>
    </header>

    <p v-if="errorMessage" class="error-message" role="alert">{{ errorMessage }}</p>

    <div class="auth-grid">
      <section class="card auth-card" aria-labelledby="auth-login-title">
        <header class="auth-card__header">
          <h2 id="auth-login-title" class="auth-card__title">Iniciar sessió</h2>
          <p class="auth-card__desc">Accés habitual amb el compte d'administrador únic.</p>
        </header>

        <form class="auth-card__form" @submit.prevent="handleLogin">
          <div class="field">
            <label for="login-email">Correu electrònic</label>
            <input
              id="login-email"
              v-model="loginEmail"
              class="input"
              type="email"
              placeholder="admin@prohima.cat"
              autocomplete="email"
              required
            />
          </div>
          <div class="field">
            <label for="login-password">Contrasenya</label>
            <input
              id="login-password"
              v-model="loginPassword"
              class="input"
              type="password"
              placeholder="••••••••••••"
              autocomplete="current-password"
              required
            />
          </div>
          <button type="submit" class="btn btn-primary auth-submit">Iniciar sessió</button>
        </form>
      </section>

      <section class="card auth-card auth-card--secondary" aria-labelledby="auth-register-title">
        <header class="auth-card__header">
          <span class="badge">Ús excepcional</span>
          <h2 id="auth-register-title" class="auth-card__title">Registrar administrador</h2>
          <p class="auth-card__desc">
            Utilitza aquest formulari només si encara no existeix cap compte d'administrador al sistema.
          </p>
        </header>

        <form class="auth-card__form" @submit.prevent="handleRegister">
          <div class="field">
            <label for="register-email">Correu electrònic</label>
            <input
              id="register-email"
              v-model="registerEmail"
              class="input"
              type="email"
              placeholder="admin@prohima.cat"
              autocomplete="email"
              required
            />
          </div>
          <div class="field">
            <label for="register-password">Contrasenya</label>
            <input
              id="register-password"
              v-model="registerPassword"
              class="input"
              type="password"
              placeholder="Mínim 8 caràcters"
              autocomplete="new-password"
              required
            />
          </div>
          <button type="submit" class="btn btn-secondary auth-submit">Registrar-se</button>
        </form>
      </section>
    </div>
  </section>
</template>
