/**
 * Project name: AI blog Post generator
 * Author: Shahriar Muktadir
 * Description: This is Authentication routing for checking if the user is verified for this post generator to handle users
 * Date: 26.03.2026
 */

// dependencies
const express= require('express');
const router = express.Router();
const User = require('../models/User.js');

// Register a user
router.post('/register', async (req, res) => {
    try {
        const {username, email, password } = req.body;
        if(!username || !email || !password) {
            return res.status(400).json({error: 'All fields required'});
        }

    // check if the user already exist
    const existing = await User.findOne({ $or: [{username }, { email }]});
    if(existing) {
        return res.status(400).json({ error: 'Username or email already exists '});
    }

    // Create new user
    const user = new User({ username, email, password });
    await user.save();
    // Auto-login after registration
    req.session.userId = user._id;
    res.status(201).json({
        message: 'User created',
        user: { id: user._id, username, email }
         });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }

});

// Login
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        if(!username || !password ) {
             return res.status(400).json({error: 'Username and password required'});
        }
        const user = await User.findOne({ username });
        if(!user) {
            return res.status(401).json({ error: 'Invalid credentials'});
        }
        const isMatch = await user.comparePassword(password);
        if(!isMatch) {
            return res.status(401).json({ error: 'Invalid credentials'});
        }

        req.session.userId = user._id;
        res.json({
            message: 'Logged in',
            user: { id: user._id, username: user.username, email: user.email }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// logout
router.post('/logout', (req, res) => {
    req.session.destroy(err =>{
        if(err) return res.status(500).json({ error: 'Could not log out' });
        res.json({ message: 'Logged out'});
    });
});

// Get current user
router.get('/me', async(req,res) => {
    if(!req.session.userId) return res.status(401).json({error: 'Not logged in'});
    try {
        const user = await User.findById(req.session.userId).select('-password');
        res.json(user);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Exports
module.exports = router;