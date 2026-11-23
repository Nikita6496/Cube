<template>
    <section class="hero">
        <div class="hero__content">
            <h1 class="hero__title">
                АНТИКАФЕ "КУБ"
            </h1>

            <h2 class="hero__subtitle">
                Твоё пространство для отдыха и встреч
            </h2>

            <p class="hero__description">
                Уютные диваны, настольные игры, PlayStation, кофе без ограничений.
                Плати только за время, проведённое с пользой.
            </p>

            <p class="hero__note">
                ☕  Безлимитный кофе, чай и какао включены в стоимость
            </p>

            <div class="hero__buttons">
                <button
                    class="hero__button hero__button--primary"
                    @click="scrollToSection('contact')"
                >
                    Забронировать визит
                </button>

                <button
                    class="hero__button hero__button--outline"
                    @click="scrollToSection('halls')"
                >
                    Наши залы
                </button>
            </div>
        </div>
    </section>
</template>

<script setup>
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);

    if (section) {
        section.scrollIntoView({
            behavior: 'smooth'
        });
    }
}
</script>