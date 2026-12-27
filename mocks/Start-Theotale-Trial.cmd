@echo off
cd /d "%~dp0"
node Theotale-Trial-Agent.cjs --open
if errorlevel 1 pause
