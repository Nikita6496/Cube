<template>
    <section class="admin-section bookings-admin">
        <div class="section-header">
            <div>
                <h2>Заявки на бронирование</h2>
                <p>Просмотр, поиск и обработка заявок клиентов</p>
            </div>
            <button class="admin-action-btn" @click="loadBookings" :disabled="loading">
                {{ loading ? 'Загрузка...' : 'Обновить' }}
            </button>
        </div>

        <div class="booking-filters">
            <label class="booking-search">
                <span>Поиск</span>
                <input
                    v-model="search"
                    type="search"
                    placeholder="Имя, телефон, email или ID"
                    @keyup.enter="loadBookings"
                >
            </label>
            <label>
                <span>Статус</span>
                <select v-model="statusFilter" @change="loadBookings">
                    <option value="all">Все статусы</option>
                    <option v-for="item in statuses" :key="item.value" :value="item.value">
                        {{ item.label }}
                    </option>
                </select>
            </label>
            <button class="admin-action-btn secondary" @click="resetFilters">Сбросить</button>
            <button class="admin-action-btn" @click="loadBookings" :disabled="loading">Найти</button>
        </div>

        <div v-if="error" class="admin-message error">{{ error }}</div>
        <div v-if="notice" class="admin-message success">{{ notice }}</div>
        <div v-if="loading" class="admin-message">Загрузка заявок...</div>
        <div v-else-if="bookings.length === 0" class="admin-message">
            По выбранным условиям заявок не найдено.
        </div>

        <div v-else class="table-wrapper">
            <table class="admin-table bookings-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Клиент</th>
                        <th>Телефон</th>
                        <th>Зал</th>
                        <th>Дата</th>
                        <th>Время</th>
                        <th>Гостей</th>
                        <th>Статус</th>
                        <th>Действие</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="booking in bookings" :key="booking.id">
                        <td>#{{ booking.id }}</td>
                        <td>{{ booking.client_name }}</td>
                        <td>{{ booking.client_phone }}</td>
                        <td>{{ booking.hall_name || 'Без зала' }}</td>
                        <td>{{ formatDate(booking.booking_date) }}</td>
                        <td>{{ formatTime(booking.start_time) }}–{{ formatTime(booking.end_time) }}</td>
                        <td>{{ booking.guests_count }}</td>
                        <td>
                            <span class="status-badge" :class="`status-${booking.status}`">
                                {{ statusLabel(booking.status) }}
                            </span>
                        </td>
                        <td>
                            <button class="booking-small-btn" @click="openBooking(booking.id)">Открыть</button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div v-if="selectedBooking" class="booking-modal-backdrop" @click.self="closeBooking">
            <section class="booking-modal" role="dialog" aria-modal="true" aria-labelledby="booking-modal-title">
                <div class="booking-modal-header">
                    <div>
                        <h3 id="booking-modal-title">Заявка #{{ selectedBooking.id }}</h3>
                        <p>{{ selectedBooking.client_name }} · {{ selectedBooking.client_phone }}</p>
                    </div>
                    <button class="booking-close-btn" @click="closeBooking" aria-label="Закрыть">×</button>
                </div>

                <div v-if="detailsLoading" class="admin-message">Загрузка данных заявки...</div>
                <template v-else>
                    <div v-if="modalError" class="admin-message error">{{ modalError }}</div>

                    <div class="booking-detail-grid">
                        <div><span>Email</span><strong>{{ selectedBooking.client_email || '—' }}</strong></div>
                        <div><span>Зал</span><strong>{{ selectedBooking.hall_name || 'Без зала' }}</strong></div>
                        <div><span>Повод</span><strong>{{ selectedBooking.event_type || '—' }}</strong></div>
                        <div><span>Создана</span><strong>{{ formatDateTime(selectedBooking.created_at) }}</strong></div>
                    </div>

                    <div class="booking-edit-form">
                        <h4>Данные бронирования</h4>
                        <div class="booking-edit-grid">
                            <label>Дата
                                <input v-model="editForm.booking_date" type="date">
                            </label>
                            <label>Количество гостей
                                <input v-model.number="editForm.guests_count" type="number" min="1" max="50">
                            </label>
                            <label>Начало
                                <input v-model="editForm.start_time" type="time">
                            </label>
                            <label>Окончание
                                <input v-model="editForm.end_time" type="time">
                            </label>
                            <label>Повод
                                <input v-model="editForm.event_type" type="text" maxlength="100">
                            </label>
                            <label>Зал (ID, пусто — без зала)
                                <input v-model="editForm.hall_id" type="number" min="1">
                            </label>
                        </div>
                        <label>Интересы
                            <input v-model="editForm.interests" type="text" maxlength="1000">
                        </label>
                        <label>Комментарий клиента
                            <textarea v-model="editForm.comment" rows="2" maxlength="2000"></textarea>
                        </label>
                        <button class="admin-action-btn" @click="saveBooking" :disabled="saving">
                            {{ saving ? 'Сохранение...' : 'Сохранить изменения' }}
                        </button>
                    </div>

                    <div class="booking-status-editor">
                        <h4>Обработка заявки</h4>
                        <label>Новый статус
                            <select v-model="nextStatus">
                                <option v-for="item in statuses" :key="item.value" :value="item.value">
                                    {{ item.label }}
                                </option>
                            </select>
                        </label>
                        <label>Причина отказа / комментарий администратора
                            <textarea
                                v-model="adminComment"
                                rows="2"
                                maxlength="1000"
                                placeholder="При отклонении заявки обязательно укажите причину"
                            ></textarea>
                        </label>
                        <div class="booking-modal-actions">
                            <button class="admin-action-btn" @click="saveStatus" :disabled="saving">
                                {{ saving ? 'Сохранение...' : 'Изменить статус' }}
                            </button>
                            <button class="admin-action-btn danger" @click="removeBooking" :disabled="saving">
                                Удалить заявку
                            </button>
                        </div>
                    </div>
                </template>
            </section>
        </div>
    </section>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue';
