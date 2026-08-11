# Fokus API — HD Photo

API sederhana buat memperbesar & mempertajam foto (upscale + sharpen), plus landing page yang bisa langsung dipakai buat testing/dokumentasi — mirip gaya Nexray API.

## Struktur

```
hd-photo-api/
├── server.js           # entry point Express
├── routes/hdPhoto.js   # logika endpoint /api/hd-photo
├── public/index.html   # landing page + demo try-it
└── package.json
```

## Jalanin di komputer sendiri

```bash
cd hd-photo-api
npm install
npm start
```

Buka `http://localhost:3000` — landing page-nya sekaligus bisa dipakai buat coba upload foto.

## Endpoint

**POST** `/api/hd-photo`

| Param | Tipe | Wajib | Keterangan |
|---|---|---|---|
| `image` | file (form-data) | Ya | Foto sumber (jpg/png/webp), maks 10MB |
| `scale` | query, number | Tidak | Faktor perbesaran 1.5–4 (default 2) |
| `sharp` | query, string | Tidak | `low` / `medium` / `high` (default medium) |

Respons: file JPEG langsung (bukan JSON).

Contoh:
```bash
curl -X POST "http://localhost:3000/api/hd-photo?scale=2&sharp=medium" \
  -F "image=@foto.jpg" \
  --output hasil.jpg
```

**GET** `/api/status` — cek server hidup atau nggak.

## Cara kerja upscale-nya

Endpoint ini pakai library [`sharp`](https://sharp.pixelplumbing.com/) — resize dengan kernel Lanczos3 (lebih halus dari resize biasa) lalu sharpen. Ini bukan AI super-resolution (nggak "menghalusinasi" detail baru kayak Real-ESRGAN atau layanan AI upscaler), tapi hasilnya cukup buat foto yang butuh diperbesar dan dipertajam secara cepat, gratis, tanpa API key eksternal.

Kalau ke depannya mau hasil setara AI super-resolution beneran, endpoint ini bisa diganti supaya manggil model/API upscaling (misal Real-ESRGAN yang di-hosting sendiri, atau layanan pihak ketiga) — tinggal ganti isi `routes/hdPhoto.js`, struktur endpoint & landing page-nya nggak perlu diubah.

## Deploy biar bisa diakses publik (kayak Nexray)

Pilih salah satu, semuanya ada free tier:

1. **Railway** (railway.app) — connect repo GitHub, auto-detect Node.js, deploy sekali klik.
2. **Render** (render.com) — buat "Web Service" baru, build command `npm install`, start command `npm start`.
3. **Vercel** — perlu sedikit penyesuaian (serverless function), lebih pas kalau endpoint-nya dipecah per file di folder `api/`.

Setelah di-deploy, ganti `domainkamu.com` di contoh dokumentasi (`public/index.html`) dengan domain aslinya.

## Nambah endpoint lain

Ikuti pola yang sama kayak `routes/hdPhoto.js`:
1. Bikin file baru di `routes/`, misal `routes/removeBg.js`.
2. Daftarin di `server.js`: `app.use('/api/remove-bg', require('./routes/removeBg'));`
3. Tambahin dokumentasinya di `public/index.html`.
