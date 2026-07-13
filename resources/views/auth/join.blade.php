@extends('layouts.app')

@section('title', 'Join | Nurses Group')

@section('styles')
    <link rel="stylesheet" href="{{ asset('css/pages/lostyle.css') }}">
    <style>
        .error { color: #ef4444; font-size: 12px; margin-top: 4px; }
        .tab-btn { flex: 1; background: none; border: none; cursor: pointer; font-size: 14px; padding: 10px; transition: all 0.3s; }
        .tab-btn.active { color: #4f46e5; font-weight: 700; border-bottom: 2px solid #4f46e5; }
        .tab-btn:not(.active) { color: #64748b; font-weight: 400; }
    </style>
@endsection

@section('content')
<div class="login-page-root">
    <header class="page-logo-legacy">
        <a href="{{ route('home') }}">
            <img src="{{ asset('/NSG-Logo.png') }}" alt="Nurses Group" />
        </a>
    </header>

    <main class="login-container-legacy">
        <div class="right-section-legacy">
            <div class="login-box-legacy">
                <h2>Join Nurses Group</h2>
                <p class="sub-text-legacy" style="margin-bottom: 20px">Start your journey as an elite professional.</p>

                <div class="options-legacy" style="border-bottom: 1px solid #e2e8f0; margin-bottom: 20px; display: flex">
                    <button id="show-register" class="tab-btn active">New Account</button>
                    <button id="show-login" class="tab-btn">Sign In</button>
                </div>

                <!-- Registration Form -->
                <form action="{{ route('register') }}" method="POST" id="reg-form">
                    @csrf
                    <input type="hidden" name="redirect" value="apply" />
                    <div class="input-group-legacy">
                        <label>Full Name</label>
                        <input type="text" name="name" placeholder="Your full name" required />
                    </div>
                    <div class="input-group-legacy">
                        <label>Email Address</label>
                        <div style="display: flex; gap: 8px">
                            <input type="email" name="email" id="reg-email" placeholder="name@example.com" required style="flex: 1" />
                            <button type="button" id="send-reg-otp" class="btn-legacy" style="width: auto; padding: 0 15px; margin-top: 0; height: 45px; font-size: 12px">
                                Send OTP
                            </button>
                        </div>
                        <div id="reg-otp-msg" style="display: none; font-size: 11px; color: #16a34a; margin-top: 4px"></div>
                    </div>
                    <div class="input-group-legacy" id="reg-otp-group" style="display: none">
                        <label>Email Verification Code (OTP)</label>
                        <input type="text" name="email_otp" placeholder="Enter 6-digit code" maxlength="6" />
                    </div>
                    <div class="input-group-legacy">
                        <label>Mobile Number</label>
                        <div style="display: flex; gap: 8px">
                            <input type="text" name="phone" id="reg-phone" placeholder="e.g. +447700900123" required style="flex: 1" />
                            <button type="button" id="send-reg-phone-otp" class="btn-legacy" style="width: auto; padding: 0 15px; margin-top: 0; height: 45px; font-size: 12px">
                                Send OTP
                            </button>
                        </div>
                        <div id="reg-phone-otp-msg" style="display: none; font-size: 11px; color: #16a34a; margin-top: 4px"></div>
                    </div>
                    <div class="input-group-legacy" id="reg-phone-otp-group" style="display: none">
                        <label>Mobile Verification Code (OTP)</label>
                        <input type="text" name="phone_otp" placeholder="Enter 6-digit code" maxlength="6" />
                    </div>
                    <button type="submit" class="btn-legacy" id="reg-submit" disabled style="opacity: 0.6">Register & Apply</button>
                </form>

                <!-- Login Form -->
                <form action="{{ route('login') }}" method="POST" id="login-form" style="display: none">
                    @csrf
                    <input type="hidden" name="redirect" value="dashboard" />
                    <div class="input-group-legacy">
                        <label>Email Address</label>
                        <input type="email" name="email" placeholder="name@example.com" required />
                    </div>
                    <button type="submit" class="btn-legacy">Send Login Code</button>
                </form>
            </div>
        </div>
    </main>
</div>
@endsection

@section('scripts')
<script>
$(document).ready(function() {
    $('#show-register').click(function() {
        $('.tab-btn').removeClass('active');
        $(this).addClass('active');
        $('#reg-form').show();
        $('#login-form').hide();
    });

    $('#show-login').click(function() {
        $('.tab-btn').removeClass('active');
        $(this).addClass('active');
        $('#reg-form').hide();
        $('#login-form').show();
    });

    function updateJoinSubmit() {
        const emailReady = $('#reg-otp-group').is(':visible');
        const phoneReady = $('#reg-phone-otp-group').is(':visible');
        $('#reg-submit').prop('disabled', !(emailReady && phoneReady));
        $('#reg-submit').css('opacity', (emailReady && phoneReady) ? 1 : 0.6);
    }

    $('#send-reg-otp').click(function() {
        const email = $('#reg-email').val();
        if (!email) return alert('Please enter your email first.');

        $(this).text('...').prop('disabled', true);
        $.post('{{ route("register.otp.send") }}', {
            _token: '{{ csrf_token() }}',
            email: email
        }).done(function(res) {
            $('#reg-otp-msg').text(res.message).show();
            $('#reg-otp-group').show();
            $('#reg-email').prop('readonly', true);
            $('#send-reg-otp').text('Sent').prop('disabled', true);
            updateJoinSubmit();
        }).fail(function(xhr) {
            alert(xhr.responseJSON?.message || 'Failed to send OTP.');
            $('#send-reg-otp').text('Send OTP').prop('disabled', false);
        });
    });

    $('#send-reg-phone-otp').click(function() {
        const phone = $('#reg-phone').val();
        if (!phone) return alert('Please enter your mobile number first.');

        $(this).text('...').prop('disabled', true);
        $.post('{{ route("register.otp.phone") }}', {
            _token: '{{ csrf_token() }}',
            phone: phone
        }).done(function(res) {
            $('#reg-phone-otp-msg').text(res.message).show();
            $('#reg-phone-otp-group').show();
            $('#reg-phone').prop('readonly', true);
            $('#send-reg-phone-otp').text('Sent').prop('disabled', true);
            updateJoinSubmit();
        }).fail(function(xhr) {
            alert(xhr.responseJSON?.message || 'Failed to send OTP.');
            $('#send-reg-phone-otp').text('Send OTP').prop('disabled', false);
        });
    });
});
</script>
@endsection