import adminService from '../../services/adminService';

const statuses = [
    { value: 'new', label: 'Новая' },
    { value: 'in_progress', label: 'В обработке' },
    { value: 'accepted', label: 'Принята' },
    { value: 'rejected', label: 'Отклонена' },
    { value: 'completed', label: 'Завершена' }
];

const bookings = ref([]);
const loading = ref(false);
const error = ref('');
const notice = ref('');
const search = ref('');
const statusFilter = ref('all');
const selectedBooking = ref(null);
const detailsLoading = ref(false);
const modalError = ref('');
const saving = ref(false);
const nextStatus = ref('new');
const adminComment = ref('');
const editForm = reactive({
    booking_date: '',
    start_time: '',
    end_time: '',
    guests_count: 1,
    hall_id: '',
    event_type: '',
    interests: '',
    comment: ''
});

function formatDate(value) {
    if (!value) return '—';
    const raw = String(value).split('T')[0];
    const parts = raw.split('-');
    return parts.length === 3 ? `${parts[2]}.${parts[1]}.${parts[0]}` : raw;
}

function formatTime(value) {
    return value ? String(value).slice(0, 5) : '—';
}

function formatDateTime(value) {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString('ru-RU');
}

function statusLabel(value) {
    return statuses.find(item => item.value === value)?.label || value || '—';
}

async function loadBookings() {
    loading.value = true;
    error.value = '';
    notice.value = '';
    try {
        const result = await adminService.getBookings({ status: statusFilter.value, search: search.value.trim() });
        bookings.value = Array.isArray(result) ? result : [];
    } catch (err) {
        error.value = err.message || 'Не удалось загрузить заявки.';
    } finally {
        loading.value = false;
    }
}

function resetFilters() {
    search.value = '';
    statusFilter.value = 'all';
    loadBookings();
}

function fillEditForm(booking) {
    editForm.booking_date = String(booking.booking_date || '').split('T')[0];
    editForm.start_time = formatTime(booking.start_time);
    editForm.end_time = formatTime(booking.end_time);
    editForm.guests_count = Number(booking.guests_count) || 1;
    editForm.hall_id = booking.hall_id ?? '';
    editForm.event_type = booking.event_type || '';
    editForm.interests = booking.interests || '';
    editForm.comment = booking.comment || '';
}

