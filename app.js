const express = require("express");
require("dotenv").config();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
    throw new Error("Не задан JWT_SECRET. Добавьте секретный ключ в файл .env.");
}

app.use(express.json({ limit: "20kb" }));

// ==========================================
// MIDDLEWARE: Проверка JWT и Ролей
// ==========================================
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ message: "Токен отсутствует" });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ message: "Невалидный токен" });
        req.user = user;
        next();
    });
}

// Проверка, что пользователь имеет нужную роль (например, 'admin')
function authorizeRole(role) {
    return (req, res, next) => {
        if (req.user && req.user.role === role) {
            next();
        } else {
            res.status(403).json({ message: "Недостаточно прав для этого действия" });
        }
    };
}

function authorizeRoles(...roles) {
    return (req, res, next) => {
        if (req.user && roles.includes(req.user.role)) return next();
        return res.status(403).json({ message: "Недостаточно прав для этого действия" });
    };
}

const BOOKING_STATUSES = ["new", "in_progress", "accepted", "rejected", "completed"];
const BOOKING_STATUS_LABELS = {
    new: "Новая",
    in_progress: "В обработке",
    accepted: "Принята",
    rejected: "Отклонена",
    completed: "Завершена"
};

function parsePositiveId(value) {
    const id = Number(value);
    return Number.isInteger(id) && id > 0 ? id : null;
}

// ==========================================
// ВИТРИНА
// ==========================================

app.get("/halls", (req, res) => {
    db.query("SELECT * FROM halls WHERE is_active = 1 ORDER BY id", (err, results) => {
        if (err) return res.status(500).json({ message: "Ошибка сервера" });
        res.json(results);
    });
});

// Проверка даты без автоматического исправления некорректных значений.
function isValidDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day;
}

function normalizePhone(value) {
    const digits = String(value || "").replace(/\D/g, "");
    if (digits.length === 10) return `+7${digits}`;
    if (digits.length === 11 && (digits[0] === "7" || digits[0] === "8")) {
        return `+7${digits.slice(1)}`;
    }
    return null;
}

