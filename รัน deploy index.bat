@echo off
chcp 65001 >nul
echo ========================================
echo  Deploy Firestore Indexes
echo ========================================
echo.

where firebase >nul 2>nul
if %errorlevel% neq 0 (
    echo [ผิดพลาด] ไม่พบ Firebase CLI
    echo.
    echo แนะนำ: สร้าง index ด้วยมือแทน ไม่ต้องใช้ CLI
    echo เปิดไฟล์ "สร้าง Index ด้วยมือ.txt" อ่านขั้นตอน
    echo หรือกดลิงก์ในข้อความ error ของแอป
    echo.
    pause
    exit /b 1
)

cd /d "%~dp0"

echo กำลังตรวจสอบการล็อกอินและโปรเจกต์...
firebase projects:list >nul 2>nul
if %errorlevel% neq 0 (
    echo.
    echo [ผิดพลาด] ยังไม่ได้ล็อกอิน Firebase
    echo รัน: firebase login
    echo จากนั้นรัน batch นี้อีกครั้ง
    echo.
    echo หรือสร้าง index ด้วยมือ: เปิดไฟล์ "สร้าง Index ด้วยมือ.txt"
    echo.
    pause
    exit /b 1
)

if not exist ".firebaserc" (
    echo.
    echo [คำเตือน] ยังไม่ได้เลือกโปรเจกต์
    echo รัน: firebase use
    echo แล้วเลือกโปรเจกต์ (หรือ firebase use โปรเจกต์-id ของคุณ)
    echo จากนั้นรัน batch นี้อีกครั้ง
    echo.
    echo หรือสร้าง index ด้วยมือ: เปิดไฟล์ "สร้าง Index ด้วยมือ.txt"
    echo.
    pause
    exit /b 1
)

echo กำลัง deploy firestore:indexes...
call firebase deploy --only firestore:indexes
if %errorlevel% neq 0 (
    echo.
    echo Deploy ไม่สำเร็จ
    echo ลองสร้าง index ด้วยมือ: เปิดไฟล์ "สร้าง Index ด้วยมือ.txt"
    echo หรือกดลิงก์ในข้อความ error ของแอป
    echo.
    pause
    exit /b 1
)

echo.
echo เสร็จแล้ว รอ 1-2 นาที ให้ index สร้างบน Firebase แล้วรีเฟรชแอป
pause
