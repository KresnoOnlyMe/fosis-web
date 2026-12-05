# FOSIS Backend API (PT NAP Info Lintas Nusa)

Backend API berbasis **Laravel**, **MySQL**, dan **Laravel Sanctum** dengan arsitektur **Two-Way Offline-First Synchronization** terintegrasi dengan aplikasi Android `fosis-admin`.

## Fitur Utama Backend:
1. **Keamanan & Autentikasi (Laravel Sanctum)**:
   - Endpoint: `POST /api/login`, `POST /api/logout`, `GET /api/user`.
   - Token-based authentication dengan granular abilities & role-based middleware (`CheckRole`).
   - Rate limiting untuk perlindungan brute-force.
2. **Two-Way Sync Engine**:
   - `POST /api/sync/push`: Batch receiver untuk perubahan offline dari Android Room Database (Tickets, Permits, Vehicle Logs, Chat Messages) dengan logika resolusi konflik otomatis (Server-Wins untuk tiket locked/approved, Last-Write-Wins berdasarkan client/server timestamp).
   - `GET /api/sync/pull?since={timestamp}`: Mengambil delta data terbaru sejak epoch timestamp terakhir.
3. **Database MySQL Schema**:
   - `users`: User roster dengan role-based permissions (`SUPER_ADMIN`, `ADMIN`, `IT_ADMIN`, `IC_TROUBLESHOOT`, `IC_MAINTENANCE`, `DEPT_HEAD`, `TEKNISI`).
   - `fosis_items`: Tiket operasional (Troubleshoot, Maintenance, Administrasi) dengan 4-tier workflow state.
   - `permits`: Surat Izin Kerja (SIK).
   - `vehicle_logs`: Logbook armada kendaraan operasional lapangan.
   - `chat_messages`: Koordinasi teknisi lapangan real-time.
   - `sync_audit_logs`: Audit trail outbox dan jejak sinkronisasi data offline.

## Cara Menjalankan Backend:

### 1. Masuk ke direktori backend
```bash
cd backend
```

### 2. Salin environment file & install dependensi
```bash
copy .env.example .env
composer install
php artisan key:generate
```

### 3. Konfigurasi MySQL di `.env`
Sesuaikan kredensial database Anda:
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=fosis_db
DB_USERNAME=root
DB_PASSWORD=
```
*(Pastikan database `fosis_db` sudah dibuat di MySQL server Anda: `CREATE DATABASE fosis_db;`)*

### 4. Jalankan Migrasi & Seeder Akun Preset
```bash
php artisan migrate --seed
```

### 5. Jalankan Server API
```bash
php artisan serve --host=0.0.0.0 --port=8000
```
Untuk Android Emulator, API dapat diakses melalui `http://10.0.2.2:8000/api`.
Untuk perangkat fisik Android via Wi-Fi/LAN, akses menggunakan IP host PC Anda (misalnya `http://192.168.1.100:8000/api`).
