# IT Helpdesk — Sistem Pengaduan Layanan IT

Aplikasi web internal untuk mengelola tiket pengaduan layanan IT secara terpusat dengan fitur **real-time update** menggunakan Socket.IO.

**Dibuat Oleh:** Bintang Fauzan Dyan ([bintangfauzan1000@gmail.com](mailto:bintangfauzan1000@gmail.com))

## 🏗️ Tech Stack

| Layer | Teknologi |
|-------|-----------|
| **Frontend** | React (Vite), React Router, Axios, Socket.IO Client |
| **Backend** | Express.js, Socket.IO Server, JWT Auth |
| **Database** | MySQL + Prisma ORM (v7) |
| **Auth** | JWT (Bearer Token), bcrypt password hashing |

## 📋 Prerequisites

- **Node.js** v20+ 
- **MySQL** 5.7+ (atau MariaDB 10+)
- **npm** atau **yarn**

## 🚀 Setup & Instalasi

### 1. Clone & Masuk ke Folder

```bash
cd d:\laragon\www\Helpdesk
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Buat file `.env` (copy dari `.env.example`):

```bash
cp .env.example .env
```

Edit `.env` sesuai konfigurasi MySQL Anda:

```env
DATABASE_URL="mysql://root:@localhost:3306/helpdesk"
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=helpdesk
JWT_SECRET="ganti-dengan-secret-key-yang-kuat"
PORT=5000
FRONTEND_URL="http://localhost:5173"
```

### 3. Setup Database

Buat database MySQL:

```sql
CREATE DATABASE helpdesk CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Jalankan migrasi Prisma:

```bash
npx prisma migrate dev --name init
```

Seed data awal (akun admin + sample data):

```bash
node prisma/seed.js
```

### 4. Setup Frontend

```bash
cd ../frontend
npm install
```

Buat file `.env` (copy dari `.env.example`):

```bash
cp .env.example .env
```

### 5. Jalankan Aplikasi

**Terminal 1 — Backend:**

```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend:**

```bash
cd frontend
npm run dev
```

Buka browser: **http://localhost:5173**

## 🔐 Akun Testing

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@helpdesk.com | admin123 |
| IT Staff | budi.it@helpdesk.com | staff123 |
| Pegawai | siti@company.com | pegawai123 |
| Pegawai | andi@company.com | pegawai123 |
| Pegawai | dewi@company.com | pegawai123 |

## 🎯 Fitur Utama

### Pegawai
- ✅ Login dengan akun sendiri
- ✅ Membuat tiket pengaduan baru (judul, deskripsi, kategori, prioritas, lampiran)
- ✅ Melihat daftar tiket milik sendiri
- ✅ Menerima update status tiket secara **real-time**
- ✅ Menambahkan komentar/balasan pada tiket

### Admin/IT
- ✅ Dashboard semua tiket dengan **auto-update real-time**
- ✅ Mengubah status tiket (Baru → Diproses → Selesai / Ditolak / Butuh Info)
- ✅ Menugaskan tiket ke staff IT
- ✅ Membalas/berkomentar pada tiket
- ✅ Filter & sorting tabel tiket
- ✅ Toast notification saat tiket baru masuk

### Real-Time (Socket.IO)
- ✅ Tiket baru masuk → otomatis muncul di dashboard admin
- ✅ Status berubah → otomatis ter-update di sisi pegawai
- ✅ Komentar baru → notifikasi real-time
- ✅ Room-based: pegawai hanya menerima update miliknya, admin menerima semua

## 📁 Struktur Proyek

```
Helpdesk/
├── backend/                # Express.js API + Socket.IO
│   ├── prisma/             # Schema, migrations, seed
│   ├── src/
│   │   ├── controllers/    # Business logic
│   │   ├── middleware/      # Auth & admin guards
│   │   ├── routes/          # API routes
│   │   ├── socket/          # Socket.IO handlers
│   │   └── config/          # Database config
│   └── uploads/             # File attachments
├── frontend/               # React (Vite) SPA
│   ├── src/
│   │   ├── api/             # Axios instance
│   │   ├── components/      # Reusable UI components
│   │   ├── context/         # Auth & Socket providers
│   │   ├── hooks/           # Custom hooks
│   │   ├── pages/           # Page components
│   │   └── utils/           # Constants & helpers
│   └── index.html
└── README.md
```

## 🛠️ Useful Commands

```bash
# Prisma Studio (visual DB editor)
cd backend && npx prisma studio

# Re-seed database
cd backend && node prisma/seed.js

# Reset database
cd backend && npx prisma migrate reset
```
