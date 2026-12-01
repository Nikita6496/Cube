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
                                @change="validateField('booking_date')"
                            >
                            <small v-if="errors.booking_date" class="field-error">{{ errors.booking_date }}</small>
                        </div>

                        <div class="form-group">
                            <input
                                type="time"
                                name="start_time"
                                class="form-input"
                                v-model="form.start_time"
                                required
                                @change="validateField('start_time')"
                            >

                            <input
                                type="time"
                                name="end_time"
                                class="form-input"
                                v-model="form.end_time"
                                required
                                @change="validateField('end_time')"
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
                            @input="validateField('guests_count')"
                        >
                        <small v-if="errors.guests_count" class="field-error">{{ errors.guests_count }}</small>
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
                                @input="validateField('name')"
                            >

                            <input
                                type="tel"
                                name="phone"
                                class="form-input"
                                placeholder="+7 (___) ___-__-__"
                                v-model="form.phone"
                                maxlength="18"
                                autocomplete="tel"
                                required
                                @input="handlePhoneInput"
                            >
                        </div>
                        <small v-if="errors.name" class="field-error">{{ errors.name }}</small>
                        <small v-if="errors.phone" class="field-error">{{ errors.phone }}</small>

                        <div class="form-group">
                            <input
                                type="email"
                                name="email"
                                class="form-input"
                                placeholder="Email (необязательно)"
                                v-model="form.email"
                                @input="validateField('email')"
                            >
                        </div>
                        <small v-if="errors.email" class="field-error">{{ errors.email }}</small>

                        <div class="form-group">
                            <label class="form-label" for="booking-comment">
                                Комментарий или пожелания (необязательно)
                            </label>
                            <textarea
                                id="booking-comment"
                                name="comment"
                                class="form-input"
                                rows="3"
                                maxlength="2000"
                                placeholder="Например: нужен проектор, хотим украсить зал или есть дополнительные пожелания"
                                v-model="form.comment"
                            ></textarea>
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
const errors = ref({});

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
    email: '',
    comment: ''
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
    errors.value = {};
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
    form.comment = '';
    errors.value = {};
}

function handlePhoneInput(event) {
    const digits = event.target.value.replace(/\D/g, '').slice(0, 11);
    let normalized = digits;
    if (digits.startsWith('8')) normalized = `7${digits.slice(1)}`;
    if (digits && !normalized.startsWith('7')) normalized = `7${normalized}`;
    const local = normalized.slice(1, 11);
    let formatted = normalized.startsWith('7') ? '+7' : '';
    if (local.length) formatted += ` (${local.slice(0, 3)}`;
    if (local.length >= 4) formatted += `) ${local.slice(3, 6)}`;
    if (local.length >= 7) formatted += `-${local.slice(6, 8)}`;
    if (local.length >= 9) formatted += `-${local.slice(8, 10)}`;
    form.phone = formatted;
    event.target.value = formatted;
    validateField('phone');
}

function validateField(field) {
    const value = form[field];
    const next = { ...errors.value };
    if (field === 'name') {
        if (String(value || '').trim().length < 2) next.name = 'Введите имя (не менее 2 символов).';
        else delete next.name;
    } else if (field === 'phone') {
        if (String(value || '').replace(/\D/g, '').length !== 11) next.phone = 'Введите номер полностью.';
        else delete next.phone;
    } else if (field === 'email') {
        if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) next.email = 'Проверьте правильность email.';
        else delete next.email;
    } else if (field === 'booking_date') {
        if (!value || value < today) next.booking_date = 'Выберите сегодняшнюю или будущую дату.';
        else delete next.booking_date;
    } else if (field === 'start_time' || field === 'end_time') {
        if (form.start_time && form.end_time && form.start_time >= form.end_time) next.end_time = 'Время окончания должно быть позже времени начала.';
        else { delete next.start_time; delete next.end_time; }
    } else if (field === 'guests_count') {
        if (!Number.isInteger(Number(value)) || Number(value) < 1 || Number(value) > 50) next.guests_count = 'Укажите от 1 до 50 гостей.';
        else delete next.guests_count;
    }
    errors.value = next;
}

async function handleSubmit() {
    submitError.value = '';

    errors.value = {};
    ['name', 'phone', 'email', 'booking_date', 'start_time', 'end_time', 'guests_count'].forEach(validateField);

    if (Object.keys(errors.value).length) {
        submitError.value = 'Исправьте ошибки в форме перед отправкой.';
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
        email: form.email.trim() || null,
        comment: form.comment.trim() || null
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