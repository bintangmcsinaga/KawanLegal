# Kawan Legal — Legal Technology Platform

Platform layanan hukum digital (Web Application) yang dibangun berdasarkan `PRD-Kawan-Legal.md` (Phase 1 + Phase 2 Full MVP) dengan pendekatan **Editorial Legal-Tech** dan arsitektur **modular monolith**.

## Arsitektur & Stack

- **Frontend:** React + Vite (JavaScript), Tailwind CSS v4, React Router v7, Axios, Lucide Icons
- **Backend:** Node.js + Express.js (JavaScript), Mongoose (MongoDB), JWT + Refresh Token, Multer (penyimpanan lokal terpisah `uploads/public` dan `uploads/private` dengan signed URL)
- **Database:** MongoDB 7
- **Deployment & CI:** Docker Compose (3 service terpisah: `frontend`, `backend`, `mongodb`) + GitHub Actions CI

## Menjalankan Proyek

### Opsi 1 — Docker Compose (Direkomendasikan)

```bash
docker compose up -d --build
# Isi seed data awal (Admin, Advokat, Customer, Layanan, Artikel, FAQ, Testimoni)
docker compose exec backend npm run seed
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api/health`

### Opsi 2 — Pengembangan Lokal

1. Jalankan MongoDB (misalnya via Docker: `docker compose up -d mongodb`).
2. Jalankan Backend:
   ```bash
   cd backend
   npm install
   cp .env.example .env
   npm run seed
   npm run dev
   ```
3. Jalankan Frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## Akun Pengujian (Hasil `npm run seed`)

| Role | Email | Kata Sandi |
| --- | --- | --- |
| Administrator | `admin@kawanlegal.id` | `Admin123!` |
| Customer | `budi.santoso@email.com` | `Customer123!` |
| Lawyer (Terverifikasi) | `hendra.wijaya@kawanlegal.id` | `Lawyer123!` |
| Lawyer (Menunggu Verifikasi) | `rizky.hidayat@kawanlegal.id` | `Lawyer123!` |

## Catatan Keamanan & Storage

- File publik (Media Library, foto profil) disimpan di `backend/uploads/public`.
- Dokumen sensitif (dokumen konsultasi/booking, dokumen verifikasi KTPA/BAS pengacara) disimpan di `backend/uploads/private` dan **tidak** diakses secara statis; pengunduhan memerlukan signed URL (`GET /api/documents/:id/signed-url`) berbatas waktu dengan validasi kepemilikan/otorisasi.
- Pembayaran menggunakan alur konfirmasi lokal + idempotency key + pembuatan invoice otomatis (siap disambungkan ke payment gateway di fase berikutnya).
