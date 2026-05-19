@component('mail::message')
# Traffic Violation Notice

Dear **{{ $eticket->violator_name }}**,

You have been issued an electronic traffic violation ticket by the **PNP Traffic Division**.

@component('mail::panel')
**Ticket Number:** {{ $eticket->ticket_number }}  
**Fine Amount:** ₱{{ number_format($eticket->fine_amount, 2) }}  
**Due Date:** {{ \Carbon\Carbon::parse($eticket->due_date)->format('F d, Y') }}  
**Violation:** {{ $eticket->violation?->violationType?->name ?? 'Traffic Violation' }}  
**Location:** {{ $eticket->violation?->location ?? '—' }}
@endcomponent

Please settle your fine **on or before {{ \Carbon\Carbon::parse($eticket->due_date)->format('F d, Y') }}** to avoid additional penalties.

> Failure to pay on time may result in your ticket being marked **overdue** and may affect your vehicle registration renewal.

If you believe this ticket was issued in error, you may file a dispute at your nearest LGU office.

Thanks,  
**PNP Traffic Violog System**
@endcomponent