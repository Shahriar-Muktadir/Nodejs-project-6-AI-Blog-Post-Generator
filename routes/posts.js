/**
 * Project name: AI blog Post generator
 * Author: Shahriar Muktadir
 * Description: This is posts routing for handling AI routes
 * Date: 26.03.2026
 */

// dependencies
const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const { isLoggedIn } = require('../middlewares/authMiddleware');

// Checking if the user logged in
router.use(isLoggedIn);

// Get all posts for logged-in user
router.get('/', async (req, res) => {
    try {
        const posts = await Post.find({ user: req.session.userId }).sort({ createdAt: -1 });
        res.json(posts);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server Error' });
    }
});

// Create a new post
router.post('/', async (req, res) => {
    try {
        const { title, content, topic } = req.body;
        if (!title || !content || !topic) {
            return res.status(400).json({ error: 'title, content, topic are required' });
        }

        // Create new post
        const post = new Post({ title, content, topic, user: req.session.userId });
        await post.save();

        res.status(201).json(post);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Update a post only if owned by user
router.put('/:id', async (req, res) => {
    try {
        const post = await Post.findOne({ _id: req.params.id, user: req.session.userId });
        if (!post) return res.status(404).json({ error: 'Post not found' });
        const { title, content, topic } = req.body;
        if (title !== undefined) post.title = title;
        if (content !== undefined) {
            if (content.trim().length === 0) {
                return res.status(400).json({ error: 'Content cannot be empty' });
            }
            post.content = content;
        }
        if (topic !== undefined) post.topic = topic;
        await post.save();
        res.json(post);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Delete a post
router.delete('/:id', async (req, res) => {
    try {
        const result = await Post.findOneAndDelete({ _id: req.params.id, user: req.session.userId });
        if (!result) return res.status(404).json({ error: 'Post not found' });
        res.json({ message: 'Post deleted' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;