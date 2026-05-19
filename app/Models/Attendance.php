<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Attendance extends Model
{
    protected $table = 'attendance';

    protected $fillable = [
        'officer_id',
        'login_time',
        'logout_time',
        'location_login',
        'location_logout'
    ];

    protected $casts = [
        'login_time' => 'datetime',
        'logout_time' => 'datetime',
    ];

    // ===== RELATIONSHIPS =====

    public function officer()
    {
        return $this->belongsTo(Officer::class);
    }

    // ===== SCOPES =====

    public function scopeByDate($query, $date)
    {
        return $query->whereDate('login_time', $date);
    }

    public function scopeByDateRange($query, $startDate, $endDate)
    {
        return $query->whereBetween('login_time', [$startDate, $endDate]);
    }

    public function scopeByOfficer($query, $officerId)
    {
        return $query->where('officer_id', $officerId);
    }

    public function scopeIncomplete($query)
    {
        return $query->whereNull('logout_time');
    }

    public function scopeComplete($query)
    {
        return $query->whereNotNull('logout_time');
    }

    // ===== HELPER METHODS =====

    public function recordLogout($location = null)
    {
        $this->update([
            'logout_time' => now(),
            'location_logout' => $location
        ]);
        return $this;
    }

    public function getDurationInHours()
    {
        if ($this->logout_time) {
            return $this->logout_time->diffInHours($this->login_time);
        }
        return null;
    }

    public function getDurationInMinutes()
    {
        if ($this->logout_time) {
            return $this->logout_time->diffInMinutes($this->login_time);
        }
        return null;
    }

    public function isStillLoggedIn()
    {
        return is_null($this->logout_time);
    }

    public function getDate()
    {
        return $this->login_time->format('Y-m-d');
    }

    public function getLoginTimeString()
    {
        return $this->login_time->format('H:i:s');
    }

    public function getLogoutTimeString()
    {
        return $this->logout_time?->format('H:i:s') ?? 'Still logged in';
    }

    public function getDurationString()
    {
        if (!$this->logout_time) {
            return 'In progress';
        }

        $hours = $this->getDurationInHours();
        $minutes = $this->logout_time->diffInMinutes($this->login_time) % 60;

        return "{$hours}h {$minutes}m";
    }
}