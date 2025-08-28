@echo off
echo ===== AUTO SYNC DESKTOP TO HOSTING =====
echo.

echo 🔄 Đang tự động đồng bộ dữ liệu từ app desktop lên hosting...
echo 📱 Bot hosting sẽ tự động cập nhật khi app desktop thay đổi
echo.

:sync_loop
echo.
echo 📊 Thời gian: %date% %time%
echo 🔄 Đang export dữ liệu từ app desktop...

REM Chạy export script
node simple-export.js

echo.
echo 📤 Đang upload lên GitHub...
echo 🔄 Bot hosting sẽ tự động cập nhật trong 1-2 phút
echo.

REM Đợi 5 phút trước khi sync lại
echo ⏰ Đợi 5 phút trước khi sync tiếp...
timeout /t 300 /nobreak >nul

echo 🔄 Sync tiếp theo...
goto sync_loop
