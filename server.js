require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');

const authRoutes = require('./routes/authRoutes');
const Post = require('./models/Post');
const { auth, isOwnerOrAdmin } = require('./middleware/auth');

const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URI);

// Подключаем маршруты авторизации
app.use('/auth', authRoutes);

// --- CRUD ПОСТОВ ---

// READ: Доступно всем без middleware
app.get('/posts', async (req, res) => {
    const posts = await Post.find().populate('authorId', 'username');
    res.json(posts);
});

// CREATE: Только авторизованный (auth)
app.post('/posts', auth, async (req, res) => {
    const newPost = new Post({
        title: req.body.title,
        content: req.body.content,
        authorId: req.user.id
    });
    await newPost.save();
    res.json(newPost);
});

// UPDATE: Владелец или Админ (auth + isOwnerOrAdmin)
app.put('/posts/:id', [auth, isOwnerOrAdmin], async (req, res) => {
    const updated = await Post.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
});

// DELETE: Владелец или Админ
app.delete('/posts/:id', [auth, isOwnerOrAdmin], async (req, res) => {
    await Post.findByIdAndDelete(req.params.id);
    res.json({ message: "Пост удален" });
});

app.listen(5000, () => console.log('Сервер: http://localhost:5000'));