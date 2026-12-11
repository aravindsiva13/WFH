@echo off
npm install
if errorlevel 1 exit /b 1
npx cap add android
if errorlevel 1 exit /b 1
npx cap sync android
if errorlevel 1 exit /b 1
npx cap open android
