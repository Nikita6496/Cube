import { api } from './api';

export const entertainmentService = {
    getAll() {
        return api.get('/entertainments');
    }
};
