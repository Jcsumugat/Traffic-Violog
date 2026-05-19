<?php

namespace App\Mail;

use App\Models\ETicket;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ETicketNotification extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public ETicket $eticket) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Traffic Violation Notice — {$this->eticket->ticket_number}",
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.eticket-notification',
            with: ['eticket' => $this->eticket],
        );
    }
}