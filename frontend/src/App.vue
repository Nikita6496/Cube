<template>
    <template v-if="!route.meta.admin">
        <Header />

        <RouterView />

        <Footer />

        <BackToTop />
    </template>

    <RouterView v-else />
</template>

<script setup>
import { useRoute } from 'vue-router';

import Header from './components/common/Header.vue';
import Footer from './components/common/Footer.vue';
import BackToTop from './components/common/BackToTop.vue';

const route = useRoute();
</script>