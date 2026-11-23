import {
    createRouter,
    createWebHistory
} from 'vue-router';

import HomeView from '../views/HomeView.vue';
import AdminView from '../views/AdminView.vue';

const routes = [
    {
        path: '/',
        name: 'home',
        component: HomeView
    },

    {
        path: '/admin',
        name: 'admin',
        component: AdminView,
        meta: {
            admin: true
        }
    },

    {
        path: '/:pathMatch(.*)*',
        redirect: '/'
    }
];

const router = createRouter({
    history: createWebHistory(),
    routes,

    scrollBehavior() {
        return {
            top: 0,
            behavior: 'smooth'
        };
    }
});

export default router;