# FOSIS Fullstack Web Operational System
### Field Operation & Service Integration System — PT NAP Info Lintas Nusa (Matrix NAP Info)

Sistem Informasi Terpadu Pengelolaan Data Operasional Field Support yang mengintegrasikan **Frontend Web Desktop (React + Vite)** dengan **Backend REST API (PHP / Laravel Engine)** dan basis data **MySQL** (XAMPP / Laragon).

---

## 🚀 Arsitektur & Integrasi Sistem

Sistem FOSIS beroperasi dengan alur pertukaran data dua arah (*bidirectional fullstack flow*):

```text
[ Browser / React Web UI ] (Port 5173)
         │  ▲
   Axios │  │ JSON Response
         ▼  │
[ Backend REST API Engine ] (Port 8000 - server.php / Laravel)
         │  ▲
     PDO │  │ Query Results
         ▼  │
[ Basis Data MySQL: fosis_db ] (Port 3306 - XAMPP / Laragon)
```

### Pilar Utama yang Sudah Terhubung ke Database MySQL:
1. **Pilar 1: Tiket Troubleshoot & Maintenance**
   - Setiap pembuatan tiket dari form dialog frontend langsung dikirim via `POST /api/tickets` dan dieksekusi `INSERT INTO tickets`.
   - Sinkronisasi real-time: Frontend mengambil data langsung dari tabel `tickets` MySQL saat pertama kali dimuat.
2. **Pilar 2: Laporan Hasil Pekerjaan (LHP / JRR)**
   - Parameter teknis (redaman awal/akhir dBm, titik putus, status link, root cause) otomatis tersimpan ke tabel relasi `ticket_job_reports`.
3. **Pilar 3: Alur Verifikasi 4-Tier RBAC**
   - **Field Engineer**: Melakukan input tiket operasional (Status awal: `Pending IC Verification`).
   - **Team IC Leader**: Verifikasi atau penolakan teknis (`POST /api/tickets/{id}/verify-ic`).
   - **FE Admin**: Penguncian integritas data (`POST /api/tickets/{id}/lock-integrity`) yang secara otomatis memotong stok material di tabel `materials`.
   - **Department Head**: Pengesahan final dan monitoring SLA performa operasional.
4. **Pilar 4: Pengendalian Armada & Odometer Logbook**
   - Data inventaris kendaraan dan log peminjaman tersambung ke tabel `vehicle_logs`.
5. **Pilar 5: Surat Izin Kerja (Permit SPK 5 Bagian)**
   - Form perizinan terintegrasi dengan tabel `permits`.
6. **Audit Trail (SRS Bab 4.1)**
   - Setiap pembuatan dan penguncian tiket mencatat log aktivitas ke tabel `audit_logs`.

---

## 🛠️ Panduan Menjalankan Sistem

### Persiapan Awal (Hanya Sekali)
1. Buka **XAMPP Control Panel** (atau Laragon) dan klik **Start** pada modul **Apache** dan **MySQL**.
2. Buka browser ke **`http://localhost/phpmyadmin`**.
3. Buat database baru bernama **`fosis_db`** (atau buka tab *Import*).
4. Klik tab **Import** $\rightarrow$ pilih berkas:
   ```text
   backend-laravel/fosis_schema.sql
   ```
   Lalu klik tombol **Import / Go**. Sebanyak 10 tabel inti dan data seed awal akan otomatis terbuat.

---

### Cara 1: Menjalankan Sistem Secara Terpadu (1-Klik)
Cukup klik ganda (*double click*) file:
👉 **`RUN_FOSIS_SYSTEM.bat`**

Script ini otomatis:
1. Memeriksa apakah MySQL (port 3306) sudah aktif di XAMPP / Laragon.
2. Menjalankan Backend API Server di **`http://localhost:8000`**.
3. Menjalankan Frontend Vite di **`http://localhost:5173`**.

---

### Cara 2: Menjalankan Secara Manual via Terminal

#### Terminal 1 — Backend API
```powershell
cd backend-laravel
C:\xampp\php\php.exe -S 0.0.0.0:8000 server.php
```
*Verifikasi di browser: `http://localhost:8000/api/health` $\rightarrow$ Status harus `ONLINE` dan Database `CONNECTED (MySQL)`.*

#### Terminal 2 — Frontend UI
```powershell
npm run dev
```
*Buka browser di: **`http://localhost:5173`**.*

---

## 🔑 Akun Demo Kredensial (Sesuai Tabel MySQL `users`)

| Peran (RBAC) | Email / Username | Password / PIN | Wewenang Khusus |
|---|---|---|---|
| **Super Admin** | `sanderlina.imelda@gmail.com` | `1234567890` | Akses Penuh (Create, Edit, Delete, Lock, User Management) |
| **Teknisi Lapangan** | `ahmad` / `ahmad.ibrahim@fosis-ops.id` | `123456` | Input Troubleshoot, LHP, submit ke IC |
| **IC Service Maintenance** | `nemi` / `nemi.ginting@fosis-ops.id` | `5566778899` | Verifikasi Tiket Preventive Maintenance |
| **IC Service Operation** | `alqori` / `alqori.dewantara@fosis-ops.id` | `9988776655` | Verifikasi Tiket Troubleshoot & FO Cut |
| **Dept Head** | `rizki` / `rizki.firdaus@fosis-ops.id` | `1122334455` | Evaluasi SLA, Approval Akhir, Executive KPI |

---

## 📡 Daftar Endpoint REST API Utama

- `GET  /api/health` : Pemeriksaan status kesehatan backend & koneksi MySQL.
- `POST /api/auth/login` : Login kredensial & verifikasi PIN RBAC.
- `GET  /api/tickets` : Mengambil seluruh tiket beserta detail teknis (LHP) dari MySQL.
- `POST /api/tickets` : Menambahkan tiket baru ke MySQL dan tabel `ticket_job_reports`.
- `PUT  /api/tickets/{id}` : Memperbarui data tiket operasional.
- `DELETE /api/tickets/{id}` : Menghapus tiket dari database.
- `POST /api/tickets/{id}/verify-ic` : Persetujuan atau penolakan revisi oleh IC Leader.
- `POST /api/tickets/{id}/lock-integrity` : Penguncian integritas data oleh Admin Hub & auto-deduct stok material.
- `GET    /api/vehicles` : Monitoring status armada & logbook peminjaman dari tabel `vehicle_logs`.
- `POST   /api/vehicles` : Pencatatan peminjaman armada baru langsung ke MySQL `vehicle_logs`.
- `PUT    /api/vehicles/{id}` : Pembaruan status armada (pengembalian teknisi, ACC IC, penolakan revisi, pengabaian, dan edit data).
- `DELETE /api/vehicles/{id}` : Penghapusan log armada dari database (khusus Super Admin).
- `GET    /api/materials` : Master stok material kabel & aksesoris fiber optik.
- `GET    /api/permits` : Daftar Surat Izin Kerja (SPK).
- `POST   /api/permits` : Pengajuan Work Permit baru langsung ke MySQL.
- `GET    /api/dashboard/executive-kpi` : Ringkasan metrik KPI & pemenuhan SLA untuk Dept. Head.
