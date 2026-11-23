<template>
    <button
        class="to-top"
        :class="{ 'to-top--visible': isVisible }"
        @click="scrollToTop"
        aria-label="Вернуться наверх"
    >
        ↑
    </button>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const isVisible = ref(false);

function handleScroll() {
    isVisible.value = window.scrollY > 300;
}

function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

onMounted(() => {
    window.addEventListener('scroll', handleScroll);
    handleScroll();
});

onUnmounted(() => {
    window.removeEventListener('scroll', handleScroll);
});
</script>
11:52
