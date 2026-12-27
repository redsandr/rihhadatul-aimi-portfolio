@echo off
setlocal
title Sebas works late - server lokal
cd /d "%~dp0"
set PORT=5190
set SITE=http://127.0.0.1:%PORT%

echo.
echo   Sebas works late, di komputer ini
echo.
echo   1. Main biasa
echo   2. Ruang uji
echo   3. Website
echo.
choice /c 123 /n /m "  Tekan 1, 2, atau 3: "
set "PAGE=/game/"
if errorlevel 2 set "PAGE=/game/?uji"
if errorlevel 3 set "PAGE=/web/"

rem Kalau servernya sudah menyala, cukup buka halamannya.
curl -s -o nul --max-time 3 "%SITE%/game/"
if not errorlevel 1 (
  start "" "%SITE%%PAGE%"
  exit /b 0
)

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo   Node.js belum ada di komputer ini. Pasang dulu dari https://nodejs.org
  pause
  exit /b 1
)
if not exist "node_modules\vite" (
  echo.
  echo   Pertama kali: memasang keperluannya dulu, butuh internet.
  call npm install
  if errorlevel 1 (
    echo   Pemasangan gagal. Lihat pesan di atas.
    pause
    exit /b 1
  )
)

echo.
echo   Biarkan jendela ini terbuka selama main. Menutupnya mematikan server.
echo.
call npx vite --host 127.0.0.1 --port %PORT% --strictPort --open "%PAGE%"
echo.
echo   Server berhenti.
pause
