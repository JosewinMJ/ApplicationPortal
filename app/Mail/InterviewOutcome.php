<?php

namespace App\Mail;

use App\Models\Interview;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class InterviewOutcome extends Mailable
{
    use Queueable, SerializesModels;

    public $interview;
    public $status;

    public function __construct(Interview $interview, string $status)
    {
        $this->interview = $interview;
        $this->status = $status;
    }

    public function envelope(): Envelope
    {
        $subject = 'Interview Outcome: ' . $this->status;
        if ($this->status === 'Completed') {
            $subject = 'Interview Completed - Nurses Group';
        }

        return new Envelope(
            subject: $subject,
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.interview_outcome',
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
