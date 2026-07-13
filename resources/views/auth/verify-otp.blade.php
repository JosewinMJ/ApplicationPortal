@extends('layouts.app')

@section('title', 'Verify Identity | Nurses Group')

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
                <div style="text-align: center; margin-bottom: 24px">
                    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-shield-check" style="margin: 0 auto 16px"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>
                    <h2>Verify Your Identity</h2>
                    <p class="sub-text-legacy">A 6-digit code has been sent to <br/><strong>{{ $email }}</strong></p>
                </div>

                <form action="{{ route('login.otp.verify') }}" method="POST">
                    @csrf
                    <input type="hidden" name="email" value="{{ $email }}" />
                    <input type="hidden" name="mode" value="{{ $mode }}" />
                    <input type="hidden" name="redirect" value="{{ $redirect }}" />

                    <div class="input-group-legacy">
                        <label>Enter Security Code</label>
                        <input 
                            type="text" 
                            name="otp"
                            placeholder="000000" 
                            maxLength="6"
                            required 
                            autoFocus
                            style="text-align: center; font-size: 24px; letter-spacing: 8px; font-weight: bold"
                        />
                        @error('otp') <div class="error">{{ $message }}</div> @enderror
                    </div>

                    <button type="submit" class="btn-legacy" style="margin-top: 10px">Verify & Sign In</button>

                    <div style="text-align: center; margin-top: 20px">
                        <a href="{{ route('login') }}" class="sub-text-legacy" style="display: flex; align-items: center; justify-content: center; gap: 8px; text-decoration: none">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-left"><line x1="19" x2="5" y1="12" y2="12"/><polyline points="12 19 5 12 12 5"/></svg> Back to Login
                        </a>
                    </div>
                </form>
            </div>
        </div>
    </div>
</div>
@endsection
