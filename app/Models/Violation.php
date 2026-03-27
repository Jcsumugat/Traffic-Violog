<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Violation extends Model
{
    protected $fillable = [
        'officer_id',
        'vehicle_plate',
        'vehicle_type',
        'violation_type_id',
        'violation_date',
        'location',
        'latitude',
        'longitude',
        'violator_name',
        'violator_contact',
        'violator_sex',
        'violator_address',
        'violator_birthdate',
        'violator_age',
        'vehicle_license_number',
        'description',
        'photo_evidence',
        'status',
        'attempt_count',
    ];

    protected $casts = [
        'violation_date'    => 'date',       // ← 'date' not 'datetime' so toDateString() works
        'violator_birthdate'=> 'date',
        'latitude'          => 'decimal:8',
        'longitude'         => 'decimal:8',
        'attempt_count'     => 'integer',
    ];

    // =========================================================================
    // RELATIONSHIPS
    // =========================================================================

    public function officer()
    {
        return $this->belongsTo(Officer::class);
    }

    public function violationType()
    {
        return $this->belongsTo(ViolationType::class);
    }

    public function eticket()
    {
        return $this->hasOne(ETicket::class);
    }

    // =========================================================================
    // SCOPES
    // =========================================================================

    public function scopeByStatus($query, $status)
    {
        return $query->where('status', $status);
    }

    public function scopeByVehicleType($query, $vehicleType)
    {
        return $query->where('vehicle_type', $vehicleType);
    }

    public function scopeByDateRange($query, $startDate, $endDate)
    {
        return $query->whereBetween('violation_date', [$startDate, $endDate]);
    }

    public function scopeByOfficer($query, $officerId)
    {
        return $query->where('officer_id', $officerId);
    }

    public function scopeByVehiclePlate($query, $plate)
    {
        return $query->where('vehicle_plate', strtoupper($plate));
    }

    public function scopeByViolatorName($query, $name)
    {
        return $query->where('violator_name', 'LIKE', "%{$name}%");
    }

    public function scopeRecorded($query)
    {
        return $query->where('status', 'recorded');
    }

    public function scopeTicketed($query)
    {
        return $query->where('status', 'ticketed');
    }

    public function scopePaid($query)
    {
        return $query->where('status', 'paid');
    }

    public function scopeSearch($query, $term)
    {
        return $query->where('vehicle_plate', 'LIKE', "%{$term}%")
            ->orWhere('violator_name', 'LIKE', "%{$term}%")
            ->orWhere('violator_contact', 'LIKE', "%{$term}%");
    }

    // =========================================================================
    // HELPERS
    // =========================================================================

    public function isRecorded()
    {
        return $this->status === 'recorded';
    }

    public function isTicketed()
    {
        return $this->status === 'ticketed';
    }

    public function isPaid()
    {
        return $this->status === 'paid';
    }

    public function getVehicleViolationCount()
    {
        return self::byVehiclePlate($this->vehicle_plate)
            ->where('status', '!=', 'dismissed')
            ->count();
    }

    public function isRepeatOffense()
    {
        return $this->getVehicleViolationCount() > 1;
    }

    public function incrementAttempt()
    {
        $this->increment('attempt_count');
        return $this;
    }

    public function getRepeatOffenseMultiplier()
    {
        return $this->violationType->repeat_offense_multiplier ?? 1.0;
    }

    public function calculatePenalty()
    {
        $baseFine = $this->violationType->base_fine ?? 0;

        if ($this->isRepeatOffense()) {
            return $baseFine * $this->getRepeatOffenseMultiplier();
        }

        return $baseFine;
    }

    public function updateStatus($newStatus)
    {
        $validStatuses = ['recorded', 'submitted', 'ticketed', 'paid', 'contested', 'dismissed'];

        if (! in_array($newStatus, $validStatuses)) {
            throw new \Exception("Invalid status: {$newStatus}");
        }

        $this->update(['status' => $newStatus]);
        return $this;
    }

    public function getFullDetails()
    {
        return [
            'id'          => $this->id,
            'ticket_number' => $this->eticket->ticket_number ?? null,
            'officer'     => $this->officer->full_name ?? null,
            'recorded_at' => $this->created_at,
            'violator'    => [
                'name'      => $this->violator_name,
                'sex'       => $this->violator_sex,
                'address'   => $this->violator_address,
                'birthdate' => $this->violator_birthdate,
                'age'       => $this->violator_age,
                'contact'   => $this->violator_contact,
            ],
            'vehicle'     => [
                'type'           => $this->vehicle_type,
                'plate'          => $this->vehicle_plate,
                'license_number' => $this->vehicle_license_number,
            ],
            'violation'   => [
                'type'        => $this->violationType->name ?? null,
                'date'        => $this->violation_date,
                'location'    => $this->location,
                'latitude'    => $this->latitude,
                'longitude'   => $this->longitude,
                'description' => $this->description,
            ],
            'evidence'    => [
                'photo_url' => $this->photo_evidence,
            ],
            'penalty'     => [
                'amount'    => $this->calculatePenalty(),
                'attempts'  => $this->attempt_count,
                'is_repeat' => $this->isRepeatOffense(),
            ],
            'status'      => $this->status,
        ];
    }

    public function getViolationHistory()
    {
        return self::byVehiclePlate($this->vehicle_plate)
            ->where('status', '!=', 'dismissed')
            ->orderBy('violation_date', 'desc')
            ->get();
    }

    /**
     * Get all violations for the same plate number.
     * Used by ViolationController@show → passed to Show.jsx offense history timeline.
     */
    public function getOffenseHistory()
    {
        if (! $this->vehicle_plate) {
            return collect([$this]);
        }

        return self::where('vehicle_plate', $this->vehicle_plate)
            ->with(['officer'])
            ->orderBy('violation_date')
            ->get();
    }
}