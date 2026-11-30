<template>
    <div class="item-stats" aria-label="Статистика развлечений">
        <div class="item-stats__item">
            <span class="item-stats__value">{{ totalItems }}</span>
            <span class="item-stats__label">Всего развлечений</span>
        </div>
        <div class="item-stats__item">
            <span class="item-stats__value">{{ visibleItems }}</span>
            <span class="item-stats__label">Найдено по фильтрам</span>
        </div>
        <div class="item-stats__item">
            <span class="item-stats__value">{{ categoriesCount }}</span>
            <span class="item-stats__label">Категорий</span>
        </div>
        <div class="item-stats__item">
            <span class="item-stats__value">{{ favoriteItems }}</span>
            <span class="item-stats__label">В избранном</span>
        </div>
    </div>
</template>

<script setup>
defineProps({
    totalItems: { type: Number, default: 0 },
    visibleItems: { type: Number, default: 0 },
    categoriesCount: { type: Number, default: 0 },
    favoriteItems: { type: Number, default: 0 }
});
</script>
