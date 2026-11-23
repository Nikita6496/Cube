<template>
    <header class="header">
        <div class="header__logo">
            <img
                src="/images/logo.jpg"
                alt="Логотип антикафе Куб"
                class="header__logo-img"
            >
            АНТИКАФЕ "КУБ"
        </div>

        <nav
            class="header__nav"
            :class="{ 'header__nav--open': isMenuOpen }"
        >
            <a href="#halls" class="header__nav-link" @click="closeMenu">
                Залы
            </a>

            <a href="#catalog" class="header__nav-link" @click="closeMenu">
                Развлечения
            </a>

            <a href="#faq" class="header__nav-link" @click="closeMenu">
                FAQ
            </a>

            <a href="#contact" class="header__nav-link" @click="closeMenu">
                Бронь
            </a>
        </nav>

        <div class="header__controls">
            <button
                class="theme-toggle theme-toggle--header"
                @click="toggleTheme"
                aria-label="Переключить тему"
            >
                {{ isLightTheme ? '☀️ ' : '🌙 ' }}
            </button>

            <button
                class="burger"
                :class="{ 'burger--active': isMenuOpen }"
                @click="toggleMenu"
                aria-label="Открыть меню"
            >
                <span class="burger__line"></span>
                <span class="burger__line"></span>
                <span class="burger__line"></span>
            </button>
        </div>
    </header>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const isMenuOpen = ref(false);
const isLightTheme = ref(false);

function toggleMenu() {
    isMenuOpen.value = !isMenuOpen.value;
}

function closeMenu() {
    isMenuOpen.value = false;
}

function toggleTheme() {
    isLightTheme.value = !isLightTheme.value;

    document.body.classList.toggle(
        'light-theme',
        isLightTheme.value
    );
}

onMounted(() => {
    isLightTheme.value = document.body.classList.contains('light-theme');
});
</script>