// server.js — HookGen backend
// This server does two jobs:
// 1. Serves the frontend (the public/ folder)
// 2. Handles AI requests so your API key is never exposed to users

require('dotenv').config();
const express = require('express');
// Uses Node's built-in fetch (Node 18+) instead of the node-fetch package,
// which was causing "Premature close" errors on some hosts.

const app = express();
app.use(express.json());
app.use(express.static('public'));

// Simple in-memory rate limit so free API quota lasts longer.
// (Resets when the server restarts — fine for starting out.)
const usage = {}; // { ip: { count, day } }
const FREE_LIMIT_PER_DAY = 5;

function checkLimit(ip) {
  const today = new Date().toDateString();
  if (!usage[ip] || usage[ip].day !== today) {
    usage[ip] = { count: 0, day: today };
  }
  usage[ip].count++;
  return usage[ip].count <= FREE_LIMIT_PER_DAY;
}

app.post('/api/generate', async (req, res) => {
  try {
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    if (!checkLimit(ip)) {
      return res.status(429).json({
        error: `Free limit reached (${FREE_LIMIT_PER_DAY}/day). Come back tomorrow or upgrade.`
      });
    }

    const { topic, platform, tone } = req.body;
    if (!topic || topic.trim().length === 0) {
      return res.status(400).json({ error: 'Please enter a topic.' });
    }

    const prompt = `You write viral hooks and captions for short-form video (${platform}).
Topic: "${topic}"
Tone: ${tone}

Give me exactly 5 options. Each should be one punchy line (under 15 words) designed to stop someone scrolling. Number them 1-5. No explanations, just the 5 lines.`;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'Server is not configured with an API key yet.' });
    }

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    const data = await geminiRes.json();

    if (!geminiRes.ok) {
      console.error('Gemini API error:', data);
      return res.status(500).json({ error: 'AI request failed. Check server logs.' });
    }

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response generated.';
    res.json({ result: text });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong. Try again.' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`HookGen running on port ${PORT}`));

