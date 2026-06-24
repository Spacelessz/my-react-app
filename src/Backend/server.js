const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 5000;

// Настройка промежуточного ПО (Middleware)
app.use(cors());
app.use(express.json());

let applications = [
    {
        id: 1,
        title: "Умное освещение улиц",
        description: "Автоматическая регулировка яркости фонарей в зависимости от трафика.",
        budget: "4500000",
        stage: "MVP",
        status: "На рассмотрении",
        createdAt: new Date()
    }
];

// GET-эндпоинт: Получить все заявки (для Модератора)
app.get('/api/applications', (req, res) => {
    res.json(applications);
});

// POST-эндпоинт: Создать новую заявку (для Заявителя)
app.post('/api/applications', (req, res) => {
    const { title, description, budget, stage } = req.body;

    if (!title || !description || !budget || !stage) {
        return res.status(400).json({ error: "Пожалуйста, заполните все обязательные поля" });
    }

    const newApplication = {
        id: applications.length + 1,
        title,
        description,
        budget,
        stage,
        status: "На рассмотрении",
        createdAt: new Date()
    };

    applications.push(newApplication);
    res.status(201).json({ message: "Заявка успешно создана!", application: newApplication });
});

// PATCH-эндпоинт: Изменить статус заявки (для Модератора)
app.patch('/api/applications/:id', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    const appIndex = applications.findIndex(item => item.id === parseInt(id));
    if (appIndex === -1) {
        return res.status(404).json({ error: "Заявка не найдена" });
    }

    applications[appIndex].status = status;
    res.json({ message: "Статус успешно обновлен", application: applications[appIndex] });
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`Сервер бэкенда успешно запущен на порту ${PORT}`);
});