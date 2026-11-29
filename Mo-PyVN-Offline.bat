@echo off
chcp 65001 >nul
cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
  echo [PyVN Offline] Không tìm thấy Node.js trên máy tính.
  echo Vui lòng cài đặt Node.js LTS tại https://nodejs.org rồi thử lại.
  pause
  exit /b 1
)

if not exist "dist\index.html" (
  echo [PyVN Offline] Chưa có thư mục dist\index.html. Đang tự động build lần đầu...
  call npm run build
  if errorlevel 1 (
    echo [PyVN Offline] Build thất bại. Vui lòng kiểm tra lỗi ở trên.
    pause
    exit /b 1
  )
)

echo [PyVN Offline] Đang khởi động PyVN Academy Offline tại http://127.0.0.1:4179 ...
node scripts\offline-server.mjs
if errorlevel 1 (
  echo.
  echo [PyVN Offline] Máy chủ đã dừng với mã lỗi.
  pause
)
