<script setup>
import { ref, reactive, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useToast } from '../composables/useToast';

const router = useRouter();
const auth = useAuthStore();
const { addToast } = useToast();

const form = reactive({
  email: '',
  password: ''
});

const emailError = computed(() => {
  if (form.email.trim() === '') {
    return 'Email required';
  } else if (!form.email.includes('@')) {
    return '@ required';
  }
  return '';
});

const passwordError = computed(() => {
  if (form.password.trim() === '') {
    return 'Password required';
  }
  return '';
});

const isLoading = ref(false);
const submitted = ref(false);
const showPassword = ref(false);

async function submit() {
  submitted.value = true;

  let hasError = false;

  if (emailError.value) {
    hasError = true;
  }

  if (passwordError.value) {
    hasError = true;
  }

  if (hasError) return;

  isLoading.value = true;
  try {
    await auth.login({
      email: form.email,
      password: form.password
    });
    addToast('Login successful!', 'success');
    // redirect after successful login to the role summary dashboard
    const role = auth.user?.role;
    if (role === 'admin') {
      router.push('/dashboard/admin');
    } else if (role === 'manager') {
      router.push('/dashboard/manager-dashboard');
    } else if (role === 'director') {
      router.push('/dashboard/director-dashboard');
    } else {
      router.push('/dashboard');
    }
  } catch (e) {
    addToast(e.response?.data?.message || 'Login failed', 'error');
  } finally {
    isLoading.value = false;
  }
}
</script>

<template>
    
    <!-- <div class="login-container">
      <div class="login-form">
        <h1>{{massage}}</h1>
        <h3>{{trial}}</h3>
        <input v-model="trial" type="text" placeholder="Type something..." />

        {{handleLogin.username}}
        <h2>Login</h2>
        <form>
          <input type="text" placeholder="Username" />
          <input type="password" placeholder="Password" />
          <button type="submit">Login</button>

          <button class="btn btn-primary"> Hello there</button>

          <input v-model="volume" type="range" min="0" max="50" />
            <p>Rate us: {{ volume }}</p>
        </form>
      </div>
    </div> -->