async function openBooking(id) {
    selectedBooking.value = { id };
    detailsLoading.value = true;
    modalError.value = '';
    try {
        const booking = await adminService.getBooking(id);
        selectedBooking.value = booking;
        fillEditForm(booking);
        nextStatus.value = booking.status || 'new';
        adminComment.value = booking.admin_comment || '';
    } catch (err) {
        modalError.value = err.message || 'Не удалось загрузить заявку.';
    } finally {
        detailsLoading.value = false;
    }
}

function closeBooking() {
    selectedBooking.value = null;
    modalError.value = '';
}

async function saveBooking() {
    if (!editForm.booking_date || !editForm.start_time || !editForm.end_time) {
        modalError.value = 'Заполните дату и время бронирования.';
        return;
    }
    if (editForm.end_time <= editForm.start_time) {
        modalError.value = 'Время окончания должно быть позже времени начала.';
        return;
    }
    saving.value = true;
    modalError.value = '';
    try {
        await adminService.updateBooking(selectedBooking.value.id, {
            ...editForm,
            hall_id: editForm.hall_id === '' ? null : Number(editForm.hall_id),
            guests_count: Number(editForm.guests_count)
        });
        notice.value = 'Изменения заявки сохранены.';
        await openBooking(selectedBooking.value.id);
        await loadBookings();
    } catch (err) {
        modalError.value = err.message || 'Не удалось сохранить заявку.';
    } finally {
        saving.value = false;
    }
}

async function saveStatus() {
    if (nextStatus.value === 'rejected' && adminComment.value.trim().length < 3) {
        modalError.value = 'Для отклонения заявки укажите причину (не менее 3 символов).';
        return;
    }
    saving.value = true;
    modalError.value = '';
    try {
        await adminService.updateBookingStatus(selectedBooking.value.id, nextStatus.value, adminComment.value);
        notice.value = 'Статус заявки обновлён.';
        await openBooking(selectedBooking.value.id);
        await loadBookings();
    } catch (err) {
        modalError.value = err.message || 'Не удалось изменить статус.';
    } finally {
        saving.value = false;
    }
}

async function removeBooking() {
    if (!window.confirm(`Удалить заявку #${selectedBooking.value.id}? Это действие нельзя отменить.`)) return;
    saving.value = true;
    modalError.value = '';
    try {
        await adminService.deleteBooking(selectedBooking.value.id);
        closeBooking();
        notice.value = 'Заявка удалена.';
        await loadBookings();
    } catch (err) {
        modalError.value = err.message || 'Не удалось удалить заявку.';
    } finally {
        saving.value = false;
    }
}

onMounted(loadBookings);
</script>

