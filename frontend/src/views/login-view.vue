<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth.store.js';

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
  <section class="auth-view">
    <h2>Iniciar sessió</h2>
    <form @submit.prevent="handleLogin">
      <label for="login-email">Correu electrònic</label>
      <input id="login-email" v-model="loginEmail" type="email" required />
      <label for="login-password">Contrasenya</label>
      <input id="login-password" v-model="loginPassword" type="password" required />
      <button type="submit">Iniciar sessió</button>
    </form>

    <h2>Registrar administrador</h2>
    <form @submit.prevent="handleRegister">
      <label for="register-email">Correu electrònic</label>
      <input id="register-email" v-model="registerEmail" type="email" required />
      <label for="register-password">Contrasenya</label>
      <input id="register-password" v-model="registerPassword" type="password" required />
      <button type="submit">Registrar-se</button>
    </form>

    <p v-if="errorMessage" class="error-message" role="alert">{{ errorMessage }}</p>
  </section>
</template>
