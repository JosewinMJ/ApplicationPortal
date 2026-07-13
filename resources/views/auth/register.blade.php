@extends('layouts.app')

@section('title', 'Register | Nurses Group')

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
                <h2>Create Account</h2>
                <p class="sub-text-legacy">Start your application journey</p>

                <form action="{{ route('register') }}" method="POST" id="register-form">
                    @csrf
                    <input type="hidden" name="redirect" value="apply" />
                    <div class="input-group-legacy">
                        <label>Full Name</label>
                        <input type="text" name="name" placeholder="Enter your name" value="{{ old('name') }}" required />
                        @error('name') <div class="error">{{ $message }}</div> @enderror
                    </div>

                    <div class="input-group-legacy">
                        <label>Email Address</label>
                        <div style="display: flex; gap: 8px">
                            <input type="email" name="email" id="email-field" placeholder="name@example.com" value="{{ old('email') }}" required style="flex: 1" />
                            <button type="button" id="send-otp" class="btn-legacy" style="width: auto; padding: 0 15px; margin-top: 0; height: 45px; font-size: 12px">
                                Send OTP
                            </button>
                        </div>
                        <div id="otp-message" style="display: none; font-size: 11px; color: #16a34a; margin-top: 4px"></div>
                        @error('email') <div class="error">{{ $message }}</div> @enderror
                    </div>

                    <div class="input-group-legacy" id="otp-group" style="display: none">
                        <label>Email Verification Code (OTP)</label>
                        <input type="text" name="email_otp" placeholder="Enter 6-digit code" maxlength="6" />
                        @error('email_otp') <div class="error">{{ $message }}</div> @enderror
                    </div>

                    <div class="input-group-legacy">
                        <label>Mobile Number</label>
                        <div style="display: flex; gap: 8px">
                            <input type="text" name="phone" id="phone-field" placeholder="e.g. +447700900123" value="{{ old('phone') }}" required style="flex: 1" />
                            <button type="button" id="send-phone-otp" class="btn-legacy" style="width: auto; padding: 0 15px; margin-top: 0; height: 45px; font-size: 12px">
                                Send OTP
                            </button>
                        </div>
                        <div id="phone-otp-message" style="display: none; font-size: 11px; color: #16a34a; margin-top: 4px"></div>
                        @error('phone') <div class="error">{{ $message }}</div> @enderror
                    </div>

                    <div class="input-group-legacy" id="phone-otp-group" style="display: none">
                        <label>Mobile Verification Code (OTP)</label>
                        <input type="text" name="phone_otp" placeholder="Enter 6-digit code" maxlength="6" />
                        @error('phone_otp') <div class="error">{{ $message }}</div> @enderror
                    </div>

                    <button type="submit" class="btn-legacy" id="submit-btn" disabled style="margin-top: 20px; opacity: 0.6">Register</button>

                    <p class="register-legacy">
                        Already have an account? <a href="{{ route('login') }}">Sign In</a>
                    </p>
                </form>
            </div>
        </div>
    </div>
</div>
@endsection

@section('scripts')
<script>
$(document).ready(function() {
    function updateSubmitButton() {
        const emailVisible = $('#otp-group').is(':visible');
        const phoneVisible = $('#phone-otp-group').is(':visible');
        $('#submit-btn').prop('disabled', !(emailVisible && phoneVisible));
        $('#submit-btn').css('opacity', (emailVisible && phoneVisible) ? 1 : 0.6);
    }

    $('#send-otp').click(function() {
        const email = $('#email-field').val();
        if (!email) return alert('Please enter your email first.');

        $(this).text('Sending...').prop('disabled', true);
        $.post('{{ route("register.otp.send") }}', {
            _token: '{{ csrf_token() }}',
            email: email
        }).done(function(res) {
            $('#otp-message').text(res.message).show();
            $('#otp-group').show();
            $('#email-field').prop('readonly', true);
            $('#send-otp').text('OTP Sent').prop('disabled', true);
            updateSubmitButton();
        }).fail(function(xhr) {
            alert(xhr.responseJSON?.message || 'Failed to send OTP.');
            $('#send-otp').text('Send OTP').prop('disabled', false);
        });
    });

    $('#send-phone-otp').click(function() {
        const phone = $('#phone-field').val();
        if (!phone) return alert('Please enter your mobile number first.');

        $(this).text('Sending...').prop('disabled', true);
        $.post('{{ route("register.otp.phone") }}', {
            _token: '{{ csrf_token() }}',
            phone: phone
        }).done(function(res) {
            $('#phone-otp-message').text(res.message).show();
            $('#phone-otp-group').show();
            $('#phone-field').prop('readonly', true);
            $('#send-phone-otp').text('OTP Sent').prop('disabled', true);
            updateSubmitButton();
        }).fail(function(xhr) {
            alert(xhr.responseJSON?.message || 'Failed to send OTP.');
            $('#send-phone-otp').text('Send OTP').prop('disabled', false);
        });
    });
});
</script>
@endsection
