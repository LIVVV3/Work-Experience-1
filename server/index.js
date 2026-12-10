const path = require('path');
const express = require('express');
const { sendToSupport } = require('./support');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, '..', 'public'), { extensions: ['html'] }));

app.post('/contact', (req, res) => {
  const { website, form_loaded_at } = req.body;

  const currentTime = Date.now();
  const loadTime = parseInt(form_loaded_at, 10);
  const timeToSubmit = currentTime - loadTime;

  // Drop if the honeypot is filled or if submitted in under 3 seconds
  const isSpam = Boolean(website) || isNaN(loadTime) || timeToSubmit < 3000;
  console.log({ website, timeToSubmit, isSpam });
  if (isSpam) {
    return res.status(200).json({ ok: true });
  }

  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim();
  const message = (req.body.message || '').trim();

  if (!name || !email || !message) {
    return res.status(400).json({ ok: false, error: 'Please fill in your name, email and message.' });
  }

  sendToSupport({ name, email, message });
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Calico Media site running at http://localhost:${PORT}`);
});