<template>
    <section class="admin-section">
        <div class="section-header">
            <div>
                <h2>Заявки на бронирование</h2>
                <p>Список поступивших заявок</p>
            </div>

            <button
                class="admin-action-btn"
                @click="loadBookings"
                :disabled="loading"
            >
                Обновить
            </button>
        </div>

        <div v-if="loading" class="admin-message">
            Загрузка заявок...
        </div>

        <div v-else-if="error" class="admin-message error">
            {{ error }}
        </div>

        <div v-else-if="bookings.length === 0" class="admin-message">
            Заявок пока нет.
        </div>

        <div v-else class="table-wrapper">
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Клиент</th>
                        <th>Телефон</th>
                        <th>Зал</th>
                        <th>Дата</th>
                        <th>Время</th>
                        <th>Гостей</th>
                        <th>Повод</th>
                        <th>Статус</th>
                    </tr>
                </thead>

                <tbody>
                    <tr
                        v-for="booking in bookings"
                        :key="booking.id"
                    >
                        <td>{{ booking.id }}</td>
                        <td>{{ booking.client_name }}</td>
                        <td>{{ booking.client_phone }}</td>
                        <td>{{ booking.hall_name || '—' }}</td>
                        <td>{{ formatDate(booking.booking_date) }}</td>

                        <td>
                            {{ formatTime(booking.start_time) }}
                            -
                            {{ formatTime(booking.end_time) }}
                        </td>

                        <td>{{ booking.guests_count }}</td>
                        <td>{{ booking.event_type || '—' }}</td>

                        <td>
                            <span
                                class="status-badge"
                                :class="`status-${booking.status}`"
                            >
                                {{ booking.status || '—' }}
                            </span>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </section>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import adminService from '../../services/adminService';

const bookings = ref([]);
const loading = ref(false);
const error = ref('');

function formatDate(value) {
    if (!value) return '—';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return String(value).split('T')[0];
    }

    return date.toLocaleDateString('ru-RU');
}

function formatTime(value) {
    if (!value) return '—';

    return String(value).slice(0, 5);
}

async function loadBookings() {
    loading.value = true;
    error.value = '';

    try {
        const response = await adminService.getBookings();

        bookings.value = Array.isArray(response)
            ? response
            : [];
    } catch (err) {
        error.value = err.message || 'Не удалось загрузить заявки';
    } finally {
        loading.value = false;
    }
}

onMounted(loadBookings);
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

.admin-action-btn {
    padding: 10px 18px;
    border: none;
    border-radius: 8px;
    background: #9333ea;
    color: white;
    cursor: pointer;
}

.admin-action-btn:disabled {
    opacity: 0.5;
}

.table-wrapper {
    width: 100%;
    overflow-x: auto;
}

.admin-table {
    width: 100%;
    border-collapse: collapse;
    min-width: 850px;
}

.admin-table th,
.admin-table td {
    padding: 13px;
    text-align: left;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.admin-table th {
    color: #c084fc;
    font-weight: 600;
}

.admin-table tr:hover {
    background: rgba(255, 255, 255, 0.03);
}

.admin-message {
    padding: 25px;
    text-align: center;
    opacity: 0.7;
}

.admin-message.error {
    color: #ef4444;
    opacity: 1;
}

.status-badge {
    display: inline-block;
    padding: 5px 9px;
    border-radius: 6px;
    background: rgba(168, 85, 247, 0.15);
    font-size: 12px;
}

@media (max-width: 600px) {
    .section-header {
        align-items: flex-start;
        flex-direction: column;
    }
}
</style>