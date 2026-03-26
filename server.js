/**
 * Project name: AI blog Post generator
 * Author: Shahriar Muktadir
 * Description: This is a blog post generator app using other AI modules
 * Date: 26.03.2026
 */

// Dependencies
require('dotenv').config(); // dotenv হলো একটা package, যেটা .env ফাইল থেকে data নিয়ে process.env এ দেয়।
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const authRoutes = require('./routes/auth');
const aiRoutes = require('./routes/ai');
const postRoutes = require('./routes/posts');

// Module structure

const app = express();
const PORT = process.env.PORT || 5000;

//Mongo DB connection
mongoose.connect(process.env.MONGO_URI)
.then(() => { console.log('MongoDB Connected');})
.catch((err) => { console.log('MongoDB connection error: ',err)});

// Session middleware
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGO_URI}),
    cookie: {maxAge:1000 * 60 * 60 * 24 }
}));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// routes
app.use('/api/posts',postRoutes);
app.use('/api/ai',aiRoutes);
app.use('/api/auth', authRoutes);

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

