<template>
    <section class="contact" id="contact">
        <h2 class="contact__title">
            Ответьте на несколько вопросов и забронируйте место
        </h2>

        <p class="contact__text">
            Оставьте заявку, и мы перезвоним вам в течение 10 минут!
        </p>

        <button
            class="contact__button"
            @click="openForm"
        >
            Зарегистрироваться
        </button>

        <div
            v-if="isModalOpen"
            class="modal modal--open"
            @click.self="closeForm"
        >
            <div class="modal__window">
                <button
                    class="modal__close"
                    @click="closeForm"
                    aria-label="Закрыть"
                >
                    &times;
                </button>

                <h2>Забронировать визит</h2>

                <form
                    id="booking-form"
                    novalidate
                    @submit.prevent="handleSubmit"
                >
                    <fieldset class="form-fieldset">
                        <legend class="form-legend">
                            Какой у вас повод?
                        </legend>

                        <div class="form-group">
                            <label class="form-label">
                                <input
                                    type="radio"
                                    name="event_type"
                                    value="Отдых с друзьями"
                                    v-model="form.event_type"
                                >
                                Отдых с друзьями
                            </label>

                            <label class="form-label">
                                <input
                                    type="radio"
                                    name="event_type"
                                    value="День рождения"
                                    v-model="form.event_type"
                                >
                                День рождения
                            </label>

                            <label class="form-label">
                                <input
                                    type="radio"
                                    name="event_type"
                                    value="Работа/Учёба"
                                    v-model="form.event_type"
                                >
                                Работа/Учёба
                            </label>
                        </div>
                    </fieldset>

                    <fieldset class="form-fieldset">
                        <legend class="form-legend">
                            Что вам интересно?
                        </legend>

                        <div class="form-group">
                            <label class="form-label">
                                <input
                                    type="checkbox"
                                    value="Игры"
                                    v-model="form.interests"
                                >
                                Игры
                            </label>

                            <label class="form-label">
                                <input
                                    type="checkbox"
                                    value="Кино"
                                    v-model="form.interests"
                                >
                                Кино
                            </label>

                            <label class="form-label">
                                <input
                                    type="checkbox"
                                    value="VR"
                                    v-model="form.interests"
                                >
                                VR
                            </label>
                        </div>
                    </fieldset>

                    <fieldset class="form-fieldset">
                        <legend class="form-legend">
                            Дата и время
                        </legend>

                        <div class="form-group">
                            <input
                                type="date"
                                name="booking_date"
                                class="form-input"
                                :min="today"
                                v-model="form.booking_date"
                                required
                            >
                        </div>

                        <div class="form-group">
                            <input
                                type="time"
                                name="start_time"
                                class="form-input"
                                v-model="form.start_time"
                                required
                            >

                            <input
                                type="time"
                                name="end_time"
                                class="form-input"
                                v-model="form.end_time"
                                required
                            >
                        </div>
                    </fieldset>

                    <fieldset class="form-fieldset">
                        <legend class="form-legend">
                            Сколько вас будет?
                        </legend>

                        <input
                            type="number"
                            name="guests_count"
                            class="form-input"
                            min="1"
                            v-model.number="form.guests_count"
                            required
                        >
                    </fieldset>

                    <fieldset class="form-fieldset">
                        <legend class="form-legend">
                            Нужен ли зал?
                        </legend>

                        <select
                            name="hall_id"
                            class="form-input"
                            v-model="form.hall_id"
                        >
                            <option value="">
                                Без зала (общая зона)
                            </option>

                            <option
                                v-for="hall in halls"
                                :key="hall.id"
                                :value="String(hall.id)"
                            >
                                {{ hall.name }}
                                (до {{ hall.capacity }} чел.,
                                {{ formatPrice(hall.price_per_hour) }} ₽/час)
                            </option>
                        </select>

                        <p v-if="hallsLoading">
                            Загружаем список залов...
                        </p>

                        <p v-else-if="hallsError">
                            {{ hallsError }}
                        </p>
                    </fieldset>

                    <fieldset class="form-fieldset">
                        <legend class="form-legend">
                            Ваши контакты
                        </legend>

                        <div class="form-group">
                            <input
                                type="text"
                                name="name"
                                class="form-input"
                                placeholder="Ваше имя"
                                v-model="form.name"
                                required
                            >

                            <input
                                type="tel"
                                name="phone"
                                class="form-input" placeholder="Номер телефона"
                                v-model="form.phone"
                                required
                            >
                        </div>

                        <div class="form-group">
                            <input
                                type="email"
                                name="email"
                                class="form-input"
                                placeholder="Email (необязательно)"
                                v-model="form.email"
                            >
                        </div>
                    </fieldset>

                    <p v-if="submitError" class="form-error">
                        {{ submitError }}
                    </p>

                    <button
                        type="submit"
                        class="form-submit"
                        :disabled="isSending"
                    >
                        {{ isSending ? 'Отправляем...' : 'Отправить заявку' }}
                    </button>
                </form>
            </div>
        </div>
    </section>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue';
