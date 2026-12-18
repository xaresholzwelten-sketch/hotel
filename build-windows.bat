@echo off
chcp 65001 >nul
title Meine Datenbank - Windows EXE erstellen
echo ==========================================
echo   Meine Datenbank - EXE-Build
echo ==========================================
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js fehlt. Bitte zuerst die LTS-Version von https://nodejs.org installieren.
  pause
  exit /b 1
)
echo Installiere benoetigte Pakete ...
call npm install
if errorlevel 1 (
  echo Installation fehlgeschlagen.
  pause
  exit /b 1
)
echo Erstelle Windows-Installer und portable EXE ...
call npm run dist
if errorlevel 1 (
  echo Build fehlgeschlagen.
  pause
  exit /b 1
)
echo.
echo Fertig! Die EXE-Dateien liegen im Ordner dist.
explorer dist
pause