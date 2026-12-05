
<template>
    <section class="catalog" id="catalog">
        <h2 class="catalog__title">Наши развлечения</h2>
        <p class="catalog__subtitle">
            ☕ Безлимитный кофе, чай и какао — включены в стоимость визита
        </p>

        <div v-if="loading && !hasLoaded" class="catalog__grid">
            <p class="catalog__grid-state">Загружаем развлечения...</p>
        </div>

        <div v-else-if="error && !hasLoaded" class="catalog__grid">
            <p class="catalog__grid-state">{{ error }}</p>
            <button
                type="button"
                class="catalog__card-button catalog__retry"
                @click="loadEntertainments"
            >
                Повторить загрузку
            </button>
        </div>

        <template v-else>
            <ItemStats
                :total-items="totalItemsCount"
                :visible-items="visibleItemsCount"
                :categories-count="categories.length"
                :favorite-items="favoriteIds.length"
            />

            <div class="catalog-filters" aria-label="Фильтры каталога развлечений">
                <label class="catalog-filters__field catalog-filters__field--search">
                    <span>Поиск по названию</span>
                    <input
                        v-model="searchQuery"
                        type="search"
                        placeholder="Например, настольные игры"
                        aria-label="Поиск развлечений по названию"
                    >
                </label>

                <label
                    class="catalog-filters__field"
                    :class="{ 'catalog-filters__field--selected': selectedCategory !== 'Все' }"
                >
                    <span>Категория</span>
                    <select v-model="selectedCategory">
                        <option value="Все">Все категории</option>
                        <option
                            v-for="category in categories"
                            :key="category"
                            :value="category"
                        >
                            {{ category }}
                        </option>
                    </select>
                </label>

                <label class="catalog-filters__field">
                    <span>Статус</span>
                    <select v-model="selectedStatus">
                        <option value="all">Все статусы</option>
                        <option value="active">Только активные</option>
                        <option value="inactive">Только неактивные</option>
                    </select>
                </label>

                <label class="catalog-filters__field">
                    <span>Сортировка</span>
                    <select v-model="sortBy">
                        <option value="name">По названию</option>
                        <option value="price">По цене</option>
                        <option value="quantity">По количеству</option>
                        <option value="favorite">Сначала избранное</option>
                    </select>
                </label>

                <div class="catalog-filters__field">
                    <span>Направление сортировки</span>
                    <button
                        type="button"
                        class="catalog__card-button"
                        @click="toggleSortOrder"
                        :aria-label="sortOrder === 'asc'
                            ? 'Изменить сортировку на убывание'
                            : 'Изменить сортировку на возрастание'"
                    >
                        {{ sortOrder === 'asc'
                            ? 'По возрастанию ↑'
                            : 'По убыванию ↓' }}
                    </button>
                </div>

                <div class="catalog-filters__field">
                    <span>Управление фильтрами</span>
                    <button
                        type="button"
                        class="catalog__card-button"
                        :disabled="!hasActiveFilters"
                        @click="resetFilters"
                    >
                        Сбросить параметры
                    </button>
                </div>
            </div>

            <p v-if="loading" class="catalog__grid-state">
                Обновляем список развлечений...
            </p>

            <p v-if="error" class="catalog__grid-state">
                {{ error }}
            </p>

            <EntertainmentList
                :items="entertainments"
                :sort-by="sortBy"
                :sort-order="sortOrder"
                :search="searchQuery"
                :favorite-ids="favoriteIds"
                @select="openGallery"
                @toggle-favorite="toggleFavorite"
                @visible-count-change="updateVisibleItemsCount"
            />
        </template>

        <div
            v-if="selectedItem"
            class="modal modal--open"
            @click.self="closeGallery"
        >
            <div class="modal__window">
                <button
                    class="modal__close"
                    @click="closeGallery"
                    aria-label="Закрыть"
                >
                    &times;
                </button>

                <div class="modal__content">
                    <h2>{{ selectedItem.title }}</h2>

                    <img
                        :src="selectedItem.image"
                        :alt="selectedItem.title"
                        class="gallery-main"
                    >

                    <p>
                        {{ selectedItem.description || 'Описание пока не добавлено.' }}
                    </p>

                    <p>
                        <strong>Стоимость:</strong>
                        {{ formatPrice(selectedItem.price) }}
                    </p>

                    <p v-if="selectedItem.quantityAvailable !== null">
                        <strong>Доступно:</strong>
                        {{ selectedItem.quantityAvailable }} шт.
                    </p>

                    <p>
                        <strong>Статус:</strong>
                        {{ selectedItem.isActive ? 'Активно' : 'Неактивно' }}
                    </p>
                </div>
            </div>
        </div>
    </section>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted, computed } from 'vue';

import { entertainmentService } from '../../services/entertainmentService';
import { normalizeEntertainment } from '../../data/data';
import { favoriteService } from '../../services/favoriteService';

import EntertainmentList from './EntertainmentList.vue';
import ItemStats from './ItemStats.vue';

const entertainments = ref([]);
const selectedItem = ref(null);

const loading = ref(true);
const error = ref('');
const hasLoaded = ref(false);

const selectedCategory = ref('Все');
const selectedStatus = ref('all');
const sortBy = ref('name');
const sortOrder = ref('asc');
const searchQuery = ref('');

const favoriteIds = ref(favoriteService.getFavorites());

const visibleItemsCount = ref(0);
const totalItemsCount = ref(0);
const categories = ref([]);

let latestRequestId = 0;

// Проверяем, используются ли дополнительные параметры.
const hasActiveFilters = computed(() => {
    return (
        searchQuery.value.trim() !== '' ||
        selectedCategory.value !== 'Все' ||
        selectedStatus.value !== 'all' ||
        sortBy.value !== 'name' ||
        sortOrder.value !== 'asc'
    );
});

// Загрузка развлечений с параметрами для сервера.
async function loadEntertainments() {
    const requestId = ++latestRequestId;

    loading.value = true;
    error.value = '';

    // Сортировку по избранному выполняем на клиенте,
    // потому что данные об избранном хранятся в localStorage.
    const requestParams = {
        search: searchQuery.value.trim(),
        category: selectedCategory.value === 'Все'
            ? ''
            : selectedCategory.value,
        status: selectedStatus.value,
        sortBy: sortBy.value === 'favorite'
            ? 'name'
            : sortBy.value,
        sortOrder: sortOrder.value
    };

    try {
        const response = await entertainmentService.getAll(requestParams);

        // Не позволяем старому запросу перезаписать более свежий результат.
        if (requestId !== latestRequestId) return;

        const normalizedItems = (Array.isArray(response) ? response : [])
            .map(normalizeEntertainment);

        entertainments.value = normalizedItems;

        // Сохраняем полный список категорий при первой загрузке.
        if (!hasLoaded.value) {
            categories.value = [
                ...new Set(
                    normalizedItems
                        .map((item) => item.category)
                        .filter(Boolean)
                )
            ].sort((a, b) => a.localeCompare(b, 'ru'));

            totalItemsCount.value = normalizedItems.length;
        }

        hasLoaded.value = true;
    } catch (err) {
        if (requestId !== latestRequestId) return;

        error.value = err.message || 'Не удалось загрузить развлечения.';
    } finally {
        if (requestId === latestRequestId) {
            loading.value = false;
        }
    }
}

// Изменение поиска, фильтров или сортировки вызывает новый запрос.
// Для поиска используется небольшая задержка, чтобы не отправлять
// запрос на сервер при каждом быстром нажатии клавиши.
watch(
    [searchQuery, selectedCategory, selectedStatus, sortBy, sortOrder],
    (_, __, onCleanup) => {
        const timer = setTimeout(() => {
            loadEntertainments();
        }, 300);

        onCleanup(() => clearTimeout(timer));
    }
);

function toggleSortOrder() {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc';
}

function resetFilters() {
    searchQuery.value = '';
    selectedCategory.value = 'Все';
    selectedStatus.value = 'all';
    sortBy.value = 'name';
    sortOrder.value = 'asc';
}

function updateVisibleItemsCount(count) {
    visibleItemsCount.value = count;
}

function toggleFavorite(itemId) {
    const normalizedId = String(itemId ?? '').trim();

    if (!normalizedId) return;

    const isAlreadyFavorite = favoriteIds.value.includes(normalizedId);

    favoriteIds.value = isAlreadyFavorite
        ? favoriteIds.value.filter((id) => id !== normalizedId)
        : [...favoriteIds.value, normalizedId];

    favoriteService.saveFavorites(favoriteIds.value);
}

function formatPrice(price) {
    const value = Number(price) || 0;
    return value > 0 ? `${value} ₽` : 'Включено';
}

function openGallery(item) {
    selectedItem.value = item;
    document.body.style.overflow = 'hidden';
}

function closeGallery() {
    selectedItem.value = null;
    document.body.style.overflow = '';
}

function handleEscape(event) {
    if (event.key === 'Escape') closeGallery();
}

onMounted(() => {
    loadEntertainments();
    document.addEventListener('keydown', handleEscape);
});

onUnmounted(() => {
    document.removeEventListener('keydown', handleEscape);
    document.body.style.overflow = '';
});
</script>
