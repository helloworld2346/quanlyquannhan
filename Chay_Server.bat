@echo off
title MAY CHU QUAN LY QUAN NHAN VA TONG HOP CHAT LUONG CHINH TRI
echo ======================================================================
echo   DANG KHOI DONG MAY CHU PHAN MEM TRONG LAN...
echo ======================================================================
node server.js
if %errorlevel% neq 0 (
  echo.
  echo [LOI] Khong the khoi dong may chu.
  echo Vui long kiem tra xem Node.js da duoc cai dat chua (chay lenh: node -v).
  echo.
  pause
)
