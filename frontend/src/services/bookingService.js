import { api } from './api';

export const bookingService = {
    create(payload) {
        return api.post('/bookings', payload);
    }
};
