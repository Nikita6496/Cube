<template>
    <section class="advantages" id="advantages">
        <h2 class="advantages__title">Почему выбирают нас?</h2>

        <div class="advantages__grid">
            <div
                v-for="item in advantages"
                :key="item.title"
                class="advantages__item"
                @click="openModal(item)"
            >
                <img
                    :src="item.image"
                    :alt="item.title"
                    class="advantages__image"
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

const advantages = [
    {
        title: 'Уютная атмосфера',
        description: 'Мягкие диваны, приглушенный свет и уютные зоны для общения. Идеально, чтобы провести время с друзьями или поработать в тишине.',
        image: '/images/adv-1.jpg'
    },
    {
        title: 'Игровая зона',
        description: 'Более 100 настольных игр и современные консоли. Отличный способ развлечься и завести новые знакомства.',
        image: '/images/adv-2.jpg'
    },
    {
        title: 'Напитки включены',
        description: 'Безлимитный кофе, чай и какао входят в стоимость посещения. Заварите любимый напиток в любой момент!',
        image: '/images/adv-3.jpg'
    },
    {
        title: 'Комфорт и свобода',
        description: 'Платите только за время, проведенное с пользой. Никаких скрытых платежей и лишних обязательств.',
        image: '/images/adv-4.jpg'
    }
];

function openModal(item) {
    selectedItem.value = item;
}

function closeModal() {
    selectedItem.value = null;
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
});
</script>