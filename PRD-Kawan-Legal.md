# Product Requirements Document (PRD) --- Kawan Legal

**Versi:** 1.0\
**Jenis Produk:** Legal Technology Platform\
**Platform:** Web Application\
**Bahasa Utama:** Bahasa Indonesia

## 1. Product Overview

Kawan Legal adalah platform layanan hukum digital yang menghubungkan
masyarakat dengan advokat atau pengacara profesional. Pengguna dapat
mencari pengacara, melihat profil dan portofolio, mengajukan konsultasi
hukum, serta memesan jasa atau pendampingan hukum.

Platform terdiri dari tiga area utama: 1. **Public Website** ---
informasi layanan, direktori pengacara, profil profesional, dan edukasi
hukum. 2. **Legal Service Platform** --- konsultasi, booking jasa
pengacara, pembayaran, komunikasi, dan pemantauan layanan. 3. **Admin
CMS** --- pengelolaan konten, pengacara, pengguna, layanan, transaksi,
dan operasional platform.

### 1.1 Product Vision

Menjadi platform layanan hukum digital yang memudahkan masyarakat
mendapatkan akses terhadap bantuan hukum melalui pengacara profesional
dengan proses yang transparan, informatif, dan mudah digunakan.

### 1.2 Product Goals

-   Mempermudah masyarakat menemukan pengacara sesuai kebutuhan hukum.
-   Menyediakan layanan konsultasi hukum secara online.
-   Memungkinkan pengguna memesan jasa pengacara secara digital.
-   Membangun kepercayaan melalui profil, portofolio, spesialisasi, dan
    pengalaman pengacara.
-   Menyediakan CMS terpusat untuk pengelolaan website.
-   Membantu pengacara mengelola profil, konsultasi, jadwal, dan
    pesanan.

## 2. User Roles & Permissions

  -----------------------------------------------------------------------
  Role                    Deskripsi               Hak akses utama
  ----------------------- ----------------------- -----------------------
  Guest                   Pengunjung tanpa akun   Melihat konten, mencari
                                                  pengacara, membaca
                                                  artikel

  Customer                Pengguna terdaftar      Konsultasi, booking,
                                                  pembayaran, dokumen,
                                                  ulasan

  Lawyer                  Advokat/pengacara       Profil, portofolio,
                          terdaftar               jadwal, konsultasi,
                                                  pesanan

  Administrator           Pengelola platform      CMS, verifikasi,
                                                  pengguna, layanan,
                                                  transaksi, laporan
  -----------------------------------------------------------------------

### 2.1 Guest

-   Mengakses homepage, layanan, direktori pengacara, artikel, FAQ, dan
    kontak.
-   Melihat detail profil dan portofolio pengacara.
-   Mencari pengacara berdasarkan nama atau spesialisasi.
-   Melakukan registrasi dan login.

### 2.2 Customer

-   Mengelola profil pribadi.
-   Mencari dan memilih pengacara.
-   Mengajukan konsultasi dan booking jasa hukum.
-   Mengunggah dokumen pendukung.
-   Melakukan pembayaran dan melihat invoice.
-   Melihat status serta riwayat layanan.
-   Memberikan ulasan setelah layanan selesai.
-   Mengajukan pembatalan atau pengaduan sesuai kebijakan.

### 2.3 Lawyer

-   Mengelola profil profesional, spesialisasi, pendidikan, dan
    pengalaman.
-   Mengelola portofolio.
-   Mengatur tarif dan jadwal ketersediaan.
-   Menerima atau menolak permintaan konsultasi.
-   Meninjau permintaan jasa dan mengirim penawaran.
-   Memperbarui progres pekerjaan.
-   Melihat riwayat klien dan layanan.

### 2.4 Administrator

-   Mengelola konten dan halaman publik.
-   Memverifikasi pengacara dan dokumen profesional.
-   Mengelola pengguna, layanan, konsultasi, booking, transaksi, dan
    ulasan.
-   Mengelola banner, FAQ, artikel, testimonial, dan media.
-   Melihat laporan dan audit aktivitas.
-   Mengatur konfigurasi website.

## 3. Sitemap

``` text
KAWAN LEGAL
├── PUBLIC WEBSITE
│   ├── Home
│   ├── Tentang Kami
│   ├── Layanan Hukum
│   ├── Cari Pengacara
│   │   ├── Direktori Pengacara
│   │   └── Detail Pengacara
│   ├── Artikel & Edukasi Hukum
│   │   ├── Kategori Artikel
│   │   └── Detail Artikel
│   ├── FAQ
│   ├── Kontak
│   ├── Login
│   └── Register
├── CUSTOMER DASHBOARD
│   ├── Overview
│   ├── Konsultasi Saya
│   ├── Pemesanan Pengacara
│   ├── Riwayat Transaksi
│   ├── Dokumen Saya
│   ├── Notifikasi
│   └── Pengaturan Akun
├── LAWYER DASHBOARD
│   ├── Overview
│   ├── Profil Profesional
│   ├── Portofolio
│   ├── Spesialisasi
│   ├── Jadwal
│   ├── Permintaan Konsultasi
│   ├── Pesanan Layanan
│   ├── Riwayat Klien
│   └── Pengaturan Akun
└── ADMIN CMS
    ├── Dashboard
    ├── Content Management
    ├── Lawyer Management
    ├── User Management
    ├── Service Management
    ├── Consultation Management
    ├── Booking Management
    ├── Transaction Management
    ├── Review Management
    ├── Media Library
    ├── Reports & Analytics
    ├── Admin Management
    └── Website Settings
```

