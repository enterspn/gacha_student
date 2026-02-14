@echo off
chcp 65001 >nul
echo ========================================
echo  Classroom Legends - การติดตั้ง
echo ========================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ผิดพลาด] ไม่พบ Node.js
    echo กรุณาติดตั้งจาก https://nodejs.org แล้วเปิด CMD ใหม่
    pause
    exit /b 1
)

echo [1/2] กำลังติดตั้งแพ็กเกจ (npm install)...
call npm install
if %errorlevel% neq 0 (
    echo ติดตั้งไม่สำเร็จ
    pause
    exit /b 1
)

echo.
echo [2/2] เสร็จแล้ว
echo.
echo ขั้นตอนถัดไป:
echo   1. เปิดไฟล์ .env แล้วใส่ค่าจาก Firebase Console
echo   2. รัน: npm run seed   (ครั้งเดียว เพื่อสร้างตัวละคร)
echo   3. รัน: npm run dev    (เพื่อเปิดแอป)
echo.
pause
