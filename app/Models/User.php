<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory, Notifiable;

    /**
     * Point to the officers table.
     * Laravel auth requires a User model — this bridges it to our officers table.
     */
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
        'is_active',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'password'   => 'hashed',
        'birthdate'  => 'date',
        'is_active'  => 'boolean',
        'last_login' => 'datetime',
    ];

    // -------------------------------------------------------------------------
    // Role Helpers
    // -------------------------------------------------------------------------

    public function isOfficer(): bool
    {
        return $this->role === 'officer';
    }

    public function isPNPAdmin(): bool
    {
        return $this->role === 'pnp_admin';
    }

    public function isLGUAdmin(): bool
    {
        return $this->role === 'lgu_admin';
    }

    // -------------------------------------------------------------------------
    // Relationships
    // -------------------------------------------------------------------------

    public function violations()
    {
        return $this->hasMany(Violation::class, 'officer_id');
    }

    public function attendance()
    {
        return $this->hasMany(Attendance::class, 'officer_id');
    }
}