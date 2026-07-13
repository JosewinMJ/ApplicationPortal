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
                <div style="text-align: center; margin-bottom: 24px">
                    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-lock" style="margin: 0 auto 16px"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                    <h2>Reset Password</h2>
                    <p class="sub-text-legacy">Enter your new password below.</p>
                </div>

                <form action="{{ route('password.store') }}" method="POST">
                    @csrf
                    <input type="hidden" name="token" value="{{ $token }}" />
                    
                    <div class="input-group-legacy">
                        <label>Email Address</label>
                        <input type="email" name="email" value="{{ old('email', $email) }}" required readonly />
                        @error('email') <div class="error">{{ $message }}</div> @enderror
                    </div>

                    <div class="input-group-legacy">
                        <label>New Password</label>
                        <input type="password" name="password" placeholder="Minimum 8 characters" required autofocus />
                        @error('password') <div class="error">{{ $message }}</div> @enderror
                    </div>

                    <div class="input-group-legacy">
                        <label>Confirm Password</label>
                        <input type="password" name="password_confirmation" required />
                    </div>

                    <button type="submit" class="btn-legacy" style="margin-top: 10px">Reset Password</button>
                </form>
            </div>
        </div>
    </div>
</div>
@endsection
