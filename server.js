const express = require('express');
const cors = require('cors');
const path = require('path');
const hdPhotoRoute = require('./routes/hdPhoto');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// Endpoint utama
app.use('/api/hd-photo', hdPhotoRoute);

// Health check, biar gampang dicek kalau udah di-deploy
app.get('/api/status', (req, res) => {
  res.json({ status: 'ok', service: 'hd-photo-api', time: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`HD Photo API jalan di http://localhost:${PORT}`);
});
