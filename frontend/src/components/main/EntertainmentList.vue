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
                @select="$emit('select', $event)"
            />

            <p v-if="processedItems.length === 0" class="catalog__grid-state">
                По выбранным условиям ничего не найдено.
            </p>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue';
import EntertainmentCard from './EntertainmentCard.vue';

const props = defineProps({
    items: { type: Array, required: true },
    category: { type: String, default: 'Все' },
    status: { type: String, default: 'all' },
    sortBy: { type: String, default: 'name' }
});

defineEmits(['select']);

const processedItems = computed(() => {
    const filtered = props.items.filter((item) => {
        const matchesCategory =
            props.category === 'Все' || item.category === props.category;

        const matchesStatus =
            props.status === 'all' ||
            (props.status === 'active' && item.isActive) ||
            (props.status === 'inactive' && !item.isActive);

        return matchesCategory && matchesStatus;
    });

    return filtered.sort((a, b) => {
        if (props.sortBy === 'price') {
            return Number(a.price) - Number(b.price);
        }
        if (props.sortBy === 'quantity') {
            return Number(b.quantityAvailable ?? 0) - Number(a.quantityAvailable ?? 0);
        }
        return String(a.title).localeCompare(String(b.title), 'ru');
    });
});
</script>
