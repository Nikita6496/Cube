<template>
    <section class="admin-section">
        <div class="section-header">
            <div>
                <h2>Управление администраторами</h2>
                <p>Добавление и удаление пользователей панели</p>
            </div>

            <button
                class="admin-action-btn"
                @click="loadUsers"
                :disabled="loading"
            >
                Обновить
            </button>
        </div>

        <form class="admin-form" @submit.prevent="createUser">
            <input
                v-model.trim="form.name"
                type="text"
                placeholder="Имя"
                required
            >

            <input
                v-model.trim="form.email"
                type="email"
                placeholder="Email"
                required
            >

            <input
                v-model="form.password"
                type="password"
                placeholder="Пароль"
                required
            >

            <select v-model="form.role">
                <option value="manager">Менеджер</option>
                <option value="admin">Администратор</option>
            </select>

            <button
                type="submit"
                class="admin-submit-btn"
                :disabled="saving"
            >
                {{ saving ? 'Добавление...' : 'Добавить пользователя' }}
            </button>
        </form>

        <p v-if="error" class="admin-error">
            {{ error }}
        </p>

        <p v-if="success" class="admin-success">
            {{ success }}
        </p>

        <div v-if="loading" class="admin-message">
            Загрузка пользователей...
        </div>

        <div v-else-if="users.length === 0" class="admin-message">
            Пользователей пока нет.
        </div>

        <div v-else class="table-wrapper">
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Имя</th>
                        <th>Email</th>
                        <th>Роль</th>
                        <th>Действие</th>
                    </tr>
                </thead>

                <tbody>
                    <tr
                        v-for="user in users"
                        :key="user.id"
                    >
                        <td>{{ user.id }}</td>
                        <td>{{ user.name }}</td>
                        <td>{{ user.email }}</td>

                        <td>
                            <span
                                :class="user.role === 'admin' ? 'role-admin' : 'role-manager'"
                            >
                                {{ user.role === 'admin' ? 'Администратор' : 'Менеджер' }}
                            </span>
                        </td>

                        <td>
                            <span
                                v-if="Number(user.id) === Number(currentUser?.id)"
                                class="current-user"
                            >
                                Это вы
                            </span>

                            <button
                                v-else
                                class="delete-btn"
                                @click="deleteUser(user)"
                                :disabled="deletingId === user.id"
                            >
                                {{ deletingId === user.id ? 'Удаление...' : 'Удалить' }}
                            </button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </section>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import adminService from '../../services/adminService';
import { authService } from '../../services/authService';

const users = ref([]);

const currentUser = ref(authService.getCurrentUser());
const loading = ref(false);
const saving = ref(false);
const deletingId = ref(null);

const error = ref('');
const success = ref('');

const form = reactive({
    name: '',
    email: '',
    password: '',
    role: 'manager'
});

async function loadUsers() {
    loading.value = true;
    error.value = '';

    try {
        const response = await adminService.getUsers();

        users.value = Array.isArray(response)
            ? response
            : [];
    } catch (err) {
        error.value = err.message || 'Не удалось загрузить пользователей';
    } finally {
        loading.value = false;
    }
}

async function createUser() {
    error.value = '';
    success.value = '';

    saving.value = true;

    try {
        await adminService.createUser({
            name: form.name,
            email: form.email,
            password: form.password,
            role: form.role
        });

        form.name = '';
        form.email = '';
        form.password = '';
        form.role = 'manager';

        success.value = 'Пользователь успешно добавлен';

        await loadUsers();
    } catch (err) {
        error.value = err.message || 'Не удалось добавить пользователя';
    } finally {
        saving.value = false;
    }
}

async function deleteUser(user) {
    if (Number(user.id) === Number(currentUser.value?.id)) {
        error.value = 'Нельзя удалить собственную учётную запись';
        return;
    }

    if (!confirm(`Удалить пользователя «${user.name}»?`)) {
        return;
    }

    error.value = '';
    success.value = '';
    deletingId.value = user.id;

    try {
        await adminService.deleteUser(user.id);

        success.value = 'Пользователь удалён';

        await loadUsers();
    } catch (err) {
        error.value = err.message || 'Не удалось удалить пользователя';
    } finally {
        deletingId.value = null;
    }
}

onMounted(loadUsers);
</script>

<style scoped>
.admin-section {
    width: 100%;
}

.section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
    margin-bottom: 24px;
}

.section-header h2 {
    margin: 0 0 6px;
}

.section-header p {
    margin: 0;
    opacity: 0.6;
}

.admin-action-btn,
.admin-submit-btn {
    padding: 11px 18px;
    border: none;
    border-radius: 8px;
    background: #9333ea;
    color: white;
    cursor: pointer;
}

.admin-form {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    margin-bottom: 20px;
}

.admin-form input,
.admin-form select {
    min-width: 0;
    padding: 12px;
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 8px;
    background: #252536;
    color: white;
    outline: none;
}

.admin-form input:focus,
.admin-form select:focus {
    border-color: #a855f7;
}

.admin-submit-btn {
    grid-column: 1 / -1;
}

.table-wrapper {
    overflow-x: auto;
}

.admin-table {
    width: 100%;
    border-collapse: collapse;
    min-width: 650px;
}

.admin-table th,
.admin-table td {
    padding: 13px;
    text-align: left;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.admin-table th {
    color: #c084fc;
}

.role-admin {
    color: #c084fc;
    font-weight: 600;
}

.role-manager {
    color: #60a5fa;
}

.current-user {
    color: #9ca3af;
}

.delete-btn {
    padding: 8px 12px;
    border: none;
    border-radius: 7px;
    background: #dc2626;
    color: white;
    cursor: pointer;
}

.delete-btn:disabled,
.admin-submit-btn:disabled {
    opacity: 0.5;
    cursor: wait;
}

.admin-error {
    color: #ef4444;
}

.admin-success {
    color: #4ade80;
}

.admin-message {
    padding: 20px;
    text-align: center;
    opacity: 0.7;
}

@media (max-width: 650px) {
    .admin-form {
        grid-template-columns: 1fr;
    }

    .section-header {
        align-items: flex-start;
        flex-direction: column;
    }
}
</style>