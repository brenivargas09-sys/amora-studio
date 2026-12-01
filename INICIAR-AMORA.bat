@echo off
setlocal
title AMORA STUDIO - Iniciar

echo ============================================================
echo   AMORA STUDIO - Iniciando entorno local
echo ============================================================

REM 1) Apache de XAMPP
tasklist /FI "IMAGENAME eq httpd.exe" 2>NUL | find /I "httpd.exe" >NUL
if errorlevel 1 (
  if exist "C:\xampp\apache\bin\httpd.exe" (
    echo Iniciando Apache de XAMPP...
    start "Apache XAMPP" "C:\xampp\apache\bin\httpd.exe"
    timeout /t 2 /nobreak >NUL
  ) else (
    echo AVISO: no se encontro Apache en C:\xampp. Arrancalo desde XAMPP.
  )
) else (
  echo Apache ya esta en ejecucion.
)

REM 2) Backend Node.js
if not exist "%USERPROFILE%\AMORA_STUDIO\backend\package.json" (
  echo ERROR: no se encontro el backend en %USERPROFILE%\AMORA_STUDIO\backend
  pause
  exit /b 1
)

cd /d "%USERPROFILE%\AMORA_STUDIO\backend"

if not exist "node_modules" (
  echo Instalando dependencias del backend...
  call npm install --no-audit --no-fund
)

echo Iniciando backend en http://localhost:3000 ...
start "AMORA Backend" cmd /k "npm start"

timeout /t 4 /nobreak >NUL

echo Abriendo la pagina...
start "" "http://localhost/AMORE/"

echo.
echo Listo. Si la pagina no carga, revisa la ventana "AMORA Backend".
timeout /t 5 /nobreak >NUL
endlocal
