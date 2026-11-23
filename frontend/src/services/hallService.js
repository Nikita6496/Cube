import { api } from './api';

export const hallService = {
    getAll() {
        return api.get('/halls');
    }
};