app.post("/bookings", (req, res) => {
    const b = req.body || {};
    const name = typeof b.name === "string" ? b.name.trim() : "";
    const email = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
    const phone = normalizePhone(b.phone);
    const comment = typeof b.comment === "string" ? b.comment.trim() : "";
    const guestsCount = Number(b.guests_count);
    const hallId = b.hall_id === null || b.hall_id === "" || b.hall_id === undefined
        ? null
        : Number(b.hall_id);
    const startTime = typeof b.start_time === "string" ? b.start_time : "";
    const endTime = typeof b.end_time === "string" ? b.end_time : "";
    const today = new Date();
    const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

    const errors = {};
    if (name.length < 2 || name.length > 100) errors.name = "Имя должно содержать от 2 до 100 символов.";
    if (!phone) errors.phone = "Введите корректный номер телефона из 10 цифр (или 11 цифр с 7/8).";
    if (email && (email.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
        errors.email = "Введите корректный email.";
    }
    if (comment.length > 2000) errors.comment = "Комментарий не должен превышать 2000 символов.";
    if (!isValidDate(b.booking_date) || b.booking_date < todayString) {
        errors.booking_date = "Укажите корректную дату не ранее сегодняшнего дня.";
    }
    if (!/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(startTime)) errors.start_time = "Некорректное время начала.";
    if (!/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(endTime)) errors.end_time = "Некорректное время окончания.";
    if (!errors.start_time && !errors.end_time && startTime >= endTime) {
        errors.end_time = "Время окончания должно быть позже времени начала.";
    }
    if (!Number.isInteger(guestsCount) || guestsCount < 1 || guestsCount > 50) {
        errors.guests_count = "Количество гостей должно быть целым числом от 1 до 50.";
    }
    if (hallId !== null && (!Number.isInteger(hallId) || hallId < 1)) {
        errors.hall_id = "Выбран некорректный зал.";
    }
    const allowedEvents = ["Отдых с друзьями", "День рождения", "Работа/Учёба"];
    if (b.event_type && !allowedEvents.includes(b.event_type)) errors.event_type = "Выберите допустимый повод посещения.";
    const allowedInterests = ["Игры", "Кино", "VR"];
    const interests = Array.isArray(b.interests) ? b.interests :
        (typeof b.interests === "string" ? b.interests.split(",").map(x => x.trim()).filter(Boolean) : []);
    if (interests.some(item => !allowedInterests.includes(item))) errors.interests = "Список интересов содержит недопустимые значения.";

    if (Object.keys(errors).length) {
        return res.status(400).json({ message: "Проверьте правильность заполнения формы.", errors });
    }

    const createBooking = (clientId, capacity = null) => {
        if (capacity !== null && guestsCount > capacity) {
            return res.status(400).json({ message: `Выбранный зал рассчитан максимум на ${capacity} гостей.` });
        }
        const sql = `INSERT INTO bookings
            (client_id, hall_id, booking_date, start_time, end_time, guests_count, event_type, interests, comment, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'new')`;
        db.query(sql, [clientId, hallId, b.booking_date, startTime, endTime, guestsCount,
            b.event_type || null, interests.join(", ") || null, comment || null], (err, result) => {
            if (err) {
                if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "Такая запись уже существует." });
                console.error("Ошибка создания бронирования:", err);
                return res.status(500).json({ message: "Не удалось сохранить заявку. Попробуйте позже." });
            }
            return res.status(201).json({ id: result.insertId, status: "new", message: "Заявка успешно отправлена." });
        });
    };

    const continueWithClient = () => {
        db.query("SELECT id, name, capacity FROM halls WHERE id = ? AND is_active = 1 LIMIT 1",
            hallId === null ? [0] : [hallId], (hallErr, hallRows) => {
                if (hallErr) return res.status(500).json({ message: "Ошибка проверки зала." });
                if (hallId !== null && hallRows.length === 0) {
                    return res.status(400).json({ message: "Выбранный зал не существует или временно недоступен." });
                }
                const capacity = hallId === null ? null : Number(hallRows[0].capacity);
                db.query("SELECT id FROM clients WHERE phone = ? LIMIT 1", [phone], (clientErr, rows) => {
                    if (clientErr) return res.status(500).json({ message: "Ошибка проверки контактных данных." });
                    if (rows.length) return createBooking(rows[0].id, capacity);
                    db.query("INSERT INTO clients (name, email, phone) VALUES (?, ?, ?)",
                        [name, email || null, phone], (insertErr, result) => {
                            if (insertErr) {
                                if (insertErr.code === "ER_DUP_ENTRY") {
                                    return res.status(409).json({ message: "Этот email уже используется с другим номером телефона." });
                                }
                                console.error("Ошибка создания клиента:", insertErr);
                                return res.status(500).json({ message: "Не удалось сохранить контактные данные." });
                            }
                            createBooking(result.insertId, capacity);
                        });
                });
            });
    };

    continueWithClient();
});

// ==========================================
// АУТЕНТИФИКАЦИЯ (Практика №10)
// ==========================================
app.post("/api/login", (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Заполните email и пароль" });

    db.query("SELECT * FROM users WHERE email = ?", [email], async (err, results) => {
        if (err) return res.status(500).json({ message: "Ошибка сервера" });
        if (results.length === 0) return res.status(404).json({ message: "Пользователь не найден" });

        const user = results[0];
        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(400).json({ message: "Неверный пароль" });

        const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: "8h" });
        res.json({ message: "Авторизация успешна", token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    });
});

