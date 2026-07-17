@echo off
cd /d "d:\21\VS Code\作品\个人网站"

echo ===== 1. 添加所有文件 =====
git add -A
if %errorlevel% neq 0 (echo 失败! & pause & exit /b %errorlevel%)

echo ===== 2. 提交 =====
git commit -m "chore: prepare for deployment - add configs"
if %errorlevel% neq 0 (echo 失败! & pause & exit /b %errorlevel%)

echo ===== 3. 推送到 GitHub =====
git push -u origin main
if %errorlevel% neq 0 (echo 失败! & pause & exit /b %errorlevel%)

echo ===== ✅ 完成！代码已推送到 GitHub =====
pause