## 4. Public Website Requirements

### 4.1 Homepage

Homepage memperkenalkan Kawan Legal dan mengarahkan pengunjung ke
layanan utama.

  Section            Deskripsi
  ------------------ -------------------------------------------------------------
  Navigation         Logo, menu, login, dan CTA konsultasi
  Hero               Headline, deskripsi, CTA konsultasi dan pencarian pengacara
  Legal Services     Kategori layanan hukum
  Featured Lawyers   Pengacara pilihan yang telah diverifikasi
  How It Works       Tahapan menggunakan platform
  Why Kawan Legal    Keunggulan dan nilai layanan
  Legal Articles     Artikel edukasi terbaru
  Testimonials       Testimoni pengguna yang sah
  FAQ                Pertanyaan umum
  Footer             Kontak, informasi perusahaan, kebijakan, dan navigasi

Contoh headline: **"Setiap Masalah Hukum Punya Jalan Keluar."**

Deskripsi: "Temukan bantuan hukum yang tepat bersama pengacara
profesional. Konsultasikan kebutuhan Anda dan dapatkan pendampingan
hukum melalui Kawan Legal."

CTA: - Konsultasi Sekarang - Temukan Pengacara

Konten homepage harus dapat dikelola melalui CMS. Admin dapat memilih
pengacara unggulan, artikel unggulan, dan section yang ditampilkan.

### 4.2 Direktori Pengacara

Fitur: - Daftar pengacara yang telah diverifikasi dan dipublikasikan. -
Pencarian berdasarkan nama. - Filter spesialisasi, wilayah praktik,
tarif, dan ketersediaan. - Sorting berdasarkan relevansi. - Pagination.

Informasi pada kartu pengacara: - Foto dan nama lengkap. - Gelar
profesional. - Spesialisasi. - Pengalaman praktik. - Lokasi praktik. -
Tarif konsultasi mulai dari. - Status ketersediaan. - Tombol "Lihat
Profil".

### 4.3 Detail Profil Pengacara

Informasi profil: \| Field \| Deskripsi \| \|---\|---\| \| Profile Photo
\| Foto profesional \| \| Full Name \| Nama lengkap \| \| Professional
Title \| Gelar profesional \| \| Biography \| Deskripsi profesional \|
\| Specialization \| Bidang spesialisasi \| \| Experience \| Lama
pengalaman praktik \| \| Education \| Riwayat pendidikan \| \|
Organization \| Organisasi/asosiasi profesi \| \| License Information \|
Informasi izin dan verifikasi profesi \| \| Practice Location \| Wilayah
praktik \| \| Consultation Fee \| Tarif konsultasi \| \| Availability \|
Jadwal ketersediaan \| \| Portfolio \| Pengalaman dan rekam profesional
\| \| Reviews \| Ulasan klien terverifikasi \|

Portofolio dapat berisi: - Pengalaman menangani perkara. - Bidang hukum
yang pernah ditangani. - Pengalaman pendampingan perusahaan. -
Pengalaman litigasi dan nonlitigasi. - Seminar atau kegiatan
profesional. - Publikasi ilmiah atau artikel hukum. - Sertifikasi dan
pelatihan.

Setiap item portofolio memiliki judul, kategori, deskripsi, tahun,
dokumentasi pendukung (opsional), dan status publikasi.

**Persyaratan privasi:** Portofolio tidak boleh mengungkap identitas
klien, informasi rahasia, atau dokumen perkara tanpa dasar dan
persetujuan yang sah. Klaim pengalaman harus dapat diverifikasi oleh
administrator.

CTA: - Konsultasi dengan Pengacara Ini. - Pesan Jasa Pengacara.

### 4.4 Layanan Hukum

Kategori awal: \| Kategori \| Contoh ruang lingkup \| \|---\|---\| \|
Hukum Perdata \| Sengketa perdata, perjanjian, wanprestasi \| \| Hukum
Pidana \| Konsultasi dan pendampingan perkara pidana \| \| Hukum
Keluarga \| Perceraian, hak asuh anak, warisan \| \| Hukum Bisnis \|
Pendirian usaha, kontrak, legalitas perusahaan \| \| Hukum
Ketenagakerjaan \| Perselisihan hubungan industrial \| \| Hukum
Pertanahan \| Sengketa tanah dan dokumen kepemilikan \| \| Kekayaan
Intelektual \| Merek, hak cipta, paten \| \| Hukum Administrasi Negara
\| Permasalahan administrasi pemerintahan \|

