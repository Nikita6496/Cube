import { api } from './api';

const adminService = {
    getBookings(params = {}) {
        const query = new URLSearchParams();
        if (params.status && params.status !== 'all') query.set('status', params.status);
        if (params.search) query.set('search', params.search);
        const suffix = query.toString();
        return api.get(`/api/admin/bookings${suffix ? `?${suffix}` : ''}`);
    },

    getBooking(id) {
        return api.get(`/api/admin/bookings/${id}`);
    },

    updateBooking(id, data) {
        return api.put(`/api/admin/bookings/${id}`, data);
    },

    updateBookingStatus(id, status, adminComment = '') {
        return api.patch(`/api/admin/bookings/${id}/status`, {
            status,
            admin_comment: adminComment
        });
    },

    deleteBooking(id) {
        return api.delete(`/api/admin/bookings/${id}`);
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

    updateEntertainmentQuantity(id, unitsAvailable) {
        return api.patch(`/api/admin/entertainments/${id}/quantity`, {
            units_available: unitsAvailable
        });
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