<template>
    <div class="admin-login">
        <div class="admin-card">
            <div class="admin-login-header">
                <h1>Cube Admin</h1>
                <p>Вход в панель управления</p>
            </div>

            <form @submit.prevent="handleLogin">
                <div class="admin-form-group">
                    <label for="login-email">Email</label>

                    <input
                        id="login-email"
                        v-model.trim="email"
                        type="email"
                        class="admin-input"
                        placeholder="Введите email"
                        required
                    >
                </div>

                <div class="admin-form-group">
                    <label for="login-password">Пароль</label>

                    <input
                        id="login-password"
                        v-model="password"
                        type="password"
                        class="admin-input"
                        placeholder="Введите пароль"
                        required
                    >
                </div>

                <p v-if="error" class="admin-error">
                    {{ error }}
                </p>

                <button
                    type="submit"
                    class="admin-btn"
                    :disabled="loading"
                >
                    {{ loading ? 'Вход...' : 'Войти' }}
                </button>
            </form>

            <RouterLink to="/" class="admin-back-link">
                Вернуться на сайт
            </RouterLink>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue';

const emit = defineEmits(['login']);

const email = ref('');
const password = ref('');
const error = ref('');
const loading = ref(false);

function handleLogin() {
    error.value = '';

    if (!email.value || !password.value) {
        error.value = 'Заполните все поля';
        return;
    }

    loading.value = true;

    emit('login', {
        email: email.value,
        password: password.value,
        setLoading: (value) => {
            loading.value = value;
        },
        setError: (message) => {
            error.value = message;
        }
    });
}
</script>

<style scoped>
.admin-login {
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 24px;
}

.admin-card {
    width: 100%;
    max-width: 420px;
    padding: 36px;
    border-radius: 18px;
    background: var(--card-bg, #1e1e2d);
    box-shadow: 0 15px 50px rgba(0, 0, 0, 0.25);
}

.admin-login-header {
    text-align: center;
    margin-bottom: 30px;
}

.admin-login-header h1 {
    margin: 0 0 8px;
    font-size: 28px;
}

.admin-login-header p {
    opacity: 0.65;
}

.admin-form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 20px;
}

.admin-input {
    width: 100%;
    box-sizing: border-box;
    padding: 13px 15px;
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 9px;
    background: rgba(255, 255, 255, 0.05);
    color: inherit;
    font: inherit;
    outline: none;
}

.admin-input:focus {
    border-color: #a855f7;
}

.admin-btn {
    width: 100%;
    padding: 14px;
    border: none;
    border-radius: 9px;
    background: #9333ea;
    color: white;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
}

.admin-btn:hover {
    background: #7e22ce;
}

.admin-btn:disabled {
    opacity: 0.6;
    cursor: wait;
}

.admin-error {
    color: #ef4444;
    font-size: 14px;
    margin-bottom: 15px;
}

.admin-back-link {
    display: block;
    margin-top: 22px;
    text-align: center;
    color: inherit;
    opacity: 0.65;
    text-decoration: none;
}

.admin-back-link:hover {
    opacity: 1;
}
</style>