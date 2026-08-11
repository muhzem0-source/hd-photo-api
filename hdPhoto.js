const express = require('express');
const multer = require('multer');
const sharp = require('sharp');

const router = express.Router();

// Simpan file di memory dulu (nggak nulis ke disk), max 10MB
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('File harus berupa gambar (jpg/png/webp).'));
    }
    cb(null, true);
  },
});

/**
 * POST /api/hd-photo
 * form-data:
 *   image  -> file gambar (wajib)
 * query params (opsional):
 *   scale  -> 1.5 - 4   (default 2)   -> seberapa besar perbesaran
 *   sharp  -> low | medium | high (default medium) -> tingkat ketajaman
 */
router.post('/', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Belum ada file "image" yang dikirim.' });
    }

    const scale = Math.min(Math.max(parseFloat(req.query.scale) || 2, 1.5), 4);
    const level = ['low', 'medium', 'high'].includes(req.query.sharp) ? req.query.sharp : 'medium';

    const sharpenPreset = {
      low: { sigma: 1, m1: 0.5, m2: 0.2 },
      medium: { sigma: 1.3, m1: 1, m2: 0.4 },
      high: { sigma: 1.6, m1: 1.6, m2: 0.7 },
    }[level];

    const meta = await sharp(req.file.buffer).metadata();
    const targetWidth = Math.round((meta.width || 800) * scale);

    const outputBuffer = await sharp(req.file.buffer)
      .resize({ width: targetWidth, kernel: sharp.kernel.lanczos3 })
      .sharpen(sharpenPreset)
      .modulate({ saturation: 1.05 })
      .jpeg({ quality: 92 })
      .toBuffer();

    res.set('Content-Type', 'image/jpeg');
    res.send(outputBuffer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Gagal memproses gambar.' });
  }
});

module.exports = router;
