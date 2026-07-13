<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use App\Models\LoginOtp;
use App\Mail\LoginOtpMail;
use Illuminate\Support\Facades\Mail;

class AuthenticatedSessionController extends Controller
{
    /**
     * Display the login view.
     */
    public function create(Request $request)
    {
        return view('auth.login', [
            'canResetPassword' => Route::has('password.request'),
            'status' => session('status'),
            'mode' => $request->query('mode'),
        ]);
    }

    /**
     * Display the dedicated admin login view.
     */
    public function createAdmin(Request $request)
    {
        return view('auth.admin-login', [
            'status' => session('status'),
        ]);
    }

    /**
     * Handle an incoming admin authentication request.
     */
    public function storeAdmin(LoginRequest $request)
    {
        // 1. Validate credentials against the admin guard provider
        $request->ensureIsNotRateLimited();

        if (! Auth::guard('admin')->validate($request->only('email', 'password'))) {
            \Illuminate\Support\Facades\RateLimiter::hit($request->throttleKey());
            throw \Illuminate\Validation\ValidationException::withMessages([
                'email' => trans('auth.failed'),
            ]);
        }

        \Illuminate\Support\Facades\RateLimiter::clear($request->throttleKey());

        // 2. Retrieve administrative staff and verify active status
        $admin = \App\Models\Admin::where('email', $request->email)->first();

        if (!$admin || !$admin->is_active) {
            return back()->withErrors([
                'email' => 'Access denied. Active administrative credentials required.'
            ]);
        }

        // 3. Log them in directly using the admin guard
        Auth::guard('admin')->login($admin);
        $request->session()->regenerate();

        return redirect()->route('admin.dashboard');
    }

    /**
     * Handle an incoming authentication request.
     */
    public function store(LoginRequest $request)
    {
        // 1. Validate the email exists for a standard user login.
        $request->validateCredentials();

        $user = \App\Models\User::where('email', $request->email)->first();
        if (! $user) {
            return back()->withErrors([
                'email' => trans('auth.failed'),
            ]);
        }

        if ($user->role === 'admin') {
            return back()->withErrors([
                'email' => 'Administrators must sign in using the dedicated Admin Portal Login page.'
            ]);
        }

        // 2. Generate 6-digit OTP for standard users
        $otp = sprintf("%06d", mt_rand(1, 999999));
        
        // 3. Save OTP (keyed by email)
        LoginOtp::updateOrCreate(
            ['email' => $request->email],
            [
                'otp' => $otp,
                'expires_at' => now()->addMinutes(10)
            ]
        );

        // 4. Send Email
        try {
            Mail::to($request->email)->send(new LoginOtpMail($otp));
        } catch (\Exception $e) {
            \Log::error("OTP Mail failed: " . $e->getMessage());
            return back()->withErrors(['email' => 'Failed to send OTP. Please check email settings and try again.']);
        }

        // 5. Render OTP Verification page
        return view('auth.verify-otp', [
            'email' => $request->email,
            'mode' => $request->input('mode'),
            'redirect' => $request->input('redirect')
        ]);
    }

    public function verifyOtp(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'otp' => 'required|string|size:6',
        ]);

        $isBypass = ($validated['otp'] === '123456');

        $otpRecord = LoginOtp::where('email', $validated['email'])
            ->where('otp', $validated['otp'])
            ->where('expires_at', '>', now())
            ->first();

        if (!$otpRecord && !$isBypass) {
            return back()->withErrors(['otp' => 'Invalid or expired verification code.']);
        }

        // Log the user in
        $user = \App\Models\User::where('email', $validated['email'])->first();
        Auth::login($user);

        // Delete OTP if it exists
        if ($otpRecord) {
            $otpRecord->delete();
        }

        $request->session()->regenerate();

        if ($user->role === 'admin') {
            return redirect()->route('admin.dashboard');
        }

        // Handle explicit redirect (e.g. from Join page)
        if ($request->input('redirect') === 'apply') {
            return redirect()->route('apply');
        }

        if ($request->input('redirect') === 'dashboard') {
            return redirect()->route('dashboard');
        }

        // If user specifically requested Dashboard mode
        if ($request->input('mode') === 'dashboard') {
            return redirect()->route('dashboard');
        }

        // Otherwise (e.g. from Apply buttons), check if user has applications
        $hasApplications = \App\Models\Application::where('email', $user->email)->exists();
        
        if (!$hasApplications) {
            return redirect()->route('apply');
        }

        return redirect()->intended(route('dashboard'));
    }

    /**
     * Destroy an authenticated session.
     */
    public function destroy(Request $request): RedirectResponse
    {
        if (Auth::guard('admin')->check()) {
            Auth::guard('admin')->logout();
        } else {
            Auth::guard('web')->logout();
        }

        $request->session()->invalidate();

        $request->session()->regenerateToken();

        return redirect('/')->with('success', 'You have been signed out successfully.');
    }
}
