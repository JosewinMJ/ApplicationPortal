@extends('layouts.app')

@section('title', 'Admin Login | Nurses Group')

@section('styles')
    <link rel="stylesheet" href="{{ asset('css/pages/lostyle.css') }}">
    <style>
        .error { color: #ef4444; font-size: 12px; margin-top: 4px; }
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
                <p class="sub-text-legacy">Sign in to Admin Dashboard</p>

                @if(session('status'))
                    <div class="status-msg-legacy" style="margin-bottom: 20px; color: #10b981; font-weight: 600">{{ session('status') }}</div>
                @endif

                <form action="{{ route('admin.login.store') }}" method="POST" id="admin-login-form">
                    @csrf
                    
                    <div class="input-group-legacy">
                        <label>Admin Email</label>
                        <input type="email" name="email" placeholder="admin@nursesgroup.co.uk" value="{{ old('email') }}" required autofocus />
                        @error('email') <div class="error">{{ $message }}</div> @enderror
                    </div>

                    <div class="input-group-legacy">
                        <label>Password</label>
                        <div class="password-wrapper-legacy">
                            <input type="password" name="password" placeholder="Enter your password" required id="password-field" />
                            <button type="button" class="password-toggle-legacy" id="toggle-password">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-eye" id="eye-icon"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                            </button>
                        </div>
                        @error('password') <div class="error">{{ $message }}</div> @enderror
                    </div>

                    <button type="submit" class="btn-legacy">Sign In to Dashboard</button>
                </form>
            </div>
        </div>
    </main>
</div>
@endsection

@section('scripts')
<script>
$(document).ready(function() {
    $('#toggle-password').click(function() {
        const field = $('#password-field');
        if (field.attr('type') === 'password') {
            field.attr('type', 'text');
            $('#eye-icon').html('<path d="M9.88 9.88 15.12 15.12M17.36 17.36 20 20M4.14 4.14 2 2M15 15l1.5 1.5M12 12l.5.5M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/><line x1="2" x2="22" y1="2" y2="22"/>');
        } else {
            field.attr('type', 'password');
            $('#eye-icon').html('<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>');
        }
    });
});
</script>
@endsection
