const STORAGE_KEY = 'cube:favorites:v1';

function normalizeIds(ids) {
    if (!Array.isArray(ids)) return [];

    const uniqueIds = new Set();

    for (const id of ids) {
        if (typeof id !== 'string' && typeof id !== 'number') continue;
        if (typeof id === 'number' && !Number.isFinite(id)) continue;

        const normalizedId = String(id).trim();
        if (normalizedId) uniqueIds.add(normalizedId);
    }

    return [...uniqueIds];
}

export const favoriteService = {
    getFavorites() {
        try {
            if (typeof window === 'undefined' || !window.localStorage) return [];

            const savedValue = window.localStorage.getItem(STORAGE_KEY);
            if (!savedValue) return [];

            return normalizeIds(JSON.parse(savedValue));
        } catch (error) {
            // Повреждённые данные или запрет localStorage не должны ломать сайт.
            console.warn('Не удалось загрузить избранное:', error);
            return [];
        }
    },

    saveFavorites(ids) {
        try {
            if (typeof window === 'undefined' || !window.localStorage) return false;

            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizeIds(ids)));
            return true;
        } catch (error) {
            // Даже если сохранение запрещено, избранное продолжит работать до перезагрузки.
            console.warn('Не удалось сохранить избранное:', error);
            return false;
        }
    }
};
