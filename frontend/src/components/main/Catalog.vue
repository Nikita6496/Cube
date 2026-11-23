<template>
    <section class="catalog" id="catalog">
        <h2 class="catalog__title">Наши развлечения</h2>

        <p class="catalog__subtitle">
            ☕  Безлимитный кофе, чай и какао — включены в стоимость визита
        </p>

        <div v-if="loading" class="catalog__grid">
            <p class="catalog__grid-state">Загружаем развлечения...</p>
        </div>

        <div v-else-if="error" class="catalog__grid">
            <p class="catalog__grid-state">{{ error }}</p>
            <button class="catalog__card-button" @click="loadEntertainments">
                Повторить загрузку
            </button>
        </div>

        <div v-else-if="!entertainments.length" class="catalog__grid">
            <p class="catalog__grid-state">Пока нет доступных развлечений.</p>
        </div>

        <div v-else class="catalog__grid">
            <article
                v-for="item in entertainments"
                :key="item.id"
                class="catalog__card"
            >
                <img
                    :src="getImage(item.image_url)"
                    :alt="item.name"
                    class="catalog__card-image"
                    @click="openGallery(item)"
                >

                <div class="catalog__card-content">
                    <h3 class="catalog__card-title">
                        {{ item.name }}
                    </h3>

                    <div class="catalog__card-price">
                        {{ formatPrice(item.price) }}
                    </div>

                    <p class="catalog__card-text">
                        <span class="catalog__card-description">
                            {{ item.description || 'Описание пока не добавлено.' }}
                        </span>
                    </p>

                    <button
                        class="catalog__card-button"
                        @click="openGallery(item)"
                    >
                        Подробнее
                    </button>
                </div>
            </article>
        </div>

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
                    <h2>{{ selectedItem.name }}</h2>

                    <img
                        :src="getImage(selectedItem.image_url)"
                        :alt="selectedItem.name"
                        class="gallery-main"
                    >

                    <p>
                        {{ selectedItem.description || 'Описание пока не добавлено.' }}
                    </p>

                    <p>
                        <strong>Стоимость:</strong>
                        {{ formatPrice(selectedItem.price) }}
                    </p>
                </div>
            </div>
        </div>
    </section>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { entertainmentService } from '../../services/entertainmentService';

const entertainments = ref([]);
const selectedItem = ref(null);

const loading = ref(true);
const error = ref('');

async function loadEntertainments() {
    loading.value = true;
    error.value = '';

    try {
        const response = await entertainmentService.getAll();

        entertainments.value = Array.isArray(response)
            ? response
            : [];
    } catch (err) {
        error.value = err.message || 'Не удалось загрузить развлечения.';
    } finally {
        loading.value = false;
    }
}

function getImage(imageUrl) {
    if (!imageUrl) {
        return '/images/hero-bg.jpg';
    }

    if (
        imageUrl.startsWith('http://') ||
        imageUrl.startsWith('https://') ||
        imageUrl.startsWith('/')
    ) {
        return imageUrl;
    }

    return `/${imageUrl.replace(/^\/+/, '')}`;
}

function formatPrice(price) {
    const value = Number(price) || 0;
    return value > 0
        ? `${value} ₽`
        : 'Включено';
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
    if (event.key === 'Escape') {
        closeGallery();
    }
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