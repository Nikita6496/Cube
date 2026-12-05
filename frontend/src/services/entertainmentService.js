import { api } from './api';

export const entertainmentService = {
    getAll(params = {}) {
        return api.get('/entertainments', {
            params: {
                search: params.search ?? '',
                category: params.category ?? '',
                status: params.status ?? 'all',
                sortBy: params.sortBy ?? 'name',
                sortOrder: params.sortOrder ?? 'asc'
            }
        });
    }
};