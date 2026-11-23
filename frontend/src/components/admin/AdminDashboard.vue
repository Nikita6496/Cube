<template>
    <div class="admin-dashboard">
        <header class="admin-header">
            <div>
                <h1>Панель управления</h1>
                <p>
                    Добро пожаловать, {{ user?.name || 'Пользователь' }}
                </p>
            </div>

            <button class="logout-btn" @click="$emit('logout')">
                Выйти
            </button>
        </header>

        <nav class="admin-tabs">
            <button
                v-for="tab in availableTabs"
                :key="tab.id"
                :class="[
                    'admin-tab',
                    { active: activeTab === tab.id }
                ]"
                @click="activeTab = tab.id"
            >
                {{ tab.title }}
            </button>
        </nav>

        <main class="admin-content">
            <AdminBookings
                v-if="activeTab === 'bookings'"
            />

            <AdminHalls
                v-else-if="activeTab === 'halls'"
            />

            <AdminEntertainments
                v-else-if="activeTab === 'entertainments'"
            />

            <AdminUsers
                v-else-if="activeTab === 'users' && isAdmin"
            />
        </main>
    </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';

import AdminBookings from './AdminBookings.vue';
import AdminHalls from './AdminHalls.vue';
import AdminEntertainments from './AdminEntertainments.vue';
import AdminUsers from './AdminUsers.vue';

const props = defineProps({
    user: {
        type: Object,
        required: true
    }
});

defineEmits(['logout']);

const activeTab = ref('bookings');

const isAdmin = computed(() => {
    return props.user?.role === 'admin';
});

const availableTabs = computed(() => {
    const tabs = [
        {
            id: 'bookings',
            title: 'Брони'
        },
        {
            id: 'halls',
            title: 'Залы'
        },
        {
            id: 'entertainments',
            title: 'Развлечения'
        }
    ];

    if (isAdmin.value) {
        tabs.push({
            id: 'users',
            title: 'Пользователи'
        });
    }

    return tabs;
});

watch(isAdmin, (value) => {
    if (!value && activeTab.value === 'users') {
        activeTab.value = 'bookings';
    }
});
</script>

<style scoped>
.admin-dashboard {
    min-height: 100vh;
    background: #11111b;
    color: #f5f5f5;
}

.admin-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
    padding: 25px 5%;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.admin-header h1 {
    margin: 0 0 7px;
    font-size: 25px;
}

.admin-header p {
    margin: 0;
    opacity: 0.6;
}

.logout-btn {
    padding: 10px 18px;
    border: none;
    border-radius: 8px;
    background: #dc2626;
    color: white;
    cursor: pointer;
}

.admin-tabs {
    display: flex;
    gap: 8px;
    padding: 18px 5%;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    overflow-x: auto;
}

.admin-tab {
    padding: 12px 18px;
    border: none;
    border-radius: 8px;
    background: transparent;
    color: #d1d5db;
    cursor: pointer;
    white-space: nowrap;
}

.admin-tab:hover {
    background: rgba(255, 255, 255, 0.05);
}

.admin-tab.active {
    background: #9333ea;
    color: white;
}

.admin-content {
    padding: 30px 5%;
}

@media (max-width: 600px) {
    .admin-header {
        align-items: flex-start;
        flex-direction: column;
    }

    .admin-content {
        padding: 20px 4%;
    }
}
</style>