@extends('layouts.app')

@section('title', 'Reset Password | Nurses Group')

@section('styles')
    <link rel="stylesheet" href="{{ asset('css/pages/lostyle.css') }}">
    <style>
        .error { color: #ef4444; font-size: 12px; margin-top: 4px; }
    </style>
@endsection

@section('content')
<div class="login-page-root">
    <div class="login-container-legacy">
        <a href="{{ route('home') }}" class="page-logo-legacy">
            <img src="{{ asset('/NSG-Logo.png') }}" alt="Nurses Group" />
        </a>

        <div class="right-section-legacy">
            <div class="login-box-legacy">
                <div style="text-align: center; margin-bottom: 24px" id="header-area">
                    <svg id="header-icon-email" xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-mail" style="margin: 0 auto 16px"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                    <svg id="header-icon-otp" xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-shield-check" style="margin: 0 auto 16px; display: none"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>
                    <h2 id="title-text">Password Recovery</h2>
                    <p class="sub-text-legacy" id="subtitle-text">Enter your email to receive a security code.</p>
                </div>

                <div id="status-box" class="status-msg-legacy" style="display: none; color: #10b981; text-align: center; margin-bottom: 15px; font-size: 13px; background: rgba(16, 185, 129, 0.1); padding: 10px; border-radius: 4px"></div>

                <!-- Step 1: Send OTP -->
                <form id="otp-send-form">
                    @csrf
                    <div class="input-group-legacy">
                        <label>Email Address</label>
                        <input type="email" name="email" id="email-field" placeholder="Enter your registered email" required autofocus />
                        <div class="error" id="email-error"></div>
                    </div>
                    <button type="submit" class="btn-legacy" style="margin-top: 10px" id="send-btn">Send Security Code</button>
                    <div style="text-align: center; margin-top: 20px">
                        <a href="{{ route('login') }}" class="sub-text-legacy" style="display: flex; align-items: center; justify-content: center; gap: 8px; text-decoration: none">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-left"><line x1="19" x2="5" y1="12" y2="12"/><polyline points="12 19 5 12 12 5"/></svg> Back to Login
                        </a>
                    </div>
                </form>

                <!-- Step 2: Reset Password -->
                <form id="password-reset-form" style="display: none">
                    @csrf
                    <input type="hidden" name="email" id="email-hidden" />
                    <div class="input-group-legacy">
                        <label>Security Code</label>
                        <input type="text" name="otp" id="otp-field" placeholder="000000" maxlength="6" required style="text-align: center; font-size: 20px; letter-spacing: 4px" />
                        <div class="error" id="otp-error"></div>
                    </div>
                    <div class="input-group-legacy">
                        <label>New Password</label>
                        <input type="password" name="password" placeholder="Minimum 8 characters" required />
                    </div>
                    <div class="input-group-legacy">
                        <label>Confirm Password</label>
                        <input type="password" name="password_confirmation" placeholder="Repeat your password" required />
                    </div>
                    <button type="submit" class="btn-legacy" style="margin-top: 10px" id="reset-btn">Reset Password</button>
                    <div style="text-align: center; margin-top: 20px">
                        <button type="button" id="back-to-step1" class="sub-text-legacy" style="display: flex; align-items: center; justify-content: center; gap: 8px; text-decoration: none; background: none; border: none; width: 100%; cursor: pointer">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-left"><line x1="19" x2="5" y1="12" y2="12"/><polyline points="12 19 5 12 12 5"/></svg> Use a different email
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</div>
@endsection

@section('scripts')
<script>
$(document).ready(function() {
    $('#otp-send-form').submit(function(e) {
        e.preventDefault();
        const email = $('#email-field').val();
        $('#send-btn').text('Sending...').prop('disabled', true);
        $('#email-error').text('');

        $.post('{{ route("password.otp.send") }}', {
            _token: '{{ csrf_token() }}',
            email: email
        }).done(function() {
            $('#otp-send-form').hide();
            $('#password-reset-form').show();
            $('#email-hidden').val(email);
            $('#header-icon-email').hide();
            $('#header-icon-otp').show();
            $('#title-text').text('Reset Password');
            $('#subtitle-text').text('Enter the code from your email and your new password.');
            $('#status-box').text('Security code sent to your email.').show();
        }).fail(function(xhr) {
            $('#email-error').text(xhr.responseJSON?.errors?.email?.[0] || 'Failed to send OTP.');
            $('#send-btn').text('Send Security Code').prop('disabled', false);
        });
    });

    $('#password-reset-form').submit(function(e) {
        e.preventDefault();
        $('#reset-btn').text('Updating...').prop('disabled', true);
        $('#otp-error').text('');

        $.post('{{ route("password.otp.reset") }}', $(this).serialize())
        .done(function() {
            window.location.href = '{{ route("login") }}?status=Password reset successfully.';
        }).fail(function(xhr) {
            $('#otp-error').text(xhr.responseJSON?.message || 'Invalid or expired code.');
            $('#reset-btn').text('Reset Password').prop('disabled', false);
        });
    });

    $('#back-to-step1').click(function() {
        $('#password-reset-form').hide();
        $('#otp-send-form').show();
        $('#header-icon-otp').hide();
        $('#header-icon-email').show();
        $('#title-text').text('Password Recovery');
        $('#subtitle-text').text('Enter your email to receive a security code.');
        $('#status-box').hide();
        $('#send-btn').text('Send Security Code').prop('disabled', false);
    });
});
</script>
@endsection
