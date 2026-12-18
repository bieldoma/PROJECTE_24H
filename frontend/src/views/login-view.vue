<script setup>
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth.store.js';
import '../assets/login.css';

const authStore = useAuthStore();
const router = useRouter();
const loginImageUrl = '/login-cleanroom.png';

const currentMode = ref('login');
const isRegisterMode = computed(function isRegister() {
  return currentMode.value === 'register';
});

const loginEmail = ref('');
const loginPassword = ref('');
const registerEmail = ref('');
const registerPassword = ref('');
const showPassword = ref(false);
const isLoading = ref(false);
const errorMessage = ref('');
const successMessage = ref('');

function toggleAuthMode() {
  currentMode.value = isRegisterMode.value ? 'login' : 'register';
  errorMessage.value = '';
  successMessage.value = '';
}

function togglePassword() {
  showPassword.value = !showPassword.value;
}

async function handleLogin() {
  errorMessage.value = '';
  successMessage.value = '';
  isLoading.value = true;

  try {
    await authStore.login(loginEmail.value, loginPassword.value);
    successMessage.value = 'Sessió iniciada correctament. Redirigint a Reptes...';
    await router.push('/challenges');
  } catch (error) {
    errorMessage.value = error.message;
  } finally {
    isLoading.value = false;
  }
}

async function handleRegister() {
  errorMessage.value = '';
  successMessage.value = '';
  isLoading.value = true;

  try {
    await authStore.register(registerEmail.value, registerPassword.value);
    successMessage.value = 'Sessió iniciada correctament. Redirigint a Reptes...';
    await router.push('/challenges');
  } catch (error) {
    if (error.code === 'ADMIN_ALREADY_EXISTS') {
      errorMessage.value = 'Ja existeix un administrador. Inicia sessió.';
      return;
    }
    errorMessage.value = error.message;
  } finally {
    isLoading.value = false;
  }
}
</script>

<template>
  <main class="login-page">
    <section class="login-panel">
      <div class="login-panel__top" aria-hidden="true"></div>

      <div class="login-form-area">
        <header class="login-header">
          <h1 id="auth-heading" class="login-title">
            {{ isRegisterMode ? 'Registre inicial' : 'Iniciar sessió' }}
          </h1>
          <p id="auth-subtitle" class="login-subtitle">
            {{
              isRegisterMode
                ? "Configuració excepcional del compte d'administrador únic."
                : "Accés per a l'administrador dels reptes 12-24H."
            }}
          </p>
        </header>

        <div v-if="errorMessage" class="ds-alert ds-alert--error">
          <span class="icon icon--20" data-icon="error" aria-hidden="true"></span>
          <span role="alert">{{ errorMessage }}</span>
        </div>

        <div v-if="successMessage" class="ds-alert ds-alert--success" role="status">
          <span class="icon icon--20" data-icon="check_circle" aria-hidden="true"></span>
          <span>{{ successMessage }}</span>
        </div>

        <form v-show="!isRegisterMode" class="login-form" @submit.prevent="handleLogin">
          <label class="ds-field" for="login-email">
            <span class="ds-label">Correu electrònic</span>
            <input
              id="login-email"
              v-model="loginEmail"
              class="ds-input"
              type="email"
              placeholder="admin@prohima.cat"
              autocomplete="email"
              required
            />
          </label>

          <label class="ds-field" for="login-password">
            <span class="ds-label">Contrasenya</span>
            <span class="login-password">
              <input
                id="login-password"
                v-model="loginPassword"
                class="ds-input login-password__input"
                :type="showPassword ? 'text' : 'password'"
                placeholder="••••••••••••"
                autocomplete="current-password"
                required
              />
              <button
                type="button"
                class="login-password__toggle"
                aria-label="Mostrar o amagar la contrasenya"
                @click="togglePassword"
              >
                <span
                  class="icon icon--20"
                  :data-icon="showPassword ? 'visibility_off' : 'visibility'"
                  aria-hidden="true"
                ></span>
              </button>
            </span>
          </label>

          <div class="login-actions">
            <button
              type="submit"
              id="login-submit-btn"
              class="ds-btn ds-btn--primary ds-btn--full"
              :disabled="isLoading"
            >
              {{ isLoading ? 'Iniciant sessió...' : 'Iniciar sessió' }}
            </button>
            <RouterLink to="/challenges" class="ds-btn ds-btn--outline ds-btn--full"
              >Veure llistat</RouterLink
            >
          </div>
        </form>

        <form v-show="isRegisterMode" class="login-form" @submit.prevent="handleRegister">
          <div class="login-info">
            <span>Només per a la configuració inicial si encara no existeix cap administrador.</span>
          </div>

          <label class="ds-field" for="register-email">
            <span class="ds-label">Correu electrònic</span>
            <input
              id="register-email"
              v-model="registerEmail"
              class="ds-input"
              type="email"
              placeholder="admin@prohima.cat"
              autocomplete="email"
              required
            />
          </label>

          <label class="ds-field" for="register-password">
            <span class="ds-label">Contrasenya</span>
            <input
              id="register-password"
              v-model="registerPassword"
              class="ds-input"
              type="password"
              placeholder="Mínim 8 caràcters"
              autocomplete="new-password"
              minlength="8"
              required
            />
          </label>

          <div class="login-actions">
            <button
              type="submit"
              id="register-submit-btn"
              class="ds-btn ds-btn--navy ds-btn--full"
              :disabled="isLoading"
            >
              Registrar administrador
            </button>
          </div>
        </form>
      </div>

      <div class="login-switch">
        <button type="button" id="toggle-mode-btn" class="login-switch__btn" @click="toggleAuthMode">
          {{ isRegisterMode ? 'Tornar a Iniciar sessió' : "Registre inicial d'administrador" }}
        </button>
      </div>
    </section>

    <aside class="login-visual">
      <div class="login-visual__frame">
        <img
          class="login-visual__image"
          :src="loginImageUrl"
          alt="Tècnica de Prohima treballant amb guants en sala neta davant la línia d'envasat monodosis"
        />
        <div class="login-visual__badge" aria-hidden="true">
          <span class="login-visual__dot"></span>
        </div>
        <RouterLink to="/challenges" class="login-visual__close" aria-label="Tornar a Reptes">
          <span class="icon icon--20" data-icon="close" aria-hidden="true"></span>
        </RouterLink>
      </div>
    </aside>
  </main>
</template>
