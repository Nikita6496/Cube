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
                {{ displayedDescription }}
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
                    v-if="hasMoreDescription"
                    type="button"
                    class="catalog__card-button catalog__card-button--details"
                    :aria-expanded="isExpanded"
                    @click="toggleDescription"
                >
                    {{ isExpanded ? 'Свернуть' : 'Подробнее' }}
                </button>
            </div>
        </div>
    </article>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import FavoriteButton from './FavoriteButton.vue';

const props = defineProps({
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

// В свернутом виде показываем короткий фрагмент описания.
// Так кнопка «Подробнее» заметно раскрывает текст даже тогда,
// когда исходное описание помещается в три строки карточки.
const PREVIEW_LENGTH = 52;
const isExpanded = ref(false);

const fullDescription = computed(() =>
    String(props.item.description || 'Описание пока не добавлено.').trim()
);

const hasMoreDescription = computed(() =>
    fullDescription.value.length > PREVIEW_LENGTH
);

const displayedDescription = computed(() => {
    if (isExpanded.value || !hasMoreDescription.value) {
        return fullDescription.value;
    }

    const preview = fullDescription.value.slice(0, PREVIEW_LENGTH);
    const lastSpace = preview.lastIndexOf(' ');
    const cleanPreview = lastSpace > PREVIEW_LENGTH * 0.6
        ? preview.slice(0, lastSpace)
        : preview;

    return `${cleanPreview.trimEnd()}…`;
});

function toggleDescription() {
    isExpanded.value = !isExpanded.value;
}

function formatPrice(price) {
    const value = Number(price) || 0;
    return value > 0 ? `${value} ₽` : 'Включено';
}

// При переключении карточки на другой элемент не оставляем описание раскрытым.
watch(
    () => props.item.id,
    () => {
        isExpanded.value = false;
    }
);
</script>
