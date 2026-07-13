@extends('layouts.app')

@section('title', 'Email Verification | Nurses Group')

@section('styles')
    <link rel="stylesheet" href="{{ asset('css/pages/lostyle.css') }}">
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
                    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-mail" style="margin: 0 auto 16px"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                    <h2>Verify Your Email</h2>
                    <p class="sub-text-legacy">Thanks for signing up! Before getting started, could you verify your email address by clicking on the link we just emailed to you? If you didn't receive the email, we will gladly send you another.</p>
                </div>

                @if (session('status') == 'verification-link-sent')
                    <div class="status-msg-legacy" style="color: #10b981; margin-bottom: 20px; font-weight: 600">
                        A new verification link has been sent to the email address you provided during registration.
                    </div>
                @endif

                <div style="display: flex; flex-direction: column; gap: 16px">
                    <form method="POST" action="{{ route('verification.send') }}">
                        @csrf
                        <button type="submit" class="btn-legacy">Resend Verification Email</button>
                    </form>

                    <form method="POST" action="{{ route('logout') }}">
                        @csrf
                        <button type="submit" class="btn-legacy" style="background: #64748b">Log Out</button>
                    </form>
                </div>
            </div>
        </div>
    </div>
</div>
@endsection
