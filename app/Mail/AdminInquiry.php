<?php

namespace App\Mail;

use App\Models\AdminQuery;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class AdminInquiry extends Mailable
{
    use Queueable, SerializesModels;

    public $query;

    public function __construct(AdminQuery $query)
    {
        $this->query = $query;
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'New Inquiry Regarding Your Application',
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.admin_inquiry',
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
