<?php

namespace App\Http\Controllers;

use App\Models\ETicket;
use App\Models\Violation;
use App\Services\ETicketService;
use Illuminate\Http\Request;

/**
 * TEMPORARY DEBUG CONTROLLER — remove after fixing.
 *
 * Add this route to routes/web.php:
 *   Route::get('/debug/eticket/{id}', [ETicketDebugController::class, 'debug']);
 *
 * Then visit: http://localhost:8000/debug/eticket/{violation_id}
 */
class ETicketDebugController extends Controller
{
    public function debug($id)
    {
        $output = [];

        // ── 1. Auth check ─────────────────────────────────────────────────────
        $user = auth()->user();
        $output['1_auth'] = $user
            ? ['id' => $user->id, 'role' => $user->role, 'email' => $user->email]
            : 'NOT LOGGED IN';

        if (! $user) {
            return response()->json(['error' => 'Not authenticated', 'debug' => $output], 401);
        }

        // ── 2. Role check ─────────────────────────────────────────────────────
        $output['2_role_check'] = [
            'role'       => $user->role,
            'is_pnp_admin' => $user->role === 'pnp_admin',
        ];

        // ── 3. Find violation ─────────────────────────────────────────────────
        $violation = Violation::find($id);
        $output['3_violation'] = $violation
            ? $violation->toArray()
            : "NOT FOUND — violation ID {$id} does not exist";

        if (! $violation) {
            return response()->json(['debug' => $output], 404);
        }

        // ── 4. Load relationships ─────────────────────────────────────────────
        $violation->load(['violationType', 'eticket']);

        $output['4_violation_type'] = $violation->violationType
            ? $violation->violationType->toArray()
            : 'NULL — violationType relationship returned nothing (check violation_type_id FK)';

        $output['5_existing_eticket'] = $violation->eticket
            ? $violation->eticket->toArray()
            : 'none (good — no duplicate)';

        // ── 5. Status check ───────────────────────────────────────────────────
        $output['6_status_check'] = [
            'current_status'       => $violation->status,
            'can_generate_ticket'  => $violation->status === 'submitted',
        ];

        // ── 6. Try fine calculation manually ─────────────────────────────────
        $type = $violation->violationType;
        if ($type) {
            $base       = (float) $type->base_fine;
            $multiplier = (float) ($type->repeat_offense_multiplier ?? 1.0);
            $attempt    = max(1, (int) $violation->attempt_count);
            $fine       = round($base * pow($multiplier, $attempt - 1), 2);

            $output['7_fine_calc'] = [
                'base_fine'               => $base,
                'repeat_offense_multiplier' => $multiplier,
                'attempt_count'           => $attempt,
                'calculated_fine'         => $fine,
            ];
        } else {
            $output['7_fine_calc'] = 'SKIPPED — no violationType loaded';
        }

        // ── 7. Try ETicketService directly ────────────────────────────────────
        if ($violation->status === 'submitted' && ! $violation->eticket) {
            try {
                $service = new ETicketService();
                $eticket = $service->generateTicket($violation);
                $output['8_generate_result'] = 'SUCCESS — ticket created: ' . $eticket->ticket_number;
            } catch (\Throwable $e) {
                $output['8_generate_result'] = [
                    'error'   => $e->getMessage(),
                    'class'   => get_class($e),
                    'file'    => $e->getFile(),
                    'line'    => $e->getLine(),
                    'trace'   => collect(explode("\n", $e->getTraceAsString()))
                                    ->take(10)
                                    ->values()
                                    ->all(),
                ];
            }
        } else {
            $output['8_generate_result'] = 'SKIPPED — status is not "submitted" OR eticket already exists';
        }

        // ── 8. Check ETickets table directly ──────────────────────────────────
        $output['9_etickets_for_violation'] = ETicket::where('violation_id', $id)->get()->toArray();

        return response()->json($output, 200, ['Content-Type' => 'application/json'], JSON_PRETTY_PRINT);
    }
}