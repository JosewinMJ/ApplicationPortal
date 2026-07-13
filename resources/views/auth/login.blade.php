@extends('layouts.app')

@section('title', 'Login | Nurses Group')

@section('styles')
    <link rel="stylesheet" href="{{ asset('css/pages/lostyle.css') }}">
    <style>
        .error { color: #ef4444; font-size: 12px; margin-top: 4px; }
        .captcha-char-legacy { 
            display: inline-block; 
            font-family: 'Courier New', Courier, monospace; 
            font-weight: 800; 
            font-size: 20px; 
            letter-spacing: 4px; 
            user-select: none;
            background: rgba(0,0,0,0.05);
            padding: 4px;
            margin: 0 2px;
            transform: rotate(calc(-5deg + 10deg * var(--rand)));
        }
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
                <h2>Welcome</h2>
                <p class="sub-text-legacy">Sign in to Applicant Dashboard</p>

                @if(session('status'))
                    <div class="status-msg-legacy" style="margin-bottom: 20px; color: #10b981; font-weight: 600">{{ session('status') }}</div>
                @endif

                <form action="{{ route('login') }}" method="POST" id="login-form">
                    @csrf
                    <input type="hidden" name="mode" value="{{ request('mode') }}" />
                    <input type="hidden" name="redirect" value="dashboard" />
                    
                    <div class="input-group-legacy">
                        <label>Email</label>
                        <input type="email" name="email" placeholder="name@example.com" value="{{ old('email') }}" required autofocus />
                        @error('email') <div class="error">{{ $message }}</div> @enderror
                    </div>

                    <div class="captcha-section-legacy">
                        <div class="captcha-display-legacy">
                            <div class="captcha-code-wrapper-legacy" id="captcha-display">
                                <!-- JS will fill this -->
                            </div>
                            <button type="button" id="refresh-captcha" class="refresh-captcha-legacy">
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
                            </button>
                        </div>
                        <div class="input-group-legacy" style="margin-bottom: 0">
                            <input type="text" id="captcha-input" placeholder="Enter the code" required />
                        </div>
                        <div class="error" id="captcha-error" style="display: none">Invalid captcha code (Case Sensitive).</div>
                    </div>

                    <div class="options-legacy">
                        <span style="color: #64748b; font-size: 13px;">You'll receive a one-time login code at your email.</span>
                        <label class="remember-me-legacy">
                            <input type="checkbox" name="remember" />
                            <span>Remember me</span>
                        </label>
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
    let captchaVal = '';

    function generateCaptcha() {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
        captchaVal = '';
        $('#captcha-display').empty();
        for (let i = 0; i < 6; i++) {
            const char = chars.charAt(Math.floor(Math.random() * chars.length));
            captchaVal += char;
            const $span = $('<span class="captcha-char-legacy"></span>').text(char);
            $span.css('--rand', Math.random());
            $('#captcha-display').append($span);
        }
    }

    generateCaptcha();
    $('#refresh-captcha').click(generateCaptcha);

    $('#login-form').submit(function(e) {
        if ($('#captcha-input').val() !== captchaVal) {
            e.preventDefault();
            $('#captcha-error').show();
            generateCaptcha();
            $('#captcha-input').val('');
        }
    });
});
</script>
@endsection
