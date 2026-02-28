<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class Officer extends Authenticatable
{
    use HasFactory, HasApiTokens, Notifiable;

    protected $table = 'officers';

    protected $fillable = [
        'username',
        'email',
        'password',
        'first_name',
        'last_name',
        'sex',
        'address',
        'birthdate',
        'badge_number',
        'rank',
        'department',
        'role',
        'phone',
        'is_active'
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
        'is_active' => 'boolean',
        'last_login' => 'datetime',
        'birthdate' => 'date',
    ];

    // ===== RELATIONSHIPS =====

    public function violations()
    {
        return $this->hasMany(Violation::class);
    }

    public function paymentsReceived()
    {
        return $this->hasMany(Payment::class, 'received_by');
    }

    public function attendance()
    {
        return $this->hasMany(Attendance::class);
    }

    // ===== SCOPES =====

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeByRole($query, $role)
    {
        return $query->where('role', $role);
    }

    public function scopeByDepartment($query, $department)
    {
        return $query->where('department', $department);
    }

    public function scopeSearch($query, $term)
    {
        return $query->where('first_name', 'LIKE', "%{$term}%")
                     ->orWhere('last_name', 'LIKE', "%{$term}%")
                     ->orWhere('badge_number', 'LIKE', "%{$term}%")
                     ->orWhere('username', 'LIKE', "%{$term}%");
    }

    // ===== ATTRIBUTES =====

    public function getFullNameAttribute()
    {
        return "{$this->first_name} {$this->last_name}";
    }

    // ===== ROLE CHECKING METHODS =====

    public function isAdmin()
    {
        return in_array($this->role, ['pnp_admin', 'lgu_admin']);
    }

    public function isOfficer()
    {
        return $this->role === 'officer';
    }

    public function isPNPAdmin()
    {
        return $this->role === 'pnp_admin';
    }

    public function isLGUAdmin()
    {
        return $this->role === 'lgu_admin';
    }

    // ===== STATISTICS METHODS =====

    public function getTotalViolationsCount()
    {
        return $this->violations()->count();
    }

    public function getViolationsForDateRange($startDate, $endDate)
    {
        return $this->violations()
            ->whereBetween('violation_date', [$startDate, $endDate])
            ->count();
    }

    public function getTotalPaymentsReceived()
    {
        return $this->paymentsReceived()->sum('amount_paid') ?? 0;
    }

    public function getViolationsThisMonth()
    {
        return $this->violations()
            ->whereMonth('violation_date', now()->month)
            ->whereYear('violation_date', now()->year)
            ->count();
    }

    public function getTotalHoursWorked()
    {
        return $this->attendance()
            ->whereNotNull('logout_time')
            ->get()
            ->sum(function($record) {
                return $record->getDurationInHours();
            });
    }

    // ===== ACTION METHODS =====

    public function recordLogin()
    {
        $this->update(['last_login' => now()]);
        return $this;
    }

    public function setActive($isActive = true)
    {
        $this->update(['is_active' => $isActive]);
        return $this;
    }

    public function getStatistics()
    {
        return [
            'total_violations' => $this->getTotalViolationsCount(),
            'violations_this_month' => $this->getViolationsThisMonth(),
            'total_payments_received' => $this->getTotalPaymentsReceived(),
            'total_hours_worked' => $this->getTotalHoursWorked(),
            'last_login' => $this->last_login,
            'is_active' => $this->is_active,
        ];
    }
}