// Регистрация нового пользователя — ТОЛЬКО ДЛЯ ADMIN
app.post("/api/register", authenticateToken, authorizeRole('admin'), async (req, res) => {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "Заполните все поля" });

    const userRole = role === 'admin' ? 'admin' : 'manager'; // По умолчанию менеджер

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        db.query("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)", [name, email, hashedPassword, userRole], (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ message: "Email уже зарегистрирован" });
                return res.status(500).json({ message: "Ошибка сервера" });
            }
            res.status(201).json({ message: "Пользователь зарегистрирован" });
        });
    } catch (error) {
        res.status(500).json({ message: "Ошибка сервера" });
    }
});

// Получение списка пользователей — ТОЛЬКО ДЛЯ ADMIN
app.get("/api/users", authenticateToken, authorizeRole('admin'), (req, res) => {
    db.query("SELECT id, name, email, role, created_at FROM users", (err, results) => {
        if (err) return res.status(500).json({ message: "Ошибка сервера" });
        res.json(results);
    });
});

app.get("/api/users/:id", authenticateToken, authorizeRole('admin'), (req, res) => {
    db.query("SELECT id, name, email, role FROM users WHERE id = ?", [req.params.id], (err, results) => {
        if (err) return res.status(500).json({ message: "Ошибка сервера" });
        if (results.length === 0) return res.status(404).json({ message: "Пользователь не найден" });
        res.json(results[0]);
    });
});

// Удаление пользователя — ТОЛЬКО ДЛЯ ADMIN
app.delete("/api/users/:id", authenticateToken, authorizeRole('admin'), (req, res) => {
    if (parseInt(req.params.id) === req.user.id) {
        return res.status(400).json({ message: "Нельзя удалить самого себя" });
    }
    db.query("DELETE FROM users WHERE id = ?", [req.params.id], (err, result) => {
        if (err) return res.status(500).json({ message: "Ошибка сервера" });
        if (result.affectedRows === 0) return res.status(404).json({ message: "Пользователь не найден" });
        res.json({ message: "Пользователь удален" });
    });
});

// ==========================================
// АДМИН-ПАНЕЛЬ (Доступно и админам, и менеджерам)
// ==========================================
// Заявки: список с поиском и фильтрацией по статусу.
app.get("/api/admin/bookings", authenticateToken, authorizeRoles("admin", "manager"), (req, res) => {
    const status = typeof req.query.status === "string" ? req.query.status : "all";
    const search = typeof req.query.search === "string" ? req.query.search.trim().slice(0, 100) : "";

    if (status !== "all" && !BOOKING_STATUSES.includes(status)) {
        return res.status(400).json({ message: "Указан неизвестный статус заявки." });
    }

    const conditions = [];
    const params = [];
    if (status !== "all") {
        conditions.push("b.status = ?");
        params.push(status);
    }
    if (search) {
        conditions.push("(CAST(b.id AS CHAR) LIKE ? OR c.name LIKE ? OR c.phone LIKE ? OR c.email LIKE ?)");
        const term = `%${search}%`;
        params.push(term, term, term, term);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const sql = `
        SELECT b.*, c.name AS client_name, c.email AS client_email,
               c.phone AS client_phone, h.name AS hall_name
        FROM bookings b
        JOIN clients c ON c.id = b.client_id
        LEFT JOIN halls h ON h.id = b.hall_id
        ${where}
        ORDER BY b.created_at DESC, b.id DESC
    `;
    db.query(sql, params, (err, results) => {
        if (err) {
            console.error("Ошибка загрузки заявок:", err);
            return res.status(500).json({ message: "Не удалось загрузить заявки." });
        }
        res.json(results);
    });
});

// Получение одной заявки со всеми данными клиента и зала.
app.get("/api/admin/bookings/:id", authenticateToken, authorizeRoles("admin", "manager"), (req, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ message: "Некорректный ID заявки." });

    const sql = `
        SELECT b.*, c.name AS client_name, c.email AS client_email,
               c.phone AS client_phone, h.name AS hall_name
        FROM bookings b
        JOIN clients c ON c.id = b.client_id
        LEFT JOIN halls h ON h.id = b.hall_id
        WHERE b.id = ? LIMIT 1
    `;
    db.query(sql, [id], (err, rows) => {
        if (err) return res.status(500).json({ message: "Не удалось получить заявку." });
        if (!rows.length) return res.status(404).json({ message: "Заявка не найдена." });
        res.json(rows[0]);
    });
});