Setiap layanan memiliki nama, deskripsi, ruang lingkup, persyaratan
dokumen, estimasi proses (jika dapat ditentukan), kisaran biaya atau
mekanisme penawaran, serta daftar pengacara terkait. Kategori dan
layanan dapat dikelola melalui CMS.

### 4.5 Artikel & Edukasi Hukum

Fitur: - Daftar, kategori, dan pencarian artikel. - Artikel populer dan
terbaru. - Related articles dan fitur berbagi.

Setiap artikel memiliki judul, slug, thumbnail, penulis, kategori, isi,
meta title, meta description, tanggal publikasi, dan status
draft/published.

Kategori awal: Hukum Perdata, Hukum Pidana, Hukum Bisnis, Hukum
Keluarga, serta Tips & Edukasi Hukum.

## 5. Consultation System

### 5.1 Jenis Konsultasi

  Jenis                    Deskripsi
  ------------------------ ------------------------------------
  Chat Consultation        Konsultasi melalui pesan teks
  Video Consultation       Konsultasi melalui video call
  Phone Consultation       Konsultasi melalui panggilan suara
  In-person Consultation   Konsultasi secara langsung

Jenis konsultasi dapat diaktifkan atau dinonaktifkan oleh admin.

### 5.2 Consultation Workflow

``` text
Customer
  → Pilih Pengacara
  → Pilih Jenis Konsultasi
  → Pilih Jadwal
  → Isi Permasalahan Hukum
  → Upload Dokumen (Opsional)
  → Konfirmasi Biaya
  → Pembayaran
  → Konfirmasi Pengacara
  → Konsultasi Berlangsung
  → Konsultasi Selesai
  → Review
```

### 5.3 Fitur Konsultasi

**Customer** - Membuat permintaan konsultasi. - Menentukan kategori
masalah dan menjelaskan kronologi. - Mengunggah dokumen. - Memilih
jadwal. - Melakukan pembayaran. - Melihat status dan riwayat
konsultasi. - Mengakses ruang konsultasi.

**Lawyer** - Melihat permintaan konsultasi. - Menerima atau menolak
permintaan. - Mengajukan perubahan jadwal. - Mengakses informasi perkara
yang diperlukan. - Mengirim pesan dan menyelesaikan konsultasi.

**Admin** - Melihat dan memantau konsultasi. - Memantau status dan
pembayaran. - Menangani pengaduan serta kebutuhan operasional.

### 5.4 Consultation Status

  Status                 Keterangan
  ---------------------- -------------------------------
  Pending Payment        Menunggu pembayaran
  Waiting Confirmation   Menunggu konfirmasi pengacara
  Confirmed              Konsultasi dikonfirmasi
  Rescheduling           Perubahan jadwal
  In Progress            Konsultasi berlangsung
  Completed              Konsultasi selesai
  Rejected               Ditolak pengacara
  Cancelled              Dibatalkan
  Refunded               Dana dikembalikan

Kebijakan pembatalan dan pengembalian dana harus ditampilkan secara
jelas sebelum pembayaran.

## 6. Lawyer Booking System

Booking digunakan ketika pengguna membutuhkan jasa atau pendampingan
pengacara, misalnya: - Jasa pengacara untuk perceraian. - Pendampingan
perkara pidana. - Penyusunan kontrak bisnis. - Pendampingan sengketa
tanah. - Penyelesaian sengketa perusahaan. - Pendampingan hukum di
pengadilan.

### 6.1 Booking Workflow

``` text
Customer
  → Pilih Pengacara atau Layanan
  → Isi Detail Kebutuhan Hukum
  → Upload Dokumen
  → Submit Booking Request
  → Pengacara Melakukan Review Awal
  → Pengacara Memberikan Penawaran
  → Customer Menyetujui Penawaran
  → Pembayaran / DP
  → Perjanjian Kerja Sama
  → Layanan Dimulai
  → Progress Monitoring
  → Layanan Selesai
```

### 6.2 Fitur Booking

**Customer** - Mengajukan kebutuhan jasa hukum. - Memilih pengacara dan
mengirim dokumen. - Menerima estimasi biaya. - Menyetujui atau menolak
penawaran. - Melakukan pembayaran. - Memantau progres dan riwayat
layanan.

**Lawyer** - Menerima dan meninjau permintaan. - Memberikan penawaran
harga. - Menentukan ruang lingkup dan timeline pekerjaan. - Memperbarui
progres. - Mengunggah hasil pekerjaan atau dokumen. - Menyelesaikan
layanan.