import { hallService } from '../../services/hallService';
import { bookingService } from '../../services/bookingService';

const isModalOpen = ref(false);
const isSending = ref(false);

const halls = ref([]);
const hallsLoading = ref(false);
const hallsError = ref('');
const submitError = ref('');

const today = getToday();

const form = reactive({
    event_type: 'Отдых с друзьями',
    interests: [],
    booking_date: '',
    start_time: '18:00',
    end_time: '20:00',
    guests_count: 2,
    hall_id: '',
    name: '',
    phone: '',
    email: ''
});

function getToday() {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function formatPrice(price) {
    return Number(price || 0).toLocaleString('ru-RU');
}

async function loadHalls() {
    hallsLoading.value = true;
    hallsError.value = '';

    try {
        const response = await hallService.getAll();

        halls.value = Array.isArray(response)
            ? response
            : [];
    } catch (err) {
        hallsError.value = err.message || 'Не удалось загрузить список залов.';
    } finally {
        hallsLoading.value = false;
    }
}

function openForm() {
    isModalOpen.value = true;
    submitError.value = '';
    document.body.style.overflow = 'hidden';

    if (!halls.value.length && !hallsLoading.value) {
        loadHalls();
    }
}

function closeForm() {
    if (isSending.value) {
        return;
    }

    isModalOpen.value = false;
    document.body.style.overflow = '';
}

function resetForm() {
    form.event_type = 'Отдых с друзьями';
    form.interests = [];
    form.booking_date = '';
    form.start_time = '18:00';
    form.end_time = '20:00';
    form.guests_count = 2;
    form.hall_id = '';
    form.name = '';
    form.phone = '';
    form.email = '';
}

async function handleSubmit() {
    submitError.value = '';

    if (
        !form.name.trim() ||
        !form.phone.trim() ||
        !form.booking_date ||
        !form.start_time ||
        !form.end_time ||
        !form.guests_count ||
        form.guests_count < 1
    ) {
        submitError.value =
            'Пожалуйста, заполните имя, телефон, дату, время и количество гостей.';
        return;
    }

    if (form.booking_date < today) {
        submitError.value = 'Нельзя выбрать прошедшую дату.';
        return;
    }

    if (form.start_time >= form.end_time) {
        submitError.value = 'Время окончания должно быть позже времени начала.';
        return;
    }

    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        submitError.value = 'Проверьте правильность введённого email.';
        return;
    }

    const payload = {
        event_type: form.event_type,

        interests: form.interests.join(', '),
        booking_date: form.booking_date,
        start_time: form.start_time,
        end_time: form.end_time,
        guests_count: Number(form.guests_count),
        hall_id: form.hall_id ? Number(form.hall_id) : null,
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || null
    };

    isSending.value = true;

    try {
        await bookingService.create(payload);

        alert('Заявка успешно отправлена! Мы свяжемся с вами в течение 10 минут.');

        resetForm();
        isModalOpen.value = false;
        document.body.style.overflow = '';
    } catch (err) {
        submitError.value =
            err.message || 'Не удалось отправить заявку. Попробуйте ещё раз.';
    } finally {
        isSending.value = false;
    }
}

function handleEscape(event) {
    if (event.key === 'Escape' && isModalOpen.value) {
        closeForm();
    }
}

onMounted(() => {
    loadHalls();
    document.addEventListener('keydown', handleEscape);
});

onUnmounted(() => {
    document.removeEventListener('keydown', handleEscape);
    document.body.style.overflow = '';
});
</script>