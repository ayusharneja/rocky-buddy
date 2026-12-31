@echo off
title Rocky
cd /d "%~dp0"
py -3 --version >nul 2>&1 && (py -3 brain\rocky.py %* & pause & exit /b)
python --version >nul 2>&1 && (python brain\rocky.py %* & pause & exit /b)
echo.
echo   Rocky needs Python. Get it free from https://www.python.org/downloads/
echo   then open this file again.
echo.
pause