### 6.3 Booking Status

  Status             Keterangan
  ------------------ --------------------------------
  Submitted          Permintaan dikirim
  Under Review       Sedang ditinjau
  Need Information   Membutuhkan informasi tambahan
  Proposal Sent      Penawaran dikirim
  Negotiation        Negosiasi
  Waiting Payment    Menunggu pembayaran
  Agreement          Kesepakatan tercapai
  In Progress        Pekerjaan berlangsung
  Completed          Pekerjaan selesai
  Rejected           Permintaan ditolak
  Cancelled          Dibatalkan

Booking tidak otomatis membentuk hubungan kuasa hukum. Ruang lingkup
pekerjaan, biaya, konflik kepentingan, dan persetujuan klien harus
diklarifikasi sebelum pekerjaan dimulai. Perjanjian jasa dan surat
kuasa, jika diperlukan, ditangani terpisah sesuai ketentuan yang
berlaku.

## 7. Customer Dashboard

### 7.1 Overview

Menampilkan total konsultasi, konsultasi aktif, total pemesanan, pesanan
aktif, transaksi terbaru, dan jadwal konsultasi terdekat.

### 7.2 Consultation Management

Pengguna dapat melihat daftar dan detail konsultasi, jadwal, informasi
pengacara, status pembayaran, riwayat percakapan, serta dokumen terkait.

### 7.3 Booking Management

Pengguna dapat melihat daftar pemesanan, penawaran, menyetujui
penawaran, memantau progres, dan mengakses dokumen pekerjaan.

### 7.4 Transaction History

Informasi transaksi meliputi Transaction ID, jenis layanan, nama
pengacara, tanggal, nominal, metode pembayaran, status, dan invoice.

### 7.5 Document Management

Pengguna dapat mengunggah, mengunduh, melihat pratinjau, dan
mengelompokkan dokumen berdasarkan konsultasi atau booking. Dokumen
hanya dapat diakses pihak yang berwenang.

## 8. Lawyer Dashboard

### 8.1 Overview

Menampilkan total konsultasi, konsultasi menunggu konfirmasi, konsultasi
aktif, booking masuk, booking aktif, pendapatan, dan jadwal terdekat.

### 8.2 Profile Management

Pengacara dapat mengelola nama, foto, biografi, pendidikan, pengalaman,
spesialisasi, organisasi profesi, informasi izin praktik, lokasi
praktik, dan tarif konsultasi. Perubahan informasi penting dapat
memerlukan persetujuan admin.

### 8.3 Portfolio Management

Pengacara dapat menambah, mengedit, menghapus, mengurutkan, mengunggah
dokumentasi, dan mengatur status publikasi portofolio.

### 8.4 Schedule Management

Pengacara dapat mengatur hari dan jam kerja, durasi konsultasi, waktu
istirahat, tanggal tidak tersedia, serta melihat jadwal booking. Sistem
harus mencegah double booking.

## 9. Admin CMS

CMS harus memungkinkan administrator mengelola informasi publik dan
operasional tanpa mengubah source code.

### 9.1 CMS Dashboard

  Widget                 Informasi
  ---------------------- -------------------------------
  Total Users            Jumlah pengguna terdaftar
  Total Lawyers          Jumlah pengacara
  Pending Verification   Pengacara menunggu verifikasi
  Total Consultations    Total konsultasi
  Active Consultations   Konsultasi berlangsung
  Total Bookings         Total pemesanan
  Revenue                Ringkasan pendapatan
  Recent Transactions    Transaksi terbaru
  Recent Activities      Aktivitas terbaru

### 9.2 Content Management

  Modul          Fitur
  -------------- ------------------------------
  Homepage       Mengatur section homepage
  Pages          Membuat halaman statis
  Articles       Membuat dan mengedit artikel
  Categories     Mengelola kategori artikel
  FAQ            Mengelola pertanyaan
  Testimonials   Mengelola testimoni
  Banners        Mengelola banner
  Navigation     Mengelola menu
  Footer         Mengelola informasi footer

**Page Builder:** Gunakan predefined content blocks. Admin dapat
menambah, menghapus, mengurutkan, mengedit judul/deskripsi, mengunggah
gambar, mengatur CTA, serta menampilkan atau menyembunyikan section.
Hindari page builder bebas untuk MVP agar konsistensi desain terjaga.

### 9.3 Lawyer Management

-   Melihat, menambah, dan mengedit data pengacara.
-   Meninjau dokumen verifikasi.
-   Menyetujui atau menolak pendaftaran.
-   Menonaktifkan akun.
-   Mengatur pengacara unggulan.
-   Mengatur status publikasi profil.

Alur verifikasi:

``` text
Lawyer Registration
  → Submit Professional Documents
  → Admin Review
  → Approved / Rejected
  → Profile Published (jika disetujui)
```

Persyaratan dokumen ditentukan berdasarkan kategori profesi dan
ketentuan yang berlaku.

### 9.4 Service Management

Admin dapat membuat, mengedit, mengarsipkan layanan, mengatur kategori,
deskripsi, harga tetap atau rentang harga, pengacara penyedia, dan
status layanan.

### 9.5 Consultation Management

