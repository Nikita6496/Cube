<template>
    <section class="portfolio" id="portfolio">
        <h2 class="portfolio__title">Как проходит наш день</h2>

        <div class="portfolio__grid">
            <div
                v-for="item in portfolioItems"
                :key="item.title"
                class="portfolio__item"
                @click="openModal(item)"
            >
                <img
                    :src="item.image"
                    :alt="item.title"
                >
            </div>
        </div>

        <!-- Модальное окно -->
        <div
            v-if="selectedItem"
            class="modal modal--open"
            @click.self="closeModal"
        >
            <div class="modal__window">
                <button
                    class="modal__close"
                    @click="closeModal"
                    aria-label="Закрыть"
                >
                    &times;
                </button>

                <div class="modal__content">
                    <h2>{{ selectedItem.title }}</h2>

                    <img
                        :src="selectedItem.image"
                        :alt="selectedItem.title"
                    >

                    <p>{{ selectedItem.description }}</p>
                </div>
            </div>
        </div>
    </section>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const selectedItem = ref(null);

const portfolioItems = [
    {
        title: 'Встречи',
        description: 'Идеальное место для встреч с друзьями, коллегами или близкими. У нас всегда найдется уютный уголок.',
        image: '/images/day-1.jpg'
    },
    {
        title: 'Общение',
        description: 'Живое общение и новые знакомства каждый день. Мы создаем атмосферу, в которой хочется говорить и слушать.',
        image: '/images/day-2.jpg'
    },
    {
        title: 'Настольные игры',
        description: 'Турниры и совместные игры поднимают настроение и позволяют отвлечься от повседневных забот.',
        image: '/images/day-3.jpg'
    },
    {
        title: 'Работа и учёба',
        description: 'Удобные рабочие места с розетками и быстрым Wi-Fi. Продуктивная атмосфера для ваших задач.',
        image: '/images/day-4.jpg'
    }
];

function openModal(item) {
    selectedItem.value = item;
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    selectedItem.value = null;
    document.body.style.overflow = '';
}

function handleEscape(event) {
    if (event.key === 'Escape') {
        closeModal();
    }
}

onMounted(() => {
    document.addEventListener('keydown', handleEscape);
});

onUnmounted(() => {
    document.removeEventListener('keydown', handleEscape);
    document.body.style.overflow = '';
});
</script>