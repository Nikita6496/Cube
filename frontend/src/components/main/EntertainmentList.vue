
<template>
    <div class="catalog__results">
        <p class="catalog__results-count">
            Показано: <strong>{{ processedItems.length }}</strong>
        </p>

        <div class="catalog__grid">
            <EntertainmentCard
                v-for="item in processedItems"
                :key="item.id"
                :item="item"
                :is-favorite="isFavorite(item.id)"
                @select="$emit('select', $event)"
                @toggle-favorite="$emit('toggle-favorite', $event)"
            />

            <p
                v-if="processedItems.length === 0"
                class="catalog__grid-state"
            >
                {{ emptyMessage }}
            </p>
        </div>
    </div>
</template>

<script setup>
import { computed, watch } from 'vue';
import EntertainmentCard from './EntertainmentCard.vue';

const props = defineProps({
    items: {
        type: Array,
        required: true
    },
    sortBy: {
        type: String,
        default: 'name'
    },
    sortOrder: {
        type: String,
        default: 'asc'
    },
    search: {
        type: String,
        default: ''
    },
    favoriteIds: {
        type: Array,
        default: () => []
    }
});

const emit = defineEmits([
    'select',
    'toggle-favorite',
    'visible-count-change'
]);

// Сравниваем ID в строковом формате,
// так как API может возвращать число, а localStorage хранит строку.
function isFavorite(itemId) {
    return props.favoriteIds.some(
        (id) => String(id) === String(itemId)
    );
}

const processedItems = computed(() => {
    const result = [...props.items];

    // Сортировка по избранному остаётся клиентской,
    // так как информация об избранном хранится в браузере.
    if (props.sortBy === 'favorite') {
        result.sort((a, b) => {
            const aIsFavorite = isFavorite(a.id);
            const bIsFavorite = isFavorite(b.id);

            if (aIsFavorite !== bIsFavorite) {
                const favoriteDifference =
                    Number(bIsFavorite) - Number(aIsFavorite);

                return props.sortOrder === 'desc'
                    ? -favoriteDifference
                    : favoriteDifference;
            }

            const titleDifference = String(a.title || '')
                .localeCompare(String(b.title || ''), 'ru');

            return props.sortOrder === 'desc'
                ? -titleDifference
                : titleDifference;
        });
    }

    // Остальные виды сортировки уже обработаны сервером.
    return result;
});

const emptyMessage = computed(() => {
    return props.search.trim()
        ? 'По вашему запросу ничего не найдено. Попробуйте изменить поисковую фразу или фильтры.'
        : 'По выбранным условиям ничего не найдено.';
});

// Передаём в Catalog.vue количество отображаемых карточек.
watch(
    () => processedItems.value.length,
    (count) => {
        emit('visible-count-change', count);
    },
    { immediate: true }
);
</script>