// Редактирование параметров бронирования.
app.put("/api/admin/bookings/:id", authenticateToken, authorizeRoles("admin", "manager"), (req, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ message: "Некорректный ID заявки." });

    const body = req.body || {};
    const bookingDate = typeof body.booking_date === "string" ? body.booking_date : "";
    const startTime = typeof body.start_time === "string" ? body.start_time : "";
    const endTime = typeof body.end_time === "string" ? body.end_time : "";
    const guestsCount = Number(body.guests_count);
    const hallId = body.hall_id === null || body.hall_id === "" || body.hall_id === undefined
        ? null : Number(body.hall_id);
    const eventType = typeof body.event_type === "string" ? body.event_type.trim() : "";
    const interests = typeof body.interests === "string" ? body.interests.trim() : "";
    const comment = typeof body.comment === "string" ? body.comment.trim() : "";

    const errors = {};
    if (!isValidDate(bookingDate)) errors.booking_date = "Укажите корректную дату.";
    if (!/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(startTime)) errors.start_time = "Некорректное время начала.";
    if (!/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(endTime)) errors.end_time = "Некорректное время окончания.";
    if (!errors.start_time && !errors.end_time && startTime >= endTime) errors.end_time = "Время окончания должно быть позже начала.";
    if (!Number.isInteger(guestsCount) || guestsCount < 1 || guestsCount > 50) errors.guests_count = "Количество гостей должно быть от 1 до 50.";
    if (hallId !== null && (!Number.isInteger(hallId) || hallId < 1)) errors.hall_id = "Некорректный зал.";
    if (eventType.length > 100) errors.event_type = "Повод слишком длинный.";
    if (interests.length > 1000) errors.interests = "Список интересов слишком длинный.";
    if (comment.length > 2000) errors.comment = "Комментарий не должен превышать 2000 символов.";
    if (Object.keys(errors).length) return res.status(400).json({ message: "Проверьте данные заявки.", errors });

    const updateBooking = () => {
        const sql = `UPDATE bookings
            SET hall_id = ?, booking_date = ?, start_time = ?, end_time = ?,
                guests_count = ?, event_type = ?, interests = ?, comment = ?
            WHERE id = ?`;
        db.query(sql, [hallId, bookingDate, startTime, endTime, guestsCount,
            eventType || null, interests || null, comment || null, id], (err, result) => {
            if (err) {
                console.error("Ошибка редактирования заявки:", err);
                return res.status(500).json({ message: "Не удалось сохранить изменения заявки." });
            }
            if (!result.affectedRows) {
                return db.query("SELECT id FROM bookings WHERE id = ? LIMIT 1", [id], (checkErr, rows) => {
                    if (checkErr) return res.status(500).json({ message: "Не удалось проверить заявку." });
                    if (!rows.length) return res.status(404).json({ message: "Заявка не найдена." });
                    res.json({ message: "Заявка обновлена." });
                });
            }
            res.json({ message: "Заявка обновлена." });
        });
    };

    if (hallId === null) return updateBooking();
    if (!Number.isInteger(hallId) || hallId < 1) return res.status(400).json({ message: "Некорректный зал." });
    db.query("SELECT capacity FROM halls WHERE id = ? AND is_active = 1 LIMIT 1", [hallId], (err, rows) => {
        if (err) return res.status(500).json({ message: "Не удалось проверить зал." });
        if (!rows.length) return res.status(400).json({ message: "Выбранный зал не существует или неактивен." });
        if (guestsCount > Number(rows[0].capacity)) return res.status(400).json({ message: `В выбранном зале максимум ${rows[0].capacity} гостей.` });
        updateBooking();
    });
});

