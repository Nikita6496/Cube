<template>
    <div class="catalog__results">
        <p class="catalog__results-count">
            Показано: <strong>{{ processedItems.length }}</strong> из {{ items.length }}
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

            <p v-if="processedItems.length === 0" class="catalog__grid-state">
                {{ emptyMessage }}
            </p>
        </div>
    </div>
</template>

<script setup>
import { computed, watch } from 'vue';
import EntertainmentCard from './EntertainmentCard.vue';

const props = defineProps({
    items: { type: Array, required: true },
    category: { type: String, default: 'Все' },
    status: { type: String, default: 'all' },
    sortBy: { type: String, default: 'name' },
    search: { type: String, default: '' },
    favoriteIds: { type: Array, default: () => [] }
});

const emit = defineEmits(['select', 'toggle-favorite', 'visible-count-change']);

// API может вернуть ID числом, а localStorage хранит его строкой.
// Сравниваем в одном формате, чтобы сердечки не сбрасывались из-за типа ID.
function isFavorite(itemId) {
    return props.favoriteIds.some((id) => String(id) === String(itemId));
}

const processedItems = computed(() => {
    const normalizedSearch = props.search.trim().toLocaleLowerCase('ru');

    const filtered = props.items.filter((item) => {
        const matchesCategory =
            props.category === 'Все' || item.category === props.category;

        const matchesStatus =
            props.status === 'all' ||
            (props.status === 'active' && item.isActive) ||
            (props.status === 'inactive' && !item.isActive);

        const matchesSearch = String(item.title || '')
            .toLocaleLowerCase('ru')
            .includes(normalizedSearch);

        return matchesCategory && matchesStatus && matchesSearch;
    });

    return filtered.sort((a, b) => {
        if (props.sortBy === 'favorite') {
            const aIsFavorite = isFavorite(a.id);
            const bIsFavorite = isFavorite(b.id);

            if (aIsFavorite !== bIsFavorite) {
                return Number(bIsFavorite) - Number(aIsFavorite);
            }

            return String(a.title).localeCompare(String(b.title), 'ru');
        }

        if (props.sortBy === 'price') {
            return Number(a.price) - Number(b.price);
        }
        if (props.sortBy === 'quantity') {
            return Number(b.quantityAvailable ?? 0) - Number(a.quantityAvailable ?? 0);
        }
        return String(a.title).localeCompare(String(b.title), 'ru');
    });
});

const emptyMessage = computed(() => {
    return props.search.trim()
        ? 'По вашему запросу ничего не найдено. Попробуйте изменить поисковую фразу или фильтры.'
        : 'По выбранным условиям ничего не найдено.';
});

watch(
    () => processedItems.value.length,
    (count) => emit('visible-count-change', count),
    { immediate: true }
);
</script>
