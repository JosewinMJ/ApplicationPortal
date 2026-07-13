@extends('emails.layout')

@section('content')
    <h2>Question Received</h2>
    <p>Dear {{ $question->name }},</p>
    <p>Thank you for contacting us. We have received your question and our team will get back to you shortly.</p>
    <div style="background: #f8fafc; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0; margin: 24px 0;">
        <strong style="color: #64748b; font-size: 12px; text-transform: uppercase;">Your Question:</strong>
        <p style="margin: 5px 0; color: #1e293b; font-weight: 500;">{{ $question->message }}</p>
    </div>
    <p>Best regards,<br><strong>Nurses Group Team</strong></p>
@endsection
