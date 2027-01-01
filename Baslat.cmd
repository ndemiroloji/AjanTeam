@echo off
setlocal
title Ajans Team - Tasinabilir Ofis
set "SHORTS_OFFICE_DIR=%~dp0"
set "SHORTS_LAUNCH_CHECK=0"
if /I "%~1"=="--check" set "SHORTS_LAUNCH_CHECK=1"
echo Ajans Team - Yerel Model
echo ZIP dosyasini tamamen cikarttiginizdan emin olun.
echo.
powershell.exe -NoLogo -NoProfile -Command "& ([scriptblock]::Create([IO.File]::ReadAllText((Join-Path $env:SHORTS_OFFICE_DIR 'Baslat.ps1')))) -NoPause -CheckOnly:($env:SHORTS_LAUNCH_CHECK -eq '1')"
set "SHORTS_EXIT=%ERRORLEVEL%"
if /I "%~1"=="--check" exit /b %SHORTS_EXIT%
echo.
echo Pencereyi kapatmak icin bir tusa bas.
pause >nul
exit /b %SHORTS_EXIT%
