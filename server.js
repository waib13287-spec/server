require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

// ==========================================
// 1. Server အလုပ်လုပ်မလုပ် စစ်ဆေးရန် (Health Check)
// ==========================================
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    message: 'Social Boost Server is running smoothly!'
  });
});

// ==========================================
// 2. SMM Panel (SocialBoostMm) API ချိတ်ဆက်ရန်
// ==========================================
app.post('/api/smm/order', async (req, res) => {
  try {
    const { service, link, quantity } = req.body;
    const SMM_API_URL = process.env.SMM_API_URL || 'https://socialboostmm.com/api/v2';
    const SMM_API_KEY = process.env.SMM_API_KEY;

    if (!SMM_API_KEY) {
      return res.status(500).json({ error: 'SMM_API_KEY is not configured on server.' });
    }

    const params = new URLSearchParams({
      key: SMM_API_KEY,
      action: 'add',
      service: service,
      link: link,
      quantity: quantity
    });

    const response = await fetch(SMM_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString()
    });

    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// 3. Gemini AI (Auto Script / Translate) ချိတ်ဆက်ရန်
// ==========================================
app.post('/api/ai/generate', async (req, res) => {
  try {
    const { prompt } = req.body;
    const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

    if (!GEMINI_API_KEY) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not configured on server.' });
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    });

    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// 4. Admin Password စစ်ဆေးရန်
// ==========================================
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

  if (!ADMIN_PASSWORD) {
    return res.status(500).json({ error: 'ADMIN_PASSWORD is not set on server.' });
  }

  if (password === ADMIN_PASSWORD) {
    return res.json({ success: true, message: 'Login successful!' });
  } else {
    return res.status(401).json({ success: false, message: 'Wrong password!' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
