@extends('emails.layout')

@section('content')
    <h2>Application Received</h2>
    <p>Dear {{ $application->name }},</p>
    <p>We have received your application for the <strong>{{ $application->role }}</strong> position.</p>
    <p>Your Application ID is: <strong>{{ $application->id }}</strong>.</p>
    <p>You can track your application status by logging into your dashboard.</p>
    <div style="text-align: center; margin-top: 30px;">
        <a href="{{ config('app.url') }}/dashboard" style="background: #2563eb; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">View Dashboard</a>
    </div>
    <p style="margin-top: 30px;">Best regards,<br><strong>Nurses Group Recruitment Team</strong></p>
@endsection
