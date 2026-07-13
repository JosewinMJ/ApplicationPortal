@extends('emails.layout')

@section('content')
    <h2 style="color: #2c5282; font-size: 24px; margin-bottom: 20px; text-align: center;">Secure Login Verification</h2>
    <p style="font-size: 16px; color: #334155;">Hello,</p>
    <p style="font-size: 16px; color: #334155; line-height: 1.6;">To finalize your secure sign-in to the Nurses Group Portal, please enter the following 6-digit security code:</p>
    
    <div style="text-align: center; margin: 35px 0;">
        <div style="display: inline-block; font-size: 38px; font-weight: 800; letter-spacing: 10px; color: #2c5282; background: #ebf8ff; padding: 20px 40px; border-radius: 12px; border: 2px solid #bee3f8; font-family: 'Courier New', monospace;">
            {{ $otp }}
        </div>
    </div>
    
    <p style="font-size: 15px; color: #475569; line-height: 1.6;">This code is valid for <strong>60 minutes</strong>. For security reasons, do not share this code with anyone.</p>
    
    <p style="margin-top: 30px; font-size: 13px; color: #64748b;">
        Nurses Group UK • Recruitment & Staffing Excellence
    </p>
@endsection