Admin dapat melihat konsultasi, detail permintaan, jadwal, status,
pembayaran, pembatalan, dan pengaduan. Akses terhadap isi komunikasi dan
dokumen harus dibatasi berdasarkan kebutuhan operasional serta dicatat
dalam audit log.

### 9.6 Booking Management

Admin dapat melihat booking, penawaran, pembayaran, progres layanan,
pembatalan, dan komplain.

### 9.7 Transaction Management

Fitur meliputi daftar dan detail transaksi, status pembayaran, refund
management, invoice, rekap pendapatan, serta filter tanggal.

### 9.8 Review Management

Admin dapat melihat, memoderasi, menyembunyikan ulasan yang melanggar
kebijakan, menangani laporan, dan memilih testimonial untuk homepage.
Ulasan hanya dapat berasal dari pengguna yang benar-benar menyelesaikan
layanan.

### 9.9 Media Library

Fitur upload, preview, rename, delete, search, filter tipe file, dan
informasi ukuran. Dokumen perkara serta dokumen identitas pengacara
tidak boleh disimpan sebagai aset publik.

### 9.10 Website Settings

Pengaturan nama website, logo, favicon, kontak, tautan media sosial,
email, SEO default, analytics, payment configuration, dan maintenance
mode.

## 10. Notification System

  Event                   Customer     Lawyer             Admin
  ----------------------- ------------ ------------------ ------------
  Consultation Request    Konfirmasi   Permintaan masuk   Notifikasi
  Consultation Accepted   Notifikasi   ---                ---
  Consultation Rejected   Notifikasi   ---                ---
  Payment Success         Notifikasi   Notifikasi         Notifikasi
  New Booking             Konfirmasi   Permintaan masuk   Notifikasi
  Proposal Sent           Notifikasi   ---                ---
  Booking Progress        Notifikasi   ---                ---
  Booking Completed       Notifikasi   Notifikasi         ---
  New Review              ---          Notifikasi         ---

Channel notifikasi: in-app notification dan email untuk MVP; WhatsApp
dapat ditambahkan pada fase berikutnya.

## 11. Payment System

Metode pembayaran yang dapat dipertimbangkan: - Virtual Account. -
QRIS. - E-wallet. - Transfer bank.

Persyaratan: 1. Customer dapat membayar melalui metode yang tersedia. 2.
Sistem menerima callback dari payment gateway. 3. Status transaksi
diperbarui otomatis. 4. Sistem menghasilkan invoice. 5. Admin dapat
melihat transaksi. 6. Refund diproses sesuai kebijakan. 7. Setiap
transaksi memiliki ID unik. 8. Sistem mencegah pemrosesan pembayaran
ganda.

Model bisnis: - Konsultasi menggunakan tarif yang ditetapkan pengacara
atau platform. - Jasa pengacara menggunakan penawaran berdasarkan
kebutuhan perkara. - Platform fee dapat diterapkan dengan transparan.

## 12. UI/UX Style Rules --- Anti AI Slop

### 12.1 Design Direction

**Editorial Legal-Tech.** Kawan Legal harus terlihat seperti platform
layanan profesional yang kredibel, bukan template startup AI, dashboard
SaaS generik, atau landing page hasil generator.

Prinsip: 1. **Trust:** Informasi dan layanan harus terasa dapat
dipercaya. 2. **Clarity:** Informasi hukum mudah dipahami. 3.
**Professionalism:** Tampilan merepresentasikan profesionalisme dunia
hukum.

### 12.2 Color System

  Token            Warna       Penggunaan
  ---------------- ----------- ---------------------------
  Primary          `#183B36`   Navigasi dan tombol utama
  Primary Dark     `#102B27`   Footer dan section gelap
  Secondary        `#C6A46A`   Aksen
  Background       `#F7F6F2`   Background utama
  Surface          `#FFFFFF`   Card dan modal
  Text Primary     `#252B29`   Heading dan isi
  Text Secondary   `#747B77`   Informasi tambahan
  Border           `#E5E5DF`   Border dan divider
  Success          `#367B58`   Status berhasil
  Warning          `#B98538`   Status menunggu
  Danger           `#B94B45`   Error dan pembatalan

Aturan warna: - Jangan menggunakan gradient sebagai dekorasi utama. -
Warna emas hanya sebagai aksen. - Batasi jumlah warna. - Jangan memberi
warna berbeda pada setiap section tanpa alasan. - Pastikan kontras teks
memenuhi standar aksesibilitas.

### 12.3 Typography

  Penggunaan   Font
  ------------ -------
  Heading      Lora
  Body         Inter
  Button       Inter
  Dashboard    Inter

Panduan: - Heading proporsional dan memiliki hierarki jelas. - Body text
mudah dibaca dengan line-height yang cukup. - Hindari terlalu banyak
variasi font weight. - H1 desktop sekitar 48--60px; H2 36--42px; H3
24--28px; body 15--17px; caption 12--14px. - Sesuaikan ukuran untuk
layar mobile.

