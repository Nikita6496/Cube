const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

const TOKEN_KEY = 'cube_token';
const USER_KEY = 'cube_user';

export const tokenStorage = {
    getToken() {
        return localStorage.getItem(TOKEN_KEY);
    },

    setToken(token) {
        localStorage.setItem(TOKEN_KEY, token);
    },

    removeToken() {
        localStorage.removeItem(TOKEN_KEY);
    },

    getUser() {
        const user = localStorage.getItem(USER_KEY);

        if (!user) {
            return null;
        }

        try {
            return JSON.parse(user);
        } catch {
            return null;
        }
    },

    setUser(user) {
        localStorage.setItem(USER_KEY, JSON.stringify(user));
    },

    removeUser() {
        localStorage.removeItem(USER_KEY);
    },

    clear() {
        this.removeToken();
        this.removeUser();
    }
};

export class ApiError extends Error {
    constructor(message, status, data = null) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.data = data;
    }
}

async function request(url, options = {}) {
    const headers = new Headers(options.headers || {});
    const token = tokenStorage.getToken();

    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    let body = options.body;

    if (
        body &&
        !(body instanceof FormData) &&
        typeof body !== 'string'
    ) {
        headers.set('Content-Type', 'application/json');
        body = JSON.stringify(body);
    }

    let response;

    try {
        response = await fetch(`${API_BASE_URL}${url}`, {
            ...options,
            headers,
            body
        });
    } catch {
        throw new ApiError(
            'Не удалось подключиться к серверу. Проверьте соединение и работу backend.',
            0
        );
    }

    const contentType = response.headers.get('content-type') || '';

    let data = null;

    if (contentType.includes('application/json')) {
        data = await response.json().catch(() => null);
    } else {
        data = await response.text().catch(() => null);
    }

    if (!response.ok) {
        const message =
            data?.message ||
            data?.error ||
            (typeof data === 'string' && data) ||
            `Ошибка сервера: ${response.status}`;

        // Backend возвращает 403 и при недействительном токене,
        // и при недостатке прав. Различаем эти случаи по сообщению.
        const invalidToken =
            response.status === 403 &&
            message.toLowerCase().includes('невалидный токен');

        if (response.status === 401 || invalidToken) {
            tokenStorage.clear();

            window.dispatchEvent(
                new CustomEvent('cube:unauthorized')
            );
        }

        throw new ApiError(
            message,
            response.status,
            data
        );
    }

    return data;
}

export const api = {
    get(url, options = {}) {
        return request(url, {
            ...options,
            method: 'GET'
        });
    },

    post(url, body, options = {}) {
        return request(url, {
            ...options,
            method: 'POST',
            body
        });
    },

    put(url, body, options = {}) {
        return request(url, {
            ...options,
            method: 'PUT',
            body
        });
    },

    patch(url, body, options = {}) {
        return request(url, {
            ...options,
            method: 'PATCH',
            body
        });
    },

    delete(url, options = {}) {
        return request(url, {
            ...options,
            method: 'DELETE'
        });
    }
};