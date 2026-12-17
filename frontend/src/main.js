import { createPinia } from 'pinia';
import { createApp } from 'vue';
import App from './App.vue';
import AppHeader from './components/app-header.vue';
import { router } from './router/index.js';
import './assets/main.css';

const app = createApp(App);

app.use(createPinia());
app.use(router);
app.component('AppHeader', AppHeader);
app.mount('#app');
