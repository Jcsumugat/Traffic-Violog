<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ViolationType extends Model
{
    protected $table = 'violation_types';

    protected $fillable = [
        'code',
        'name',
        'description',
        'base_fine',
        'repeat_offense_multiplier',
        'is_active'
    ];

    protected $casts = [
        'base_fine' => 'decimal:2',
        'repeat_offense_multiplier' => 'decimal:2',
        'is_active' => 'boolean',
    ];

    // Relationships
    public function violations()
    {
        return $this->hasMany(Violation::class);
    }
}