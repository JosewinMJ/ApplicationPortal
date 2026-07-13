<?php

namespace App\Mail;

use App\Models\DocRequest;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class DocumentRequested extends Mailable
{
    use Queueable, SerializesModels;

    public $docRequest;

    public function __construct(DocRequest $docRequest)
    {
        $this->docRequest = $docRequest;
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Document Required: ' . $this->docRequest->doc_name,
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.document_requested',
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
