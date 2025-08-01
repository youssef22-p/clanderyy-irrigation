@echo off
echo 🇹🇳 Starting Clanderyy Mobile App...
echo 📱 Expo Development Server

cd /d "C:\mopng\expo-irrigation-app"
echo Current directory: %CD%

echo.
echo 🔧 Starting Expo with web option...
call npx expo start --web

pause
