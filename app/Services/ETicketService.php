<?php

namespace App\Services;

use App\Models\ETicket;
use App\Models\Violation;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Mail;

class ETicketService
{
    /**
     * Generate an E-Ticket from a violation
     */
    public function generateTicket(Violation $violation)
    {
        // Get violation type
        $violationType = $violation->violationType;
        
        // Calculate fine
        $fine = $violationType->base_fine;
        
        // Check for repeat offenses
        $repeatCount = Violation::where('vehicle_plate', $violation->vehicle_plate)
            ->where('status', '!=', 'dismissed')
            ->count();
        
        if ($repeatCount > 1) {
            $fine = $fine * $violationType->repeat_offense_multiplier;
        }
        
        // Generate ticket number
        $ticketNumber = 'TV-' . now()->format('Ym') . '-' . str_pad(rand(1, 9999), 4, '0', STR_PAD_LEFT);
        
        // Create E-Ticket
        $eticket = ETicket::create([
            'violation_id' => $violation->id,
            'ticket_number' => $ticketNumber,
            'violator_name' => $violation->violator_name,
            'violator_email' => $violation->violator_contact,
            'violator_phone' => $violation->violator_contact,
            'fine_amount' => $fine,
            'due_date' => now()->addDays(30),
            'status' => 'issued',
            'sent_date' => now(),
            'sent_via' => 'email'
        ]);
        
        return $eticket;
    }
    
    /**
     * Calculate fine with multipliers
     */
    public function calculateFine($baseAmount, $multiplier = 1.0)
    {
        return $baseAmount * $multiplier;
    }
}