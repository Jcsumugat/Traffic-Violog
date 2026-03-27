<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ETicket extends Model
{
    protected $table = 'etickets';

    protected $fillable = [
        'violation_id',
        'ticket_number',
        'violator_name',
        'violator_email',
        'violator_phone',
        'fine_amount',
        'due_date',
        'status',
        'sent_via',
        'sent_date',
        'paid_date',
        'payment_reference',
    ];

    protected $casts = [
        'due_date'  => 'date',
        'sent_date' => 'datetime',
        'paid_date' => 'datetime',
        'fine_amount' => 'decimal:2',
    ];

    // =========================================================================
    // RELATIONSHIPS
    // =========================================================================

    public function violation()
    {
        return $this->belongsTo(Violation::class);
    }

public function payments()
{
    return $this->hasMany(Payment::class, 'eticket_id');
}

    // =========================================================================
    // HELPERS
    // =========================================================================

    public function isPaid()
    {
        return $this->status === 'paid';
    }

    public function isOverdue()
    {
        return $this->status !== 'paid' && $this->due_date < now();
    }

    public function getTotalPaid()
    {
        return $this->payments()->sum('amount_paid');
    }
}
