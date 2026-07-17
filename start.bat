@echo off
chcp 65001 >nul
title 肖程远个人网站

echo ============================================
echo    肖程远个人网站 — 一键启动
echo ============================================
echo.

REM === Kill existing processes ===
echo [1/4] 清理端口...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :8002') do taskkill /F /PID %%a >nul 2>&1
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5173') do taskkill /F /PID %%a >nul 2>&1
timeout /t 1 /nobreak >nul
echo     done

REM === Start Backend ===
echo [2/4] 启动后端 (FastAPI :8002)...
cd /d "%~dp0backend"
start "Backend" cmd /c "call .venv\Scripts\activate.bat && python -m uvicorn main:app --host 127.0.0.1 --port 8002 --reload"
timeout /t 3 /nobreak >nul
echo     ✓ 后端启动中...

REM === Start Frontend ===
echo [3/4] 启动前端 (Vite :5173)...
cd /d "%~dp0frontend"
start "Frontend" cmd /c "npx vite --port 5173"
timeout /t 3 /nobreak >nul
echo     ✓ 前端启动中...

REM === Done ===
echo [4/4] 完成！
echo.
echo ============================================
echo  前台：http://localhost:5173
echo  后台：http://localhost:5173/admin/login
echo  管理员：admin / admin123
echo ============================================
echo.
echo  关闭此窗口不会停止服务，
echo  请手动关闭启动的两个 CMD 窗口。
echo.
pause
