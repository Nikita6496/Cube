<template>
    <section class="admin-section">
        <div class="section-header">
            <div>
                <h2>Управление развлечениями</h2>
                <p>Добавление и удаление развлечений</p>
            </div>

            <button
                class="admin-action-btn"
                @click="loadEntertainments"
                :disabled="loading"
            >
                Обновить
            </button>
        </div>

        <form
            class="admin-form"
            @submit.prevent="createEntertainment"
        >
            <input
                v-model.trim="form.name"
                type="text"
                placeholder="Название"
                required
            >

            <input
                v-model.trim="form.slug"
                type="text"
                placeholder="Slug (playstation-5)"
                required
            >

            <input
                v-model.trim="form.category"
                type="text"
                placeholder="Категория (vr, board)"
                required
            >

            <input
                v-model.number="form.price"
                type="number"
                min="0"
                step="0.01"
                placeholder="Цена (₽)"
            >

            <input
                v-model.number="form.units_available"
                type="number"
                min="0"
                max="100000"
                step="1"
                placeholder="Количество в наличии (шт.)"
                required
            >

            <input
                v-model.trim="form.image_url"
                type="text"
                placeholder="URL картинки (images/cat-ps.jpg)"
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
                {{ saving ? 'Добавление...' : 'Добавить развлечение' }}
            </button>
        </form>

        <p v-if="error" class="admin-error">
            {{ error }}
        </p>

        <p v-if="success" class="admin-success">
            {{ success }}
        </p>

        <div v-if="loading" class="admin-message">
            Загрузка развлечений...
        </div>

        <div
            v-else-if="entertainments.length === 0"
            class="admin-message"
        >
            Развлечений пока нет.
        </div>

        <div v-else class="table-wrapper">
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Название</th>
                        <th>Категория</th>
                        <th>Цена</th>
                        <th>Количество</th>
                        <th>Действие</th>
                    </tr>
                </thead>

                <tbody>
                    <tr
                        v-for="item in entertainments"
                        :key="item.id"
                    >
                        <td>{{ item.id }}</td>
                        <td>{{ item.name }}</td>
                        <td>{{ item.category }}</td>
                        <td>{{ item.price }} ₽</td>
                        <td>
                            <div class="quantity-editor">
                                <input
                                    v-model.number="quantityDrafts[item.id]"
                                    type="number"
                                    min="0"
                                    max="100000"
                                    step="1"
                                    :aria-label="`Количество развлечения ${item.name}`"
                                >
                                <button
                                    type="button"
                                    class="quantity-save-btn"
                                    :disabled="savingQuantityId === item.id"
                                    @click="saveQuantity(item)"
                                >
                                    {{ savingQuantityId === item.id ? 'Сохранение...' : 'Сохранить' }}
                                </button>
                            </div>
                        </td>

                        <td>
                            <button
                                class="delete-btn"
                                @click="deleteEntertainment(item)"
                                :disabled="deletingId === item.id"
                            >
                                {{ deletingId === item.id ? 'Удаление...' : 'Удалить' }}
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

const entertainments = ref([]);

const loading = ref(false);
const saving = ref(false);
const deletingId = ref(null);
const savingQuantityId = ref(null);
const quantityDrafts = reactive({});

const error = ref('');
const success = ref('');

const form = reactive({
    name: '',
    slug: '',
    category: '',
    price: 0,
    units_available: 1,
    image_url: '',
    description: ''
});

async function loadEntertainments() {
    loading.value = true;
    error.value = '';

    try {
        const response = await adminService.getEntertainments();

        entertainments.value = Array.isArray(response)
            ? response
            : [];

        Object.keys(quantityDrafts).forEach((id) => delete quantityDrafts[id]);
        entertainments.value.forEach((item) => {
            quantityDrafts[item.id] = Number(item.units_available) || 0;
        });
    } catch (err) {
        error.value = err.message || 'Не удалось загрузить развлечения';
    } finally {
        loading.value = false;
    }
}

async function createEntertainment() {
    error.value = '';
    success.value = '';

    saving.value = true;

    try {
        await adminService.createEntertainment({
            name: form.name,
            slug: form.slug,
            category: form.category,
            price: form.price || 0,
            units_available: form.units_available,
            image_url: form.image_url,
            description: form.description
        });

        form.name = '';
        form.slug = '';
        form.category = '';
        form.price = 0;
        form.units_available = 1;
        form.image_url = '';
        form.description = '';

        success.value = 'Развлечение успешно добавлено';

        await loadEntertainments();
    } catch (err) {
        error.value = err.message || 'Не удалось добавить развлечение';
    } finally {
        saving.value = false;
    }
}


async function saveQuantity(item) {
    const rawQuantity = quantityDrafts[item.id];
    const quantity = Number(rawQuantity);

    if (rawQuantity === '' || rawQuantity === null || rawQuantity === undefined || !Number.isInteger(quantity) || quantity < 0 || quantity > 100000) {
        error.value = 'Количество должно быть целым числом от 0 до 100000.';
        success.value = '';
        return;
    }

    error.value = '';
    success.value = '';
    savingQuantityId.value = item.id;

    try {
        await adminService.updateEntertainmentQuantity(item.id, quantity);
        success.value = `Количество развлечения «${item.name}» обновлено.`;
        await loadEntertainments();
    } catch (err) {
        error.value = err.message || 'Не удалось изменить количество.';
    } finally {
        savingQuantityId.value = null;
    }
}

async function deleteEntertainment(item) {
    if (!confirm(`Удалить развлечение «${item.name}»?`)) {
        return;
    }

    error.value = '';
    success.value = '';
    deletingId.value = item.id;

    try {
        await adminService.deleteEntertainment(item.id);

        success.value = 'Развлечение удалено';

        await loadEntertainments();
    } catch (err) {
        error.value = err.message || 'Не удалось удалить развлечение';
    } finally {
        deletingId.value = null;
    }
}

onMounted(loadEntertainments);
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
    min-width: 760px;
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

.quantity-editor {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 190px;
}

.quantity-editor input {
    width: 76px;
    min-width: 0;
    padding: 8px;
    border: 1px solid rgba(255, 255, 255, 0.18);
    border-radius: 7px;
    background: rgba(255, 255, 255, 0.06);
    color: inherit;
}

.quantity-save-btn {
    padding: 8px 10px;
    border: 0;
    border-radius: 7px;
    background: #7c3aed;
    color: #fff;
    cursor: pointer;
    white-space: nowrap;
}

.quantity-save-btn:disabled {
    opacity: .5;
    cursor: wait;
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