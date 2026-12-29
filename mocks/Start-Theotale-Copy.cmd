@echo off
cd /d "%~dp0"
set "THEOTALE_PORT=43829"
set "THEOTALE_DATA=%LOCALAPPDATA%\Theotale-Trial-2"
set "THEOTALE_COPY=%LOCALAPPDATA%\Theotale-Trial"
node Theotale-Trial-Agent.cjs --open
if errorlevel 1 pause
