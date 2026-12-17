@echo off
setlocal

cd /d "%~dp0" || exit /b 1
if exist "%ProgramFiles%\nodejs\npm.cmd" set "PATH=%ProgramFiles%\nodejs;%PATH%"
if exist "node_modules\vite\bin\vite.js" (
  where node.exe >nul 2>nul
  if not errorlevel 1 goto launch
)
where npm.cmd >nul 2>nul
if errorlevel 1 (
  echo npm was not found. Install Node.js 22 with npm and run start.cmd again.
  pause
  exit /b 1
)
if not exist "node_modules\.bin\vite.cmd" (
  call npm.cmd ci
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
:launch
echo Open the Local URL shown below. Press Ctrl+C to stop the server.
node.exe node_modules\vite\bin\vite.js --host 127.0.0.1
if errorlevel 1 (
  pause
  exit /b 1
)
