@echo off
title FOSIS Operational System - Fullstack Launcher
color 0A

echo ===================================================
echo   FOSIS - Field Operational Administration System
echo   Fullstack Integration: Frontend + Backend + DB
echo ===================================================
echo.

:: 1. Verifikasi MySQL Port
echo [1/3] Memeriksa koneksi database MySQL...
python -c "import socket; s = socket.socket(); sys_exit = 0 if s.connect_ex(('127.0.0.1', 3306)) == 0 else 1; exit(sys_exit)"
if %errorlevel% neq 0 (
    echo [PERHATIAN] MySQL (port 3306) belum aktif!
    echo Silakan buka Laragon / XAMPP, lalu klik [Start All] agar database MySQL aktif.
    echo.
) else (
    echo [OK] MySQL Service aktif di port 3306!
)

:: 2. Jalankan Backend API Server (Port 8000)
echo [2/3] Menjalankan Backend API Server di http://localhost:8000...
set "PHP_CMD=php"
if exist "C:\xampp\php\php.exe" (
    set "PHP_CMD=C:\xampp\php\php.exe"
) else if exist "C:\laragon\bin\php\php-8.2.12-Win32-vs16-x64\php.exe" (
    set "PHP_CMD=C:\laragon\bin\php\php-8.2.12-Win32-vs16-x64\php.exe"
)

set "BACKEND_DIR=%~dp0backend"
if not exist "%BACKEND_DIR%\server.php" (
    if exist "%~dp0backend-laravel\server.php" (
        set "BACKEND_DIR=%~dp0backend-laravel"
    )
)

start "FOSIS Backend API (Port 8000)" cmd /k "cd /d "%BACKEND_DIR%" && %PHP_CMD% -S 0.0.0.0:8000 server.php"

:: 3. Jalankan Frontend Vite Web Desktop (Port 5173)
echo [3/3] Menjalankan Frontend Web Desktop di http://localhost:5173...
start "FOSIS Frontend Web Desktop (Port 5173)" cmd /k "npm run dev"

echo.
echo ===================================================
echo   Sistem FOSIS Telah Dijalankan Secara Terpadu!
echo   - Backend API : http://localhost:8000
echo   - Frontend UI : http://localhost:5173
echo ===================================================
pause