### 12.4 Layout Rules

**Public Website** - Maximum content width sekitar 1200--1280px. -
Gunakan whitespace konsisten. - Jangan memenuhi seluruh layar dengan
card. - Gunakan grid hanya untuk koleksi konten. - Jaga hierarki visual
setiap section. - Hindari dekorasi yang tidak memiliki fungsi.

**Dashboard** - Sidebar permanen pada desktop. - Navigasi ringkas pada
mobile. - Gunakan tabel untuk data administratif. - Card hanya untuk
metrik ringkas. - Prioritaskan keterbacaan. - Gunakan modal untuk
tindakan kontekstual, bukan semua aktivitas.

### 12.5 Component Rules

Standarkan Button, Input, Select, Textarea, Search, Dropdown, Modal,
Dialog, Tabs, Badge, Table, Pagination, Breadcrumb, Toast, File Upload,
Date Picker, Lawyer Card, Service Card, Article Card, dan Profile
Header.

Semua komponen harus menggunakan design token yang konsisten.

### 12.6 Anti AI Slop Restrictions

  -----------------------------------------------------------------------
  Hindari                             Gunakan
  ----------------------------------- -----------------------------------
  Gradient ungu-biru generik          Warna solid terkontrol

  Glassmorphism berlebihan            Surface sederhana

  Rounded card pada semua elemen      Radius sesuai fungsi

  Emoji sebagai ikon navigasi         SVG icon

  Shadow besar di setiap card         Border tipis

  Semua section berbentuk card        Layout editorial

  Headline startup generik            Headline spesifik dan relevan

  Ilustrasi AI generik                Fotografi profesional atau aset
                                      autentik

  Dashboard dengan terlalu banyak     Data yang benar-benar dibutuhkan
  grafik                              

  Animasi pada setiap elemen          Micro-interaction seperlunya

  Avatar dan statistik palsu          Data aktual

  Testimonial fiktif                  Testimonial terverifikasi
  -----------------------------------------------------------------------

### 12.7 Photography Direction

Gunakan foto profesional pengacara, ruang konsultasi, kegiatan
profesional, kantor hukum, dan aktivitas konsultasi. Hindari penggunaan
foto palu hakim sebagai dekorasi berulang, foto tim hukum generik, stok
foto yang tidak autentik, dan ilustrasi karakter 3D.

## 13. Technical Requirements

  Layer                Technology
  -------------------- ---------------------------------------
  Frontend             React + Vite
  Styling              Tailwind CSS
  UI Components        Custom Component System
  Backend              Node.js + Express.js
  Database             MongoDB
  Authentication       JWT + Refresh Token
  File Storage         S3-compatible Object Storage
  Payment              Indonesian Payment Gateway
  Email                SMTP / Email Provider
  Video Consultation   Third-party Video Meeting Integration
  Deployment           Docker
  CI/CD                GitHub Actions
  Monitoring           Prometheus + Grafana

Arsitektur yang direkomendasikan untuk MVP adalah **modular monolith**
dengan satu backend API.

Modul backend: - Authentication - User Management - Lawyer Management -
Service Management - Consultation - Booking - Payment - Portfolio -
Article & CMS - Notification - Review - Reporting

Frontend dapat dipisahkan menjadi tiga aplikasi atau tiga area routing
dalam satu aplikasi. Untuk MVP, satu frontend dengan layout berbeda
berdasarkan role sudah memadai.

``` text
                 PUBLIC INTERNET
                        |
                 KAWAN LEGAL WEB
                        |
          +-------------+-------------+
          |             |             |
       Customer       Lawyer         Admin
       Dashboard     Dashboard        CMS
          |             |             |
          +-------------+-------------+
                        |
                    BACKEND API
                  Node.js / Express
                        |
          +-------------+-------------+
          |             |             |
       MongoDB     File Storage   Payment Gateway
                        |
                External Services
                - Email Provider
                - Video Provider
                - Notification Provider
```

## 14. Database Design

Rancangan awal collection MongoDB:

  Collection               Fungsi
  ------------------------ -------------------------------
  users                    Data akun pengguna
  lawyers                  Profil profesional pengacara
  lawyer_verifications     Dokumen dan status verifikasi
  lawyer_portfolios        Portofolio pengacara
  lawyer_specializations   Spesialisasi hukum
  lawyer_schedules         Jadwal pengacara
  services                 Layanan hukum
  consultations            Data konsultasi
  consultation_messages    Percakapan konsultasi
  bookings                 Data pemesanan jasa
  proposals                Penawaran jasa pengacara
  transactions             Data pembayaran
  invoices                 Invoice transaksi
  documents                Metadata dokumen
  articles                 Artikel hukum
  categories               Kategori artikel
  pages                    Halaman website
  faqs                     Pertanyaan umum
  testimonials             Testimonial
  reviews                  Ulasan pengguna
  notifications            Notifikasi
  media                    Metadata media publik
  admin_logs               Audit aktivitas administrator