// Изменение статуса. Для отказа обязательно указывается причина.
app.patch("/api/admin/bookings/:id/status", authenticateToken, authorizeRoles("admin", "manager"), (req, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ message: "Некорректный ID заявки." });

    const status = req.body?.status;
    const adminComment = typeof req.body?.admin_comment === "string" ? req.body.admin_comment.trim() : "";
    if (!BOOKING_STATUSES.includes(status)) {
        return res.status(400).json({ message: "Выберите допустимый статус заявки." });
    }
    if (status === "rejected" && adminComment.length < 3) {
        return res.status(400).json({ message: "Для отклонения заявки укажите причину (не менее 3 символов)." });
    }
    if (adminComment.length > 1000) {
        return res.status(400).json({ message: "Причина или комментарий не должны превышать 1000 символов." });
    }

    db.query("UPDATE bookings SET status = ?, admin_comment = ? WHERE id = ?",
        [status, adminComment || null, id], (err, result) => {
            if (err) {
                console.error("Ошибка изменения статуса заявки:", err);
                return res.status(500).json({ message: "Не удалось изменить статус заявки." });
            }
            if (!result.affectedRows) {
                return db.query("SELECT id FROM bookings WHERE id = ? LIMIT 1", [id], (checkErr, rows) => {
                    if (checkErr) return res.status(500).json({ message: "Не удалось проверить заявку." });
                    if (!rows.length) return res.status(404).json({ message: "Заявка не найдена." });
                    res.json({ message: `Статус заявки изменён: ${BOOKING_STATUS_LABELS[status]}.`, status, admin_comment: adminComment || null });
                });
            }
            res.json({ message: `Статус заявки изменён: ${BOOKING_STATUS_LABELS[status]}.`, status, admin_comment: adminComment || null });
        });
});

// Удаление заявки.
app.delete("/api/admin/bookings/:id", authenticateToken, authorizeRoles("admin", "manager"), (req, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) return res.status(400).json({ message: "Некорректный ID заявки." });

    db.query("DELETE FROM bookings WHERE id = ?", [id], (err, result) => {
        if (err) {
            console.error("Ошибка удаления заявки:", err);
            return res.status(500).json({ message: "Не удалось удалить заявку." });
        }
        if (!result.affectedRows) return res.status(404).json({ message: "Заявка не найдена." });
        res.json({ message: "Заявка удалена." });
    });
});

app.get("/api/admin/halls", authenticateToken, authorizeRoles("admin", "manager"), (req, res) => {
    db.query("SELECT * FROM halls ORDER BY id", (err, results) => {
        if (err) return res.status(500).json({ message: "Ошибка сервера" });
        res.json(results);
    });
});

app.post("/api/admin/halls", authenticateToken, authorizeRoles("admin", "manager"), (req, res) => {
    const { name, capacity, description, price_per_hour, image_url } = req.body;
    if (!name || !capacity) return res.status(400).json({ message: "Название и вместимость обязательны" });
    
    db.query(
        "INSERT INTO halls (name, capacity, description, price_per_hour, image_url) VALUES (?, ?, ?, ?, ?)",
        [name, capacity, description || "", price_per_hour || 0, image_url || "images/hall-1.jpg"],
        (err, result) => {
            if (err) return res.status(500).json({ message: "Ошибка сервера" });
            res.status(201).json({ message: "Зал добавлен", id: result.insertId });
        }
    );
});

app.delete("/api/admin/halls/:id", authenticateToken, authorizeRoles("admin", "manager"), (req, res) => {
    db.query("DELETE FROM halls WHERE id = ?", [req.params.id], (err, result) => {
        if (err) {
            // Если ошибка внешнего ключа (на зал есть брони)
            if (err.code === 'ER_ROW_IS_REFERENCED_2') {
                return res.status(400).json({ message: "Нельзя удалить зал, так как на него есть активные брони" });
            }
            return res.status(500).json({ message: "Ошибка сервера" });
        }
        if (result.affectedRows === 0) return res.status(404).json({ message: "Зал не найден" });
        res.json({ message: "Зал удален" });
    });
});

