<template>
    <section class="faq" id="faq">
        <h2 class="faq__title">
            Часто задаваемые вопросы
        </h2>

        <div
            v-for="(item, index) in questions"
            :key="index"
            class="faq__item"
            :class="{
                'faq__item--active': activeQuestion === index
            }"
        >
            <button
                class="faq__question"
                @click="toggleQuestion(index)"
            >
                {{ item.question }}
            </button>

            <div class="faq__answer">
                <p>{{ item.answer }}</p>
            </div>
        </div>
    </section>
</template>

<script setup>
import { ref } from 'vue';

const activeQuestion = ref(null);

const questions = [
    {
        question: 'Как происходит оплата?',
        answer: 'Вы платите только за время, проведенное в антикафе. Первые 30 минут бесплатно.'
    },
    {
        question: 'Нужно ли бронировать место заранее?',
        answer: 'В будние дни можно приходить без брони. На выходные и праздники рекомендуем бронировать зал заранее.'
    },
    {
        question: 'Есть ли у вас напитки?',
        answer: 'Да, безлимитный кофе, чай и какао включены в стоимость визита. Также вы можете приносить свою еду и напитки.'
    }
];

function toggleQuestion(index) {
    if (activeQuestion.value === index) {
        activeQuestion.value = null;
    } else {
        activeQuestion.value = index;
    }
}
</script>