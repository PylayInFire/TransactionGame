const express = require('express');
const bcrypt = require('bcrypt');
const { User, Leaderboard } = require('../models');

const router = express.Router();

router.post('/register', async (req, res) => {
    const { username, password } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({ username, password: hashedPassword });
        await Leaderboard.create({ user_id: user.id });
        res.status(201).json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const user = await User.findOne({ where: { username } });
        if (user && await bcrypt.compare(password, user.password)) {
            req.session.userId = user.id;
            req.session.save(err => {
                if (err) {
                    console.error('Помилка збереження сесії:', err);
                    return res.status(500).json({ error: 'Не вдалося зберегти сесію' });
                }
                res.status(200).json({ message: 'Успішний вхід' });
            });
        } else {
            res.status(401).json({ error: 'Неправильне ім\'я користувача або пароль' });
        }
    } catch (err) {
        console.error('Помилка входу:', err);
        res.status(500).json({ error: err.message });
    }
});

router.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.status(200).json({ message: 'Успішний вихід' });
    });
});

router.get('/leaderboard', async (req, res) => {
    try {
        const leaderboard = await Leaderboard.findAll({
            include: [{ model: User, attributes: ['username'] }],
            order: [['total_wins', 'DESC']]
        });
        res.status(200).json(leaderboard);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
