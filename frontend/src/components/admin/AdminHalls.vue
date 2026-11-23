<template>
    <section class="admin-section">
        <div class="section-header">
            <div>
                <h2>Управление залами</h2>
                <p>Добавление и удаление залов антикафе</p>
            </div>

            <button
                class="admin-action-btn"
                @click="loadHalls"
                :disabled="loading"
            >
                Обновить
            </button>
        </div>

        <form class="admin-form" @submit.prevent="createHall">
            <input
                v-model.trim="form.name"
                type="text"
                placeholder="Название зала"
                required
            >

            <input
                v-model.number="form.capacity"
                type="number"
                min="1"
                placeholder="Вместимость (чел.)"
                required
            >

            <input
                v-model.number="form.price_per_hour"
                type="number"
                min="0"
                placeholder="Цена за час (₽)"
            >

            <input
                v-model.trim="form.image_url"
                type="text"
                placeholder="URL картинки (images/hall-1.jpg)"
            >

            <input
                v-model.trim="form.description"
                type="text"
                placeholder="Описание"
            >

            <button
                type="submit"
                class="admin-submit-btn"
                :disabled="saving"
            >
                {{ saving ? 'Добавление...' : 'Добавить зал' }}
            </button>
        </form>

        <p v-if="error" class="admin-error">
            {{ error }}
        </p>

        <p v-if="success" class="admin-success">
            {{ success }}
        </p>

        <div v-if="loading" class="admin-message">
            Загрузка залов...
        </div>

        <div v-else-if="halls.length === 0" class="admin-message">
            Залов пока нет.
        </div>

        <div v-else class="table-wrapper">
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Название</th>
                        <th>Вместимость</th>
                        <th>Цена/час</th>
                        <th>Действие</th>
                    </tr>
                </thead>

                <tbody>
                    <tr v-for="hall in halls" :key="hall.id">
                        <td>{{ hall.id }}</td>
                        <td>{{ hall.name }}</td>
                        <td>{{ hall.capacity }}</td>
                        <td>{{ hall.price_per_hour }} ₽</td>

                        <td>
                            <button
                                class="delete-btn"
                                @click="deleteHall(hall)"
                                :disabled="deletingId === hall.id"
                            >
                                {{ deletingId === hall.id ? 'Удаление...' : 'Удалить' }}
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

const halls = ref([]);

const loading = ref(false);
const saving = ref(false);
const deletingId = ref(null);

const error = ref('');
const success = ref('');

const form = reactive({
    name: '',
    capacity: null,
    price_per_hour: 0,
    image_url: '',
    description: ''
});

async function loadHalls() {
    loading.value = true;
    error.value = '';

    try {
        const response = await adminService.getHalls();

        halls.value = Array.isArray(response)
            ? response
            : [];
    } catch (err) {
        error.value = err.message || 'Не удалось загрузить залы';
    } finally {
        loading.value = false;
    }
}

async function createHall() {
    error.value = '';
    success.value = '';

    saving.value = true;

    try {
        await adminService.createHall({
            name: form.name,
            capacity: form.capacity,
            price_per_hour: form.price_per_hour || 0,
            image_url: form.image_url,
            description: form.description
        });

        form.name = '';
        form.capacity = null;
        form.price_per_hour = 0;
        form.image_url = '';
        form.description = '';

        success.value = 'Зал успешно добавлен';

        await loadHalls();
    } catch (err) {
        error.value = err.message || 'Не удалось добавить зал';
    } finally {
        saving.value = false;
    }
}

async function deleteHall(hall) {
    if (!confirm(`Удалить зал «${hall.name}»?`)) {
        return;
    }

    error.value = '';
    success.value = '';
    deletingId.value = hall.id;

    try {
        await adminService.deleteHall(hall.id);

        success.value = 'Зал удалён';

        await loadHalls();
    } catch (err) {
        error.value = err.message || 'Не удалось удалить зал';
    } finally {
        deletingId.value = null;
    }
}

onMounted(loadHalls);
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

.admin-form input {
    min-width: 0;
    padding: 12px;
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.05);
    color: inherit;
    outline: none;
}

.admin-form input:focus {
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
    min-width: 600px;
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