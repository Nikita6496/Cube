<template>
    <section class="feature" id="halls">
        <div class="feature__content">
            <h2 class="feature__title">
                Аренда залов для ваших мероприятий
            </h2>

            <p class="feature__text">
                Дни рождения, вечеринки, квизы и встречи.
                У нас есть вместительные залы и аппаратура для презентаций.
            </p>

            <button
                class="feature__button"
                @click="scrollToBooking"
            >
                Выбрать зал
            </button>
        </div>

        <div v-if="loading" class="feature__grid">
            <p>Загружаем залы...</p>
        </div>

        <div v-else-if="error" class="feature__grid">
            <p>{{ error }}</p>
            <button class="feature__button" @click="loadHalls">
                Повторить загрузку
            </button>
        </div>

        <div v-else-if="!halls.length" class="feature__grid">
            <p>Пока нет доступных залов.</p>
        </div>

        <div v-else class="feature__grid">
            <div
                v-for="hall in halls"
                :key="hall.id"
                class="feature__item"
                @click="openHall(hall)"
            >
                <img
                    :src="getImage(hall.image_url)"
                    :alt="hall.name"
                >
            </div>
        </div>

        <div
            v-if="selectedHall"
            class="modal modal--open"
            @click.self="closeHall"
        >
            <div class="modal__window">
                <button
                    class="modal__close"
                    @click="closeHall"
                    aria-label="Закрыть"
                >
                    &times;
                </button>

                <div class="modal__content">
                    <h2>{{ selectedHall.name }}</h2>

                    <img
                        :src="getImage(selectedHall.image_url)"
                        class="gallery-main"
                        :alt="selectedHall.name"
                    >

                    <p>
                        {{ selectedHall.description || 'Описание пока не добавлено.' }}
                    </p>

                    <p>
                        <strong>Вместимость:</strong>
                        до {{ selectedHall.capacity }} чел.
                    </p>

                    <p>
                        <strong>Цена:</strong>
                        {{ formatPrice(selectedHall.price_per_hour) }} ₽/час
                    </p>

                    <button
                        class="catalog__card-button modal__cta"
                        @click="bookHall"
                    >
                        Забронировать этот зал
                    </button>
                </div>
            </div>
        </div>
    </section>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { hallService } from '../../services/hallService';

const halls = ref([]);
const selectedHall = ref(null);

const loading = ref(true);
const error = ref('');

async function loadHalls() {
    loading.value = true;
    error.value = '';

    try {
        const response = await hallService.getAll();

        halls.value = Array.isArray(response)
            ? response
            : [];
    } catch (err) {
        error.value = err.message || 'Не удалось загрузить залы.';
    } finally {
        loading.value = false;
    }
}

function getImage(imageUrl) {
    if (!imageUrl) {
        return '/images/hall-1.jpg';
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
    return Number(price || 0).toLocaleString('ru-RU');
}

function openHall(hall) {
    selectedHall.value = hall;
    document.body.style.overflow = 'hidden';
}

function closeHall() {
    selectedHall.value = null;
    document.body.style.overflow = '';
}

function scrollToBooking() {
    const section = document.getElementById('contact');

    if (section) {
        section.scrollIntoView({
            behavior: 'smooth'
        });
    }
}

function bookHall() {
    closeHall();
    scrollToBooking();
}

function handleEscape(event) {
    if (event.key === 'Escape') {
        closeHall();
    }
}

onMounted(() => {
    loadHalls();
    document.addEventListener('keydown', handleEscape);
});

onUnmounted(() => {
    document.removeEventListener('keydown', handleEscape);
    document.body.style.overflow = '';
});
</script>