<style scoped>
.admin-section { width: 100%; }
.section-header { display: flex; justify-content: space-between; align-items: center; gap: 20px; margin-bottom: 22px; }
.section-header h2 { margin: 0 0 6px; }
.section-header p { margin: 0; opacity: .65; }
.admin-action-btn, .booking-small-btn { padding: 10px 16px; border: 0; border-radius: 8px; background: #9333ea; color: #fff; cursor: pointer; font: inherit; }
.admin-action-btn:disabled { opacity: .5; cursor: not-allowed; }
.admin-action-btn.secondary { background: rgba(148, 163, 184, .18); color: inherit; }
.admin-action-btn.danger { background: #dc2626; }
.booking-filters { display: flex; align-items: end; gap: 12px; flex-wrap: wrap; margin-bottom: 20px; padding: 16px; border: 1px solid var(--border-color, rgba(148,163,184,.2)); border-radius: 12px; }
.booking-filters label, .booking-modal label { display: flex; flex-direction: column; gap: 6px; min-width: 150px; flex: 1; font-size: 13px; }
.booking-filters input, .booking-filters select, .booking-modal input, .booking-modal select, .booking-modal textarea { width: 100%; box-sizing: border-box; padding: 10px 12px; border: 1px solid var(--border-color, rgba(148,163,184,.3)); border-radius: 8px; background: var(--card-bg, rgba(148,163,184,.08)); color: inherit; font: inherit; }
.booking-search { flex: 2 !important; }
/* Не допускаем белый текст в нативном списке фильтра на светлом фоне. */
.booking-filters select {
    color: #1f2937;
    background-color: #fff;
    color-scheme: light;
}
.booking-filters select option {
    color: #1f2937;
    background-color: #fff;
}

/* Выпадающий список статуса в окне заявки: фиксируем контраст
   самого поля и нативных пунктов списка в обеих темах. */
.booking-modal select {
    color: #f9fafb;
    background-color: #262626;
    color-scheme: dark;
    border-color: rgba(168, 85, 247, .55);
}

.booking-modal select option {
    color: #f9fafb;
    background-color: #262626;
}

:global(body.light-theme) .booking-modal select {
    color: #1f2937;
    background-color: #ffffff;
    color-scheme: light;
}

:global(body.light-theme) .booking-modal select option {
    color: #1f2937;
    background-color: #ffffff;
}

.booking-modal select:focus {
    outline: 2px solid #a855f7;
    outline-offset: 1px;
}
.table-wrapper { width: 100%; overflow-x: auto; }
.admin-table { width: 100%; border-collapse: collapse; min-width: 900px; }
.admin-table th, .admin-table td { padding: 12px; text-align: left; border-bottom: 1px solid rgba(148,163,184,.16); white-space: nowrap; }
.admin-table th { color: #c084fc; font-weight: 600; }
.admin-table tbody tr:hover { background: rgba(148,163,184,.05); }
.booking-small-btn { padding: 7px 11px; font-size: 12px; }
.admin-message { padding: 22px; text-align: center; opacity: .75; }
.admin-message.error { color: #ef4444; opacity: 1; }
.admin-message.success { color: #16a34a; opacity: 1; }
.status-badge { display: inline-block; padding: 5px 9px; border-radius: 6px; background: rgba(168,85,247,.15); font-size: 12px; }
.status-new { background: rgba(59,130,246,.16); }
.status-in_progress { background: rgba(234,179,8,.16); }
.status-accepted { background: rgba(34,197,94,.16); }
.status-rejected { background: rgba(239,68,68,.16); }
.status-completed { background: rgba(148,163,184,.18); }
.booking-modal-backdrop { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 20px; background: rgba(0,0,0,.68); }
.booking-modal { width: min(760px, 100%); max-height: 90vh; overflow-y: auto; padding: 24px; border: 1px solid rgba(148,163,184,.25); border-radius: 16px; background: var(--card-bg, #171717); color: var(--text-color, #fff); box-shadow: 0 20px 70px rgba(0,0,0,.35); }
.booking-modal-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; margin-bottom: 18px; }
.booking-modal-header h3 { margin: 0 0 5px; }
.booking-modal-header p { margin: 0; opacity: .65; }
.booking-close-btn { border: 0; background: transparent; color: inherit; font-size: 28px; cursor: pointer; line-height: 1; }
.booking-detail-grid { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 12px; margin-bottom: 22px; }
.booking-detail-grid div { display: flex; flex-direction: column; gap: 4px; padding: 11px; border-radius: 8px; background: rgba(148,163,184,.08); }
.booking-detail-grid span { font-size: 12px; opacity: .6; }
.booking-detail-grid strong { font-size: 14px; overflow-wrap: anywhere; }
.booking-edit-form, .booking-status-editor { display: flex; flex-direction: column; gap: 12px; padding-top: 18px; margin-top: 18px; border-top: 1px solid rgba(148,163,184,.2); }
.booking-edit-form h4, .booking-status-editor h4 { margin: 0; }
.booking-edit-grid { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 12px; }
.booking-modal-actions { display: flex; flex-wrap: wrap; gap: 10px; }
@media (max-width: 600px) { .section-header { align-items: flex-start; flex-direction: column; } .booking-detail-grid, .booking-edit-grid { grid-template-columns: 1fr; } .booking-modal { padding: 17px; } .booking-modal-backdrop { padding: 8px; } }
</style>
