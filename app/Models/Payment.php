<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    protected $fillable = [
        'eticket_id',
        'amount_paid',
        'payment_method',
        'payment_date',
        'received_by',
        'reference_number',
        'notes'
    ];

    protected $casts = [
        'amount_paid' => 'decimal:2',
        'payment_date' => 'datetime',
    ];

    // Relationships
    public function eticket()
    {
        return $this->belongsTo(ETicket::class);
    }

    public function receivedBy()
    {
        return $this->belongsTo(Officer::class, 'received_by');
    }
}