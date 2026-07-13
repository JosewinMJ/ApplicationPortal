@extends('emails.layout')

@section('content')
    <h2>Your Question has been Answered</h2>
    <p>Dear {{ $question->name }},</p>
    <p>An administrator has responded to the question you submitted on our platform.</p>
    
    <div style="background: #f8fafc; padding: 20px; border-radius: 12px; margin: 20px 0; border-left: 4px solid #2563eb;">
        <p style="margin: 0; font-size: 14px; color: #64748b;"><strong>Your Question:</strong></p>
        <p style="margin: 10px 0 20px 0; font-style: italic;">"{{ $question->message }}"</p>
        
        <p style="margin: 0; font-size: 14px; color: #64748b;"><strong>Admin Response:</strong></p>
        <p style="margin: 10px 0 0 0; font-weight: 500;">{{ $question->answer }}</p>
    </div>

    <p>If you have further inquiries, feel free to contact us again or log in to your dashboard.</p>
    
    <div style="text-align: center; margin-top: 30px;">
        <a href="{{ config('app.url') }}/dashboard" class="btn">Go to Dashboard</a>
    </div>
    
    <p style="margin-top: 30px;">Best regards,<br><strong>Nurses Group Support Team</strong></p>
@endsection
