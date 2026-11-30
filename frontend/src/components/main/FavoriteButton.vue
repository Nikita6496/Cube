<template>
    <button
        type="button"
        class="favorite-button"
        :class="{ 'favorite-button--active': isFavorite }"
        :aria-pressed="isFavorite"
        @click="$emit('toggle')"
    >
        {{ isFavorite ? 'В избранном' : 'В избранное' }}
    </button>
</template>

<script setup>
defineProps({
    isFavorite: {
        type: Boolean,
        default: false
    }
});

defineEmits(['toggle']);
</script>
