<?php

namespace App\Services;

use App\Models\ETicket;
use App\Models\Violation;

class ETicketService
{
    /**
     * Generate a unique ticket number in the format VLG-YYYYMMDD-XXXXX
     */
    public function generateTicketNumber(): string
    {
        $date   = now()->format('Ymd');
        $prefix = "VLG-{$date}-";

        // Find the highest sequence for today
        $last = ETicket::where('ticket_number', 'LIKE', "{$prefix}%")
            ->orderBy('ticket_number', 'desc')
            ->value('ticket_number');

        $sequence = 1;
        if ($last) {
            $sequence = (int) substr($last, strlen($prefix)) + 1;
        }

        return $prefix . str_pad($sequence, 5, '0', STR_PAD_LEFT);
    }

    /**
     * Generate an e-ticket from a violation record.
     */
    public function generateTicket(Violation $violation): ETicket
    {
        // Load violation type so we can use the base fine
        $violation->loadMissing('violationType');

        $baseFine = $violation->violationType?->base_fine ?? 0;

        // Apply repeat-offense multiplier if attempt_count > 1
        if ($violation->attempt_count > 1 && $violation->violationType) {
            $multiplier = $violation->violationType->repeat_offense_multiplier ?? 1.0;
            $baseFine   = $baseFine * $multiplier;
        }

        $eticket = ETicket::create([
            'violation_id'   => $violation->id,
            'ticket_number'  => $this->generateTicketNumber(),
            'violator_name'  => $violation->violator_name,
            'violator_email' => $violation->violator_contact && str_contains($violation->violator_contact, '@')
                ? $violation->violator_contact
                : null,
            'violator_phone' => $violation->violator_contact && !str_contains($violation->violator_contact, '@')
                ? $violation->violator_contact
                : null,
            'fine_amount'    => $baseFine,
            'due_date'       => now()->addDays(3)->toDateString(),
            'status'         => 'issued',
            'sent_via'       => 'manual',
        ]);

        // Mark the violation as ticketed
        $violation->update(['status' => 'ticketed']);

        return $eticket;
    }
}
