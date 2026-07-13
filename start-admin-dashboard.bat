@echo off
cd /d "%~dp0"
setlocal

REM Check if php exists on PATH
php -v >nul 2>&1
if %ERRORLEVEL% == 0 (
    echo Found php on PATH.
    php artisan serve --host=localhost --port=8000
    goto :eof
)

REM Fallback to XAMPP PHP
set XAMPP_PHP=C:\xampp\php\php.exe
if exist "%XAMPP_PHP%" (
    echo Using XAMPP PHP at %XAMPP_PHP%
    "%XAMPP_PHP%" artisan serve --host=localhost --port=8000
    goto :eof
)

echo PHP was not found on PATH and XAMPP PHP was not found at %XAMPP_PHP%.
echo Please install PHP or update your PATH environment variable.
pause
