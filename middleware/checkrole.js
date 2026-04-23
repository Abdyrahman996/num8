const Post = require('../models/Post');

module.exports = async (req, res, next) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ msg: 'Пост не найден' });

        // Если это админ ИЛИ id пользователя совпадает с id автора поста
        if (req.user.role === 'admin' || post.author.toString() === req.user.id) {
            next();
        } else {
            res.status(403).json({ msg: 'У вас нет прав на редактирование/удаление этого поста' });
        }
    } catch (err) {
        res.status(500).json({ msg: 'Ошибка сервера' });
    }
};