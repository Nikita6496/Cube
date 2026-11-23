import { api } from './api';

const adminService = {
    getBookings() {
        return api.get('/api/admin/bookings');
    },

    getHalls() {
        return api.get('/api/admin/halls');
    },

    createHall(data) {
        return api.post('/api/admin/halls', data);
    },

    deleteHall(id) {
        return api.delete(`/api/admin/halls/${id}`);
    },

    getEntertainments() {
        return api.get('/api/admin/entertainments');
    },

    createEntertainment(data) {
        return api.post('/api/admin/entertainments', data);
    },

    deleteEntertainment(id) {
        return api.delete(`/api/admin/entertainments/${id}`);
    },

    getUsers() {
        return api.get('/api/users');
    },

    createUser(data) {
        return api.post('/api/register', data);
    },

    deleteUser(id) {
        return api.delete(`/api/users/${id}`);
    }
};

export default adminService;