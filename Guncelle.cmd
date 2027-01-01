@echo off
setlocal
title Ajans Team - Guncelleme
cd /d "%~dp0"
set "GIT_TERMINAL_PROMPT=0"
set "GITEXE=git"
where git >nul 2>nul || set "GITEXE=%ProgramFiles%\Git\cmd\git.exe"
rem Blok tek seferde okunur; guncelleme bu dosyayi degistirse bile guvenle biter.
(
  echo Ajans Team - GitHub'dan guncelleme
  echo.
  "%GITEXE%" --version >nul 2>nul || (
    echo Git bulunamadi. https://gitforwindows.org adresinden Git kur.
    if /I not "%~1"=="--no-pause" pause
    exit /b 1
  )
  "%GITEXE%" pull --ff-only origin main || (
    echo.
    echo GUNCELLEME YAPILAMADI. Yukaridaki mesaja bak.
    echo Internet baglantisi yok veya program dosyalari bu bilgisayarda degistirilmis olabilir.
    echo Kayitlarina ve videolarina dokunulmadi.
    if /I not "%~1"=="--no-pause" pause
    exit /b 1
  )
  echo.
  echo Program guncel. Ofis aciksa kapatip Baslat.cmd ile yeniden ac.
  if /I not "%~1"=="--no-pause" pause
  exit /b 0
)
