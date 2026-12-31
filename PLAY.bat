@echo off
setlocal
title Sebas Works Late - Enhanced
cd /d "%~dp0" || goto fail
set "PAGE=/game/"
if /i "%~1"=="uji" set "PAGE=/game/?uji"
set "PORT=5192"
set "SITE=http://127.0.0.1:%PORT%"

rem Reuse the enhanced server so the browser keeps the same local save.
curl.exe --noproxy "*" -fsS --max-time 4 "%SITE%/src/game/pairTalk.js" 2>nul | findstr /L /C:"nextPairTalk" >nul
if not errorlevel 1 (
  start "" "%SITE%%PAGE%"
  exit /b 0
)

where node.exe >nul 2>&1
if errorlevel 1 (
  echo Pasang Node.js LTS dari https://nodejs.org lalu klik PLAY.bat lagi.
  goto fail
)
if not exist "node_modules\vite\bin\vite.js" (
  echo Memasang dependensi game. Koneksi internet diperlukan.
  call npm ci
  if errorlevel 1 goto fail
)

echo Sebas Works Late - Enhanced
echo Biarkan jendela ini terbuka selama bermain. Tekan Ctrl+C untuk berhenti.
node "node_modules\vite\bin\vite.js" --host 127.0.0.1 --port %PORT% --strictPort --open "%PAGE%"
if errorlevel 1 goto fail
exit /b 0

:fail
echo Game belum bisa dibuka. Periksa pesan di atas.
pause
exit /b 1