// Получение развлечений с поиском, фильтрацией и сортировкой.
app.get("/entertainments", (req, res) => {
    const search = typeof req.query.search === "string"
        ? req.query.search.trim()
        : "";

    const category = typeof req.query.category === "string"
        ? req.query.category.trim()
        : "";

    const status = typeof req.query.status === "string"
        ? req.query.status
        : "all";

    const sortBy = typeof req.query.sortBy === "string"
        ? req.query.sortBy
        : "name";

    const sortOrder = typeof req.query.sortOrder === "string"
        ? req.query.sortOrder.toLowerCase()
        : "asc";

    // Проверяем входные параметры.
    if (search.length > 100 || category.length > 100) {
        return res.status(400).json({
            message: "Слишком длинный поисковый запрос или название категории."
        });
    }

    if (!["all", "active", "inactive"].includes(status)) {
        return res.status(400).json({
            message: "Некорректный параметр статуса."
        });
    }

    const allowedSortColumns = {
        name: "name",
        price: "price",
        quantity: "units_available"
    };

    if (!Object.hasOwn(allowedSortColumns, sortBy)) {
        return res.status(400).json({
            message: "Некорректный параметр сортировки."
        });
    }

    if (!["asc", "desc"].includes(sortOrder)) {
        return res.status(400).json({
            message: "Некорректное направление сортировки."
        });
    }

    // Формируем SQL-запрос.
    let sql = "SELECT * FROM entertainments WHERE 1 = 1";
    const params = [];

    // Поиск по названию.
    if (search) {
        sql += " AND name LIKE ?";
        params.push(`%${search}%`);
    }

    // Фильтр по категории.
    if (category && category !== "Все") {
        sql += " AND category = ?";
        params.push(category);
    }

    // Фильтр по активности.
    if (status === "active") {
        sql += " AND is_active = 1";
    } else if (status === "inactive") {
        sql += " AND is_active = 0";
    }

    // Сортировка по разрешённому полю и направлению.
    const sortColumn = allowedSortColumns[sortBy];
    const direction = sortOrder === "desc" ? "DESC" : "ASC";

    sql += ` ORDER BY ${sortColumn} ${direction}, id ASC`;

    db.query(sql, params, (err, results) => {
        if (err) {
            console.error("Ошибка получения развлечений:", err);
            return res.status(500).json({
                message: "Не удалось загрузить развлечения."
            });
        }

        res.json(results);
    });
});

// Получение списка развлечений для админ-панели.
app.get("/api/admin/entertainments", authenticateToken, authorizeRoles("admin", "manager"), (req, res) => {
    db.query("SELECT * FROM entertainments ORDER BY id", (err, results) => {
        if (err) {
            console.error("Ошибка получения развлечений для админки:", err);
            return res.status(500).json({
                message: "Не удалось загрузить развлечения."
            });
        }

        res.json(results);
    });
});

