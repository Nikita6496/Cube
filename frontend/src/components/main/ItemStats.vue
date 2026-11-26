<template>
    <div class="item-stats" aria-label="Статистика развлечений">
        <div class="item-stats__item">
            <span class="item-stats__value">{{ totalItems }}</span>
            <span class="item-stats__label">Всего развлечений</span>
        </div>
        <div class="item-stats__item">
            <span class="item-stats__value">{{ activeItems }}</span>
            <span class="item-stats__label">Активных</span>
        </div>
        <div class="item-stats__item">
            <span class="item-stats__value">{{ categoriesCount }}</span>
            <span class="item-stats__label">Категорий</span>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
    items: { type: Array, required: true }
});

const totalItems = computed(() => props.items.length);
const activeItems = computed(() =>
    props.items.filter((item) => item.isActive).length
);
const categoriesCount = computed(() =>
    new Set(props.items.map((item) => item.category).filter(Boolean)).size
);
</script>