<div class="login-container">
    <div class="container">
    <p class="brand-title">
        Karibu Groceries Limited
    </p>

    <div class="login-content">
      <!-- Left: Image -->
      <div class="content-1">
        <img src="https://images.unsplash.com/photo-1550989460-0adf9ea622e2?w=1000&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8N3x8Z3JvY2VyeXxlbnwwfHwwfHx8MA%3D%3D" alt="Grocery vegetables and products" />
      </div>

      <!-- Right: Login Form -->
      <div class="content-2">
        <h2 class="form-title"> Welcome</h2>
        <p class="form-subtitle">
          Sign in to your KGL account
        </p>

        <form class="login-form" id="loginForm" @submit.prevent="submit">
          <!-- Email Field -->
          <div class="form-group">
            <label for="email" class="form-label">
              <i class="bi bi-envelope"></i> Email Address
            </label>
            <input v-model="form.email" type="email" id="email" name="email" class="form-control" :class="{ 'is-invalid': submitted && emailError }" placeholder="your.email@example.com" />
            <div v-if="submitted && emailError" class="invalid-feedback">{{ emailError }}</div>
          </div>

          <!-- Password Field -->
          <div class="form-group">
            <label for="password" class="form-label">
              <i class="bi bi-lock"></i> Password
            </label>
            <div class="input-wrapper">
              <input v-model="form.password" :type="showPassword ? 'text' : 'password'" id="password" name="password" class="form-control" :class="{ 'is-invalid': submitted && passwordError }" placeholder="••••••••" />
              <button type="button" class="password-toggle" @click="showPassword = !showPassword" :aria-label="showPassword ? 'Hide password' : 'Show password'">
                <i :class="showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
              </button>
            </div>
            <div v-if="submitted && passwordError" class="invalid-feedback">{{ passwordError }}</div>
          </div>

          <!-- Remember & Forgot -->
          <div class="form-action">
            <label class="remember">
              <input type="checkbox" />
              <span>Remember me</span>
            </label>
            <a href="#" class="forgot">Forgot Password?</a>
          </div>

          <!-- Submit -->
          <button type="submit" class="login-btn" id="loginBtn" :disabled="isLoading">
            <i class="bi bi-box-arrow-in-right"></i> {{ isLoading ? 'Signing In...' : 'Sign In' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</div>

</template>

<style scoped>

*{
    padding: 0;
    margin: 0;
}

.login-container {
  background: linear-gradient(135deg, #373940 35%, #07000e 100%);
  background-attachment: fixed;
  min-height: 100vh;
  display: grid;
  place-items: center;
  font-family: "Inter", sans-serif;
}

/* Brand title */
.brand-title {
  font-family: "Poppins", sans-serif;
  color: #ffffff;
  font-size: 2.5rem;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-align: center;
  margin-bottom: 3rem;
  margin-top: 3rem;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

/* Card container */
.container {
  margin-top: 0;
  width: 85%;
  max-width: 1000px;
  border-radius: 16px;
}

/* Main layout */
.login-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  height: 550px;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  background: white;
}

/* LEFT: Image */
.content-1 {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.content-1 img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Dark overlay for image */
.content-1::after {
  content: "";
  position: absolute;
}
/* Dark overlay for image */
.content-1::after {
  content: "";
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.25);
}

/* RIGHT: Login form */
.content-2 {
  padding: 2rem 3rem;
  font-family: "Inter", sans-serif;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  color: #2c3e50;
  background: white;
  position: relative;
}

/* Titles */
.form-title {
  font-size: 2.2rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  color: #1a73e8;
  background: linear-gradient(135deg, #1a73e8 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.form-subtitle {
  font-size: 0.95rem;
  margin: 0.5rem 0 2.5rem 0;
  color: #666;
  line-height: 1.5;
}

/* Form validation styles */
.form-group {
  margin-bottom: 1.5rem;
  position: relative;
}

.form-group label {
  font-size: 0.9rem;
  margin-bottom: 0.6rem;
  display: block;
  font-weight: 600;
  color: #333;
  display: flex;
  align-items: center;
  gap: 5px;
}

.form-group label .required {
  color: #ea4335;
}

/* Inputs with enhanced styling */
.form-group input {
  font-size: 0.95rem;
  width: 100%;
  padding: 0.85rem 1rem;
  border-radius: 8px;
  border: 2px solid #e0e0e0;
  background: white;
  color: #333;
  outline: none;
  font-family: "Inter", sans-serif;
  transition: all 0.3s ease;
}

.form-group input::placeholder {
  color: #aaa;
}

.form-group input:focus {
  border-color: #1a73e8;
  box-shadow: 0 0 0 4px rgba(26, 115, 232, 0.1);
  background: #f8fbff;
}

.form-group input.is-invalid {
  border-color: #ea4335;
  background: #fff5f5;
}

.form-group input.is-invalid:focus {
  box-shadow: 0 0 0 4px rgba(234, 67, 53, 0.1);
  background: #fff5f5;
}

/* Error message styling */
.error-msg {
  display: block;
  color: #ea4335;
  font-size: 0.85rem;
  font-weight: 500;
  margin-top: 0.4rem;
  opacity: 0;
  max-height: 0;
  overflow: hidden;
  transition: all 0.3s ease;
  animation: none;
}

.error-msg.show {
  opacity: 1;
  max-height: 30px;
  animation: shake 0.4s ease-in-out;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-5px); }
  75% { transform: translateX(5px); }
}

/* Password field */
.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-wrapper input {
  width: 100%;
  padding-right: 3rem; /* Make room for the toggle button */
}

.password-toggle {
  position: absolute;
  right: 0.75rem;
  background: none;
  border: none;
  color: #666;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 4px;
  transition: color 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.password-toggle:hover {
  color: #1a73e8;
  background: rgba(26, 115, 232, 0.1);
}

.password-toggle:focus {
  outline: 2px solid #1a73e8;
  outline-offset: 2px;
}

/* Actions */
.form-action {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.85rem;
  margin: 2rem 0 2.5rem 0;
  gap: 1rem;
}

.remember {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  color: #666;
  user-select: none;
  white-space: nowrap;
}

.remember input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
  accent-color: #1a73e8;
}

.forgot {
  color: #1a73e8;
  text-decoration: none;
  font-weight: 600;
  transition: color 0.3s ease;
  white-space: nowrap;
}

.forgot:hover {
  color: #1557b0;
  text-decoration: underline;
}

/* Login button */
.login-btn {
  padding: 0.95rem;
  width: 100%;
  border-radius: 8px;
  border: none;
  background: linear-gradient(135deg, #1a73e8 0%, #1557b0 100%);
  color: white;
  font-size: 1rem;
  font-family: "Inter", sans-serif;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(26, 115, 232, 0.3);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.login-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #1557b0 0%, #1043a0 100%);
  box-shadow: 0 6px 20px rgba(26, 115, 232, 0.4);
  transform: translateY(-2px);
}

.login-btn:active:not(:disabled) {
  transform: translateY(0);
}

.login-btn:disabled {
  opacity: 0.8;
  cursor: not-allowed;
}

/* Loading spinner inside button */
.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Error text */
.error-msg {
  display: none;
  font-size: 0.85rem;
  color: #ea4335;
  margin-top: 0.4rem;
  font-weight: 500;
}

.error-msg.show {
  display: block;
  animation: shake 0.3s ease;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-5px); }
  75% { transform: translateX(5px); }
}

/* Form footer */
.form-footer {
  margin-top: 1.5rem;
  text-align: center;
  color: #666;
  font-size: 0.9rem;
}

.form-footer a {
  color: #1a73e8;
  text-decoration: none;
  font-weight: 600;
}

.form-footer a:hover {
  text-decoration: underline;
}

/* RESPONSIVE */
@media (max-width: 768px) {
  .logo {
    height: 40px;
    width: 100px;
    top: 1rem;
    left: 1rem;
  }

  .brand-title {
    font-size: 1.8rem;
    margin-top: 2rem;
    margin-bottom: 2rem;
  }

  .container {
    width: 92%;
  }

  .login-content {
    grid-template-columns: 1fr;
    height: auto;
  }

  .content-1 {
    height: 250px;
  }

  .content-2 {
    padding: 2rem;
  }

  .form-title {
    font-size: 1.5rem;
  }

  .form-action {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
}

/* Custom validation styles */
.invalid-feedback {
  display: block;
  color: #dc3545;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.form-control.is-invalid {
  border-color: #dc3545;
}
</style>