app.post("/api/admin/entertainments", authenticateToken, authorizeRoles("admin", "manager"), (req, res) => {
    const body = req.body || {};
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
    const category = typeof body.category === "string" ? body.category.trim() : "";
    const description = typeof body.description === "string" ? body.description.trim() : "";
    const imageUrl = typeof body.image_url === "string" ? body.image_url.trim() : "";
    const price = body.price === undefined || body.price === "" ? 0 : Number(body.price);
    const unitsAvailable = body.units_available === undefined || body.units_available === ""
        ? 0
        : Number(body.units_available);

    const errors = {};
    if (name.length < 2 || name.length > 100) {
        errors.name = "Название должно содержать от 2 до 100 символов.";
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 100) {
        errors.slug = "Slug должен содержать латинские буквы, цифры и дефисы.";
    }
    if (!category || category.length > 50) {
        errors.category = "Укажите категорию длиной не более 50 символов.";
    }
    if (!Number.isFinite(price) || price < 0 || price > 99999999.99) {
        errors.price = "Цена должна быть числом от 0 до 99999999.99.";
    }
    if (!Number.isInteger(unitsAvailable) || unitsAvailable < 0 || unitsAvailable > 100000) {
        errors.units_available = "Количество должно быть целым числом от 0 до 100000.";
    }
    if (description.length > 5000) {
        errors.description = "Описание не должно превышать 5000 символов.";
    }
    if (imageUrl.length > 255) {
        errors.image_url = "Путь к изображению не должен превышать 255 символов.";
    }

    if (Object.keys(errors).length) {
        return res.status(400).json({
            message: "Проверьте данные развлечения.",
            errors
        });
    }

    const sql = `INSERT INTO entertainments
        (name, slug, category, description, price, units_available, image_url)
        VALUES (?, ?, ?, ?, ?, ?, ?)`;

    db.query(sql, [
        name,
        slug,
        category,
        description || null,
        price,
        unitsAvailable,
        imageUrl || "images/hero-bg.jpg"
    ], (err, result) => {
        if (err) {
            if (err.code === "ER_DUP_ENTRY") {
                return res.status(409).json({ message: "Развлечение с таким slug уже существует." });
            }
            console.error("Ошибка добавления развлечения:", err);
            return res.status(500).json({ message: "Не удалось добавить развлечение." });
        }
        res.status(201).json({
            message: "Развлечение добавлено.",
            id: result.insertId,
            units_available: unitsAvailable
        });
    });
});

// Изменение количества доступных единиц развлечения.
app.patch("/api/admin/entertainments/:id/quantity", authenticateToken, authorizeRoles("admin", "manager"), (req, res) => {
    const id = parsePositiveId(req.params.id);
    const rawQuantity = req.body?.units_available;
    const quantity = rawQuantity === "" || rawQuantity === null || rawQuantity === undefined
        ? NaN
        : Number(rawQuantity);

    if (!id) {
        return res.status(400).json({ message: "Некорректный ID развлечения." });
    }
    if (!Number.isInteger(quantity) || quantity < 0 || quantity > 100000) {
        return res.status(400).json({ message: "Количество должно быть целым числом от 0 до 100000." });
    }

    db.query(
        "UPDATE entertainments SET units_available = ? WHERE id = ?",
        [quantity, id],
        (err, result) => {
            if (err) {
                console.error("Ошибка изменения количества развлечения:", err);
                return res.status(500).json({ message: "Не удалось изменить количество развлечения." });
            }

            if (!result.affectedRows) {
                return db.query("SELECT id FROM entertainments WHERE id = ? LIMIT 1", [id], (checkErr, rows) => {
                    if (checkErr) {
                        return res.status(500).json({ message: "Не удалось проверить развлечение." });
                    }
                    if (!rows.length) {
                        return res.status(404).json({ message: "Развлечение не найдено." });
                    }
                    res.json({ message: "Количество обновлено.", units_available: quantity });
                });
            }

            res.json({ message: "Количество обновлено.", units_available: quantity });
        }
    );
});

app.delete("/api/admin/entertainments/:id", authenticateToken, authorizeRoles("admin", "manager"), (req, res) => {
    db.query("DELETE FROM entertainments WHERE id = ?", [req.params.id], (err, result) => {
        if (err) {
            if (err.code === 'ER_ROW_IS_REFERENCED_2') {
                return res.status(400).json({ message: "Нельзя удалить, так как есть брони на это развлечение" });
            }
            return res.status(500).json({ message: "Ошибка сервера" });
        }
        if (result.affectedRows === 0) return res.status(404).json({ message: "Развлечение не найдено" });
        res.json({ message: "Развлечение удалено" });
    });
});

app.listen(PORT, () => {
    console.log(`Сервер запущен: http://localhost:${PORT}`);
});