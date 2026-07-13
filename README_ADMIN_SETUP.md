# Admin Dashboard Setup (Windows)

This project uses PHP and Laravel. If you see `Windows cannot find 'php'`, your shell cannot find the PHP executable.

## Recommended: Use XAMPP
1. Open **XAMPP Control Panel**.
2. Start **Apache** and **MySQL**.
3. Open your browser:
   - `http://localhost/ApplicaitonPortal_backup/public/admin`

## Start the Laravel server from the project folder
Open a terminal and run:
```cmd
cd C:\xampp\htdocs\ApplicaitonPortal_backup
start-admin-dashboard.bat
```

## What the batch file does
- If `php` is available, it runs `php artisan serve --host=localhost --port=8000`
- Otherwise it tries `C:\xampp\php\php.exe`
- If successful, open: `http://localhost:8000/admin`

## If `composer` is missing
Install Composer from https://getcomposer.org/download and run:
```cmd
cd C:\xampp\htdocs\ApplicaitonPortal_backup
composer install
```

## Notes
- If you use XAMPP and want the project on `http://localhost` directly, make sure `ApplicaitonPortal_backup` is inside `C:\xampp\htdocs`
- If you want, I can also add a PowerShell script to update your PATH automatically.
