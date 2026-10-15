@echo off
title SpectraPulse Studio Engine
echo =======================================================
echo   Starting SpectraPulse Studio Engine...
echo   Direct Hardware Driver + Spatial LED Canvas
echo =======================================================
cd /d "%~dp0"

start http://localhost:3333
node src/server.js
pause
