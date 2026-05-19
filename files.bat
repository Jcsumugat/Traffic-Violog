@echo off
echo Creating Models and Controllers...

REM Create Models with Controllers
php artisan make:model Officer -c
php artisan make:model ViolationType -c
php artisan make:model Violation -c
php artisan make:model ETicket -c
php artisan make:model Payment -c

REM Create Additional Controllers
php artisan make:controller AuthController
php artisan make:controller ViolationController -r
php artisan make:controller ETicketController -r
php artisan make:controller DashboardController
php artisan make:controller PaymentController -r

REM Create Service
php artisan make:service ETicketService

echo.
echo All files created successfully!
echo Models: app/Models/
echo Controllers: app/Http/Controllers/
echo Service: app/Services/
pause

.\create-files.ps1
```

---

## What Gets Created

After running any of these methods, you'll have:
```
app/
├── Models/
│   ├── Officer.php ✅ NEW
│   ├── ViolationType.php ✅ NEW
│   ├── Violation.php ✅ NEW
│   ├── ETicket.php ✅ NEW
│   └── Payment.php ✅ NEW
│
├── Http/Controllers/
│   ├── OfficerController.php ✅ NEW
│   ├── ViolationTypeController.php ✅ NEW
│   ├── ViolationController.php ✅ NEW
│   ├── ETicketController.php ✅ NEW
│   ├── PaymentController.php ✅ NEW
│   ├── AuthController.php ✅ NEW
│   ├── DashboardController.php ✅ NEW
│   └── (Other existing controllers)
│
└── Services/
    └── ETicketService.php ✅ NEW