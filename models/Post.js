/**
 * Project name: AI blog Post generator
 * Author: Shahriar Muktadir
 * Description: This is the Post js file where posts will be handled
 * Date: 26.03.2026
 */

// Dependencies

const mongoose = require('mongoose');

// Making a post schema for providing the post details
const postSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true},
    content: { type: String, required: true },
    topic: { type: String, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref:'User', required: true }
}, {timestamps: true });

// Exports
module.exports = mongoose.model('Post', postSchema);