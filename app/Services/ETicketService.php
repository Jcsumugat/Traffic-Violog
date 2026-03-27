<?php

namespace App\Services;

use App\Models\ETicket;
use App\Models\Violation;
use Carbon\Carbon;

class ETicketService
{
    /**
     * Generate a unique ticket number.
     * Format: VLG-YYYYMMDD-XXXXX  (e.g. VLG-20260301-00042)
     */
    private function generateTicketNumber(): string
    {
        $prefix = 'VLG-' . now()->format('Ymd') . '-';

        $last = ETicket::where('ticket_number', 'like', $prefix . '%')
            ->orderByDesc('ticket_number')
            ->value('ticket_number');

        $sequence = $last
            ? ((int) substr($last, strrpos($last, '-') + 1)) + 1
            : 1;

        return $prefix . str_pad($sequence, 5, '0', STR_PAD_LEFT);
    }

    /**
     * Calculate the fine amount based on violation type and offense count.
     * Fine = base_fine * (repeat_offense_multiplier ^ (attempt_count - 1))
     */
    private function calculateFine(Violation $violation): float
    {
        $type = $violation->violationType;

        if (! $type) {
            return 0.0;
        }

        $base       = (float) $type->base_fine;
        // FIX: correct column name is repeat_offense_multiplier, not multiplier
        $multiplier = (float) ($type->repeat_offense_multiplier ?? 1.0);
        $attempt    = max(1, (int) $violation->attempt_count);

        return round($base * pow($multiplier, $attempt - 1), 2);
    }

    /**
     * Generate an ETicket for a given Violation.
     * Throws \RuntimeException if a ticket already exists.
     */
    public function generateTicket(Violation $violation): ETicket
    {
        // Ensure violationType is loaded
        $violation->loadMissing('violationType');

        // Guard: only one ticket per violation
        if ($violation->eticket) {
            throw new \RuntimeException('An e-ticket already exists for this violation.');
        }

        $fineAmount = $this->calculateFine($violation);

        // violator_contact may be an email or a phone number — route correctly
        $contact = $violation->violator_contact ?? null;
        $isEmail = $contact && filter_var($contact, FILTER_VALIDATE_EMAIL);

        $eticket = ETicket::create([
            'violation_id'   => $violation->id,
            'ticket_number'  => $this->generateTicketNumber(),
            'violator_name'  => $violation->violator_name,
            'violator_email' => $isEmail ? $contact : null,
            'violator_phone' => $isEmail ? null : $contact,
            'fine_amount'    => $fineAmount,
            'status' => 'issued',
            'sent_via'       => 'manual',
            'due_date' => Carbon::now()->addDays(3)->toDateString(),
        ]);

        // Mark the violation as ticketed
        $violation->update(['status' => 'ticketed']);

        return $eticket;
    }
}
