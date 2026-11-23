import { api, tokenStorage } from './api';

export const authService = {
    async login(email, password) {
        const response = await api.post('/api/login', {
            email,
            password
        });

        if (!response?.token || !response?.user) {
            throw new Error('Сервер вернул некорректный ответ при авторизации.');
        }

        tokenStorage.setToken(response.token);
        tokenStorage.setUser(response.user);

        return response.user;
    },

    logout() {
        tokenStorage.clear();
    },

    getCurrentUser() {
        return tokenStorage.getUser();
    },

    isAuthenticated() {
        return Boolean(tokenStorage.getToken());
    }
};