import './assets/main.css'
import { createApp } from 'vue'
import App from './App.vue'
import router from './router/router.js'
import { createPinia } from 'pinia'
import axios from './utils/axios'

const pinia = createPinia()

const app = createApp(App)

app.use(router)
app.use(pinia)

// Initialize auth store to check token
import { useAuthStore } from './stores/auth'
const auth = useAuthStore();
auth.checkTokenAndLogout();
if (auth.token && !auth.isTokenExpired) {
  axios.defaults.headers.common['Authorization'] = `Bearer ${auth.token}`;
  auth.hydrateUser();
}

app.mount('#app')