Relasi utama: - User dapat memiliki profil customer atau lawyer. -
Lawyer memiliki portofolio, spesialisasi, dan jadwal. - Customer dapat
membuat konsultasi dan booking. - Konsultasi dapat memiliki pesan dan
dokumen. - Booking dapat memiliki proposal dan dokumen. - Transaksi
terkait dengan layanan atau booking. - Review terkait dengan layanan
yang telah selesai.

Setiap collection perlu memiliki timestamps, identifier konsisten, serta
validasi relasi dan kepemilikan data.

## 15. Security & Privacy Requirements

Karena platform menangani informasi hukum dan dokumen sensitif, keamanan
harus menjadi prioritas.

1.  Password di-hash menggunakan algoritma yang aman.
2.  Authentication menggunakan access token dan refresh token.
3.  Role-based access control diterapkan di backend.
4.  Pengguna hanya dapat mengakses data yang menjadi haknya.
5.  Dokumen konsultasi disimpan pada private storage.
6.  Download dokumen menggunakan signed URL dengan masa berlaku
    terbatas.
7.  API menggunakan rate limiting.
8.  Validasi tipe, ukuran, dan isi file upload diterapkan.
9.  Seluruh komunikasi menggunakan HTTPS.
10. Aktivitas administrator dicatat dalam audit log.
11. Data pembayaran tidak menyimpan informasi kartu secara langsung.
12. Pengguna dapat membaca kebijakan privasi dan persetujuan pemrosesan
    data.

Pertimbangkan kepatuhan terhadap: - UU No. 27 Tahun 2022 tentang
Pelindungan Data Pribadi. - Ketentuan informasi dan transaksi
elektronik. - Ketentuan profesi advokat dan kerahasiaan hubungan
advokat-klien. - Ketentuan penyelenggaraan sistem elektronik yang
relevan. - Kebijakan penyimpanan, retensi, dan penghapusan dokumen.

Platform perlu menyediakan mekanisme pemeriksaan konflik kepentingan
sebelum pengacara menerima perkara.

## 16. Non-Functional Requirements

  -----------------------------------------------------------------------
  Requirement                         Target
  ----------------------------------- -----------------------------------
  Performance                         Target loading halaman publik di
                                      bawah 3 detik pada kondisi jaringan
                                      memadai

  Availability                        Target uptime 99,5% per bulan

  Responsive                          Desktop, tablet, dan mobile

  Security                            RBAC, validasi input, dan proteksi
                                      API

  Scalability                         Backend modular dan mendukung
                                      horizontal scaling

  SEO                                 SSR atau prerendering untuk halaman
                                      publik yang membutuhkan indeksasi

  Accessibility                       Mengikuti prinsip WCAG 2.2 AA

  Backup                              Backup database otomatis

  Logging                             Error dan aktivitas penting
                                      tercatat

  Maintainability                     Modular codebase dan dokumentasi
                                      API
  -----------------------------------------------------------------------

## 17. MVP Development Scope

### Phase 1 --- Core Platform

  Fitur                      Prioritas
  -------------------------- -----------
  Homepage                   Must Have
  Authentication             Must Have
  Lawyer Directory           Must Have
  Lawyer Profile             Must Have
  Portfolio Management       Must Have
  Lawyer Verification        Must Have
  Service Management         Must Have
  Consultation Request       Must Have
  Booking Request            Must Have
  Basic Customer Dashboard   Must Have
  Basic Lawyer Dashboard     Must Have
  Admin CMS                  Must Have
  Article Management         Must Have
  Responsive Design          Must Have

### Phase 2 --- Transaction & Communication

  Fitur                 Prioritas
  --------------------- -------------
  Payment Gateway       Must Have
  Consultation Chat     Must Have
  Email Notification    Must Have
  Schedule Management   Must Have
  Proposal Management   Must Have
  Invoice               Must Have
  Document Upload       Must Have
  Booking Progress      Must Have
  Review System         Should Have

### Phase 3 --- Advanced Features

  Fitur                      Prioritas
  -------------------------- -------------
  Video Consultation         Should Have
  WhatsApp Notification      Should Have
  Advanced Analytics         Should Have
  Lawyer Recommendation      Could Have
  Advanced Search            Should Have
  Automated Conflict Check   Should Have
  Financial Reporting        Should Have
  Multi-admin Permission     Should Have

