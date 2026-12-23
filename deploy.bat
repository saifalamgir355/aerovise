@echo off
cd /d "C:\Users\User\Projects\Aerovise"
git pull --rebase origin main
git add -A
git commit -m "Aerovise site update"
git push origin main
echo.
echo ===== DONE =====
pause
