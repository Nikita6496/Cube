<template>
    <article class="catalog__card" :class="{ 'catalog__card--inactive': !item.isActive }">
        <img
            :src="item.image"
            :alt="item.title"
            class="catalog__card-image"
            @click="$emit('select', item)"
        >

        <div class="catalog__card-content">
            <div class="catalog__card-meta">
                <span class="catalog__card-category">{{ item.category || 'Без категории' }}</span>
                <span
                    class="catalog__card-status"
                    :class="item.isActive ? 'catalog__card-status--active' : 'catalog__card-status--inactive'"
                >
                    {{ item.isActive ? 'Активно' : 'Неактивно' }}
                </span>
            </div>

            <h3 class="catalog__card-title">{{ item.title }}</h3>
            <div class="catalog__card-price">{{ formatPrice(item.price) }}</div>

            <p
                class="catalog__card-text"
                :class="{ 'catalog__card-text--expanded': isExpanded }"
            >
                {{ item.description || 'Описание пока не добавлено.' }}
            </p>

            <p v-if="item.quantityAvailable !== null" class="catalog__card-quantity">
                Доступно: {{ item.quantityAvailable }} шт.
            </p>

            <div class="catalog__card-actions">
                <FavoriteButton
                    :is-favorite="isFavorite"
                    @toggle="$emit('toggle-favorite', item.id)"
                />

                <button
                    type="button"
                    class="catalog__card-button catalog__card-button--details"
                    :aria-expanded="isExpanded"
                    @click="isExpanded = !isExpanded"
                >
                    {{ isExpanded ? 'Скрыть' : 'Подробнее' }}
                </button>
            </div>
        </div>
    </article>
</template>

<script setup>
import { ref } from 'vue';
import FavoriteButton from './FavoriteButton.vue';

defineProps({
    item: {
        type: Object,
        required: true
    },
    isFavorite: {
        type: Boolean,
        default: false
    }
});

defineEmits(['select', 'toggle-favorite']);

const isExpanded = ref(false);

function formatPrice(price) {
    const value = Number(price) || 0;
    return value > 0 ? `${value} ₽` : 'Включено';
}
</script>
