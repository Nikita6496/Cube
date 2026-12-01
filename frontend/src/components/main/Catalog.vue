<template>
    <section class="catalog" id="catalog">
        <h2 class="catalog__title">Наши развлечения</h2>
        <p class="catalog__subtitle">
            ☕ Безлимитный кофе, чай и какао — включены в стоимость визита
        </p>

        <div v-if="loading" class="catalog__grid">
            <p class="catalog__grid-state">Загружаем развлечения...</p>
        </div>

        <div v-else-if="error" class="catalog__grid">
            <p class="catalog__grid-state">{{ error }}</p>
            <button class="catalog__card-button catalog__retry" @click="loadEntertainments">
                Повторить загрузку
            </button>
        </div>

        <template v-else>
            <ItemStats
                :total-items="entertainments.length"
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
                        <option v-for="category in categories" :key="category" :value="category">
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
                        <option value="price">Сначала дешевле</option>
                        <option value="quantity">По количеству</option>
                        <option value="favorite">Сначала избранное</option>
                    </select>
                </label>
            </div>

            <EntertainmentList
                :items="entertainments"
                :category="selectedCategory"
                :status="selectedStatus"
                :sort-by="sortBy"
                :search="searchQuery"
                :favorite-ids="favoriteIds"
                @select="openGallery"
                @toggle-favorite="toggleFavorite"
                @visible-count-change="updateVisibleItemsCount"
            />
        </template>

        <div v-if="selectedItem" class="modal modal--open" @click.self="closeGallery">
            <div class="modal__window">
                <button class="modal__close" @click="closeGallery" aria-label="Закрыть">
                    &times;
                </button>
                <div class="modal__content">
                    <h2>{{ selectedItem.title }}</h2>
                    <img :src="selectedItem.image" :alt="selectedItem.title" class="gallery-main">
                    <p>{{ selectedItem.description || 'Описание пока не добавлено.' }}</p>
                    <p><strong>Стоимость:</strong> {{ formatPrice(selectedItem.price) }}</p>
                    <p v-if="selectedItem.quantityAvailable !== null">
                        <strong>Доступно:</strong> {{ selectedItem.quantityAvailable }} шт.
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
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { entertainmentService } from '../../services/entertainmentService';
import { normalizeEntertainment } from '../../data/data';
import { favoriteService } from '../../services/favoriteService';
import EntertainmentList from './EntertainmentList.vue';
import ItemStats from './ItemStats.vue';

const entertainments = ref([]);
const selectedItem = ref(null);
const loading = ref(true);
const error = ref('');
const selectedCategory = ref('Все');
const selectedStatus = ref('all');
const sortBy = ref('name');
const searchQuery = ref('');
// Избранное загружается из localStorage при создании каталога.
const favoriteIds = ref(favoriteService.getFavorites());
const visibleItemsCount = ref(0);

const categories = computed(() =>
    [...new Set(entertainments.value.map((item) => item.category).filter(Boolean))]
        .sort((a, b) => a.localeCompare(b, 'ru'))
);

async function loadEntertainments() {
    loading.value = true;
    error.value = '';

    try {
        const response = await entertainmentService.getAll();
        entertainments.value = (Array.isArray(response) ? response : [])
            .map(normalizeEntertainment);
    } catch (err) {
        error.value = err.message || 'Не удалось загрузить развлечения.';
    } finally {
        loading.value = false;
    }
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

    // Состояние Vue обновляется сразу, а сервис сохраняет его между посещениями.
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