## 18. Acceptance Criteria

  -----------------------------------------------------------------------
  ID                      Requirement             Acceptance Criteria
  ----------------------- ----------------------- -----------------------
  AC-01                   User Registration       Pengguna dapat membuat
                                                  akun dan login

  AC-02                   Lawyer Directory        Pengguna dapat melihat
                                                  dan mencari pengacara

  AC-03                   Lawyer Verification     Profil tidak
                                                  dipublikasikan sebelum
                                                  diverifikasi

  AC-04                   Lawyer Portfolio        Pengacara dapat
                                                  mengelola portofolio

  AC-05                   Consultation            Customer dapat
                                                  mengajukan konsultasi

  AC-06                   Booking                 Customer dapat membuat
                                                  permintaan jasa hukum

  AC-07                   Proposal                Pengacara dapat
                                                  mengirim penawaran

  AC-08                   Payment                 Sistem memvalidasi
                                                  status pembayaran

  AC-09                   CMS                     Admin mengelola konten
                                                  tanpa mengubah kode

  AC-10                   Article                 Admin dapat membuat dan
                                                  mempublikasikan artikel

  AC-11                   Dashboard               Setiap role memiliki
                                                  akses sesuai haknya

  AC-12                   Security                Pengguna tidak dapat
                                                  mengakses data pengguna
                                                  lain

  AC-13                   Schedule                Sistem mencegah jadwal
                                                  konsultasi bertabrakan

  AC-14                   Review                  Hanya pengguna dengan
                                                  layanan selesai yang
                                                  dapat memberi ulasan
  -----------------------------------------------------------------------

## 19. Key Performance Indicators (KPI)

  -----------------------------------------------------------------------
  KPI                                 Tujuan
  ----------------------------------- -----------------------------------
  Registered Users                    Mengukur pertumbuhan pengguna

  Verified Lawyers                    Mengukur pertumbuhan pengacara
                                      terverifikasi

  Consultation Requests               Mengukur permintaan konsultasi

  Booking Conversion Rate             Mengukur konversi pengunjung
                                      menjadi pemesan

  Completed Consultations             Mengukur konsultasi yang selesai

  Completed Bookings                  Mengukur layanan pengacara yang
                                      selesai

  Average Response Time               Mengukur kecepatan respons
                                      pengacara

  Customer Satisfaction               Mengukur kepuasan pelanggan

  Revenue                             Mengukur pendapatan platform

  Article Traffic                     Mengukur performa konten edukasi
  -----------------------------------------------------------------------

## 20. Product Direction & Key Decisions

1.  **Jangan menjadikan Kawan Legal sekadar direktori.** Direktori
    adalah pintu masuk; nilai utama ada pada konsultasi, booking,
    transaksi, komunikasi, dan pemantauan layanan.
2.  **Pisahkan konsultasi dan booking jasa.** Konsultasi umumnya
    memiliki tarif dan durasi yang jelas, sedangkan jasa pengacara
    memerlukan peninjauan perkara, penawaran, dan kesepakatan ruang
    lingkup.
3.  **Jadikan portofolio sebagai fitur penting.** Tampilkan
    spesialisasi, pengalaman, pendidikan, dan rekam profesional yang
    dapat diverifikasi.
4.  **CMS harus dapat digunakan tanpa developer.** Admin perlu mengelola
    homepage, artikel, FAQ, layanan, banner, dan profil pengacara tanpa
    mengubah source code.
5.  **Prioritaskan keamanan dokumen sejak awal.** Pisahkan dokumen
    publik dari dokumen perkara dan dokumen identitas.

## 21. Final Product Definition

Kawan Legal memiliki tiga komponen utama:

  -----------------------------------------------------------------------
  Produk                              Tujuan
  ----------------------------------- -----------------------------------
  Public Website                      Menjangkau pengguna, memberikan
                                      edukasi hukum, dan menampilkan
                                      layanan serta profil pengacara

  Legal Service Platform              Menangani konsultasi, booking,
                                      pembayaran, komunikasi, dan
                                      pemantauan pekerjaan

  Admin CMS                           Mengelola konten, pengacara,
                                      pengguna, transaksi, layanan, dan
                                      operasional
  -----------------------------------------------------------------------

**Core Value:**\
"Satu platform untuk menemukan bantuan hukum, mengenal profesional di
bidangnya, dan mendapatkan pendampingan hukum yang sesuai kebutuhan."

## 22. Arahan Implementasi untuk Developer

Urutan pengerjaan yang direkomendasikan:

1.  **Design System:** token warna, typography, spacing, komponen, dan
    aturan layout.
2.  **Public Website:** homepage, direktori pengacara, detail profil,
    layanan, dan artikel.
3.  **Authentication:** autentikasi dan role-based access.
4.  **Admin CMS:** pengelolaan konten dan verifikasi pengacara.
5.  **Lawyer Dashboard:** profil, portofolio, jadwal, dan permintaan.
6.  **Customer Dashboard:** konsultasi dan booking.
7.  **Transaction System:** pembayaran dan invoice.
8.  **Communication:** notifikasi dan ruang konsultasi.
9.  **Security Testing:** pengujian akses data, keamanan file, dan
    transaksi.
10. **Deployment:** Docker dan CI/CD.

Untuk tahap awal, gunakan React + Vite, Express.js, dan MongoDB dengan
pendekatan modular monolith. Pisahkan frontend, backend, dan database
sebagai service Docker tersendiri. Microservices belum diperlukan untuk
MVP.
