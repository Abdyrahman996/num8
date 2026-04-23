const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const auth = require('../middleware/auth');
const checkRole = require('../middleware/checkrole');


router.get('/', async (req, res) => {
    const posts = await Post.find().populate('author', 'username');
    res.json(posts);
});

router.post('/', auth, async (req, res) => {
    const newPost = new Post({
        title: req.body.title,
        content: req.body.content,
        author: req.user.id
    });
    await newPost.save();
    res.status(201).json(newPost);
});

router.put('/:id', [auth, checkRole], async (req, res) => {
    const updatedPost = await Post.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedPost);
});

router.delete('/:id', [auth, checkRole], async (req, res) => {
    await Post.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Пост удален' });
});

module.exports = router;