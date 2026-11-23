<template>
    <div class="admin-page">
        <AdminLogin
            v-if="!currentUser"
            @login="handleLogin"
        />

        <AdminDashboard
            v-else
            :user="currentUser"
            @logout="handleLogout"
        />
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

import AdminLogin from '../components/admin/AdminLogin.vue';
import AdminDashboard from '../components/admin/AdminDashboard.vue';

import { authService } from '../services/authService';

const currentUser = ref(null);

async function handleLogin(credentials) {
    credentials.setLoading(true);
    credentials.setError('');

    try {
        const user = await authService.login(
            credentials.email,
            credentials.password
        );

        currentUser.value = user;
    } catch (error) {
        credentials.setError(error.message || 'Ошибка авторизации');
    } finally {
        credentials.setLoading(false);
    }
}

function handleLogout() {
    authService.logout();
    currentUser.value = null;
}

function handleUnauthorized() {
    currentUser.value = null;
}

onMounted(() => {
    if (authService.isAuthenticated()) {
        currentUser.value = authService.getCurrentUser();
    }

    window.addEventListener(
        'cube:unauthorized',
        handleUnauthorized
    );
});

onUnmounted(() => {
    window.removeEventListener(
        'cube:unauthorized',
        handleUnauthorized
    );
});
</script>

<style scoped>
.admin-page {
    min-height: 100vh;
    background: #11111b;
    color: #f5f5f5;
    font-family: Arial, sans-serif;
}
</style>
