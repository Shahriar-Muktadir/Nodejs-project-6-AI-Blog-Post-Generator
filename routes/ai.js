/**
 * Project name: AI blog Post generator
 * Author: Shahriar Muktadir
 * Description: AI generation route using Pollinations.AI
 * Date: 26.03.2026
 */

const express = require('express');
const router = express.Router();
const { isLoggedIn } = require('../middlewares/authMiddleware');

router.use(isLoggedIn);

router.post('/generate', async (req, res) => {
    try {
        const { topic } = req.body;
        if (!topic) {
            return res.status(400).json({ error: 'Topic is required' });
        }

        // Craft a prompt that asks for the final output only
        const prompt = `Write a detailed blog post about ${topic}. Include an introduction, several key points, and a conclusion. Output only the blog post text, without any additional commentary or meta‑information.`;

        const url = `https://text.pollinations.ai/${encodeURIComponent(prompt)}`;
        console.log('Calling:', url);

        const response = await fetch(url);
        let rawText = await response.text();

        // Try to parse as JSON – if it is, extract the actual text
        let finalContent = rawText;
        try {
            const parsed = JSON.parse(rawText);
            if (parsed && typeof parsed === 'object') {
                // Look for the most likely field containing the answer
                if (parsed.content) finalContent = parsed.content;
                else if (parsed.message?.content) finalContent = parsed.message.content;
                else if (parsed.reasoning_content) finalContent = parsed.reasoning_content; // fallback
                else if (parsed.text) finalContent = parsed.text;
                else finalContent = JSON.stringify(parsed, null, 2);
            }
        } catch (e) {
            // Not JSON – use the raw text as is (it's already plain text)
        }

        // Optional: strip any remaining reasoning lines (if the AI still includes them)
        // Remove lines that start with "We need to", "The user wants", etc. – a simple heuristic
        const lines = finalContent.split('\n');
        const filtered = lines.filter(line => {
            const trimmed = line.trim();
            return !trimmed.startsWith('We need') &&
                   !trimmed.startsWith('The user wants') &&
                   !trimmed.startsWith('The developer instructions') &&
                   !trimmed.startsWith('Let’s produce') &&
                   !trimmed.startsWith('I’ll write');
        });
        if (filtered.length > 0) {
            finalContent = filtered.join('\n');
        }

        res.json({ content: finalContent });
    } catch (error) {
        console.error('AI generation error:', error);
        res.status(500).json({ error: 'Failed to generate content' });
    }
});

module.exports = router;