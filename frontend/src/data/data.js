// Преобразование реальных записей API в единый формат для Vue-компонентов.
// Учебные/демонстрационные записи здесь не хранятся: источник данных — MySQL через API.

export function normalizeEntertainment(item) {
    return {
        id: item.id,
        title: item.name,
        description: item.description || '',
        category: item.category || 'Без категории',
        image: getEntertainmentImage(item.image_url),
        isActive: Boolean(Number(item.is_active)),
        price: Number(item.price) || 0,
        quantityAvailable: item.units_available === undefined || item.units_available === null
            ? null
            : Number(item.units_available)
    };
}

export function getEntertainmentImage(imageUrl) {
    if (!imageUrl) return '/images/hero-bg.jpg';
    if (/^https?:\/\//i.test(imageUrl) || imageUrl.startsWith('/')) return imageUrl;
    return `/${imageUrl.replace(/^\/+/, '')}`;
}
