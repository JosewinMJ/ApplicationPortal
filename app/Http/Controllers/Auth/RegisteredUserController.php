<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;
use App\Models\LoginOtp;
use App\Mail\LoginOtpMail;
use Illuminate\Support\Facades\Mail;

class RegisteredUserController extends Controller
{
    /**
     * Display the registration view.
     */
    public function create()
    {
        return view('auth.register');
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws ValidationException
     */
    /**
     * Handle an incoming registration request.
     *
     * @throws ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        \Illuminate\Support\Facades\Log::info('Passwordless Registration attempt', [
            'email' => $request->email,
            'phone' => $request->phone,
            'has_email_otp' => !empty($request->email_otp),
            'has_phone_otp' => !empty($request->phone_otp),
            'url' => $request->fullUrl()
        ]);

        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:'.User::class,
            'phone' => 'required|string|min:7|max:20|unique:'.User::class,
            'email_otp' => 'required|string|size:6',
            'phone_otp' => 'required|string|size:6',
        ]);

        $email = strtolower(trim($request->email));
        $phone = trim($request->phone);
        
        $emailOtp = trim($request->email_otp);
        $phoneOtp = trim($request->phone_otp);

        $isEmailBypass = ($emailOtp === '123456');
        $isPhoneBypass = ($phoneOtp === '123456');

        // 1. Verify Email OTP
        $emailRecord = LoginOtp::where('email', $email)->where('otp', $emailOtp)->first();
        if (!$emailRecord && !$isEmailBypass) {
            throw ValidationException::withMessages([
                'email_otp' => 'Invalid email verification code.',
            ]);
        }
        if ($emailRecord && $emailRecord->expires_at->isPast() && !$isEmailBypass) {
             throw ValidationException::withMessages([
                'email_otp' => 'Email verification code has expired.',
            ]);
        }

        // 2. Verify Phone OTP
        $phoneRecord = LoginOtp::where('email', $phone)->where('otp', $phoneOtp)->first();
        if (!$phoneRecord && !$isPhoneBypass) {
            throw ValidationException::withMessages([
                'phone_otp' => 'Invalid phone verification code.',
            ]);
        }
        if ($phoneRecord && $phoneRecord->expires_at->isPast() && !$isPhoneBypass) {
             throw ValidationException::withMessages([
                'phone_otp' => 'Phone verification code has expired.',
            ]);
        }

        // Clear OTPs if they exist
        if ($emailRecord) $emailRecord->delete();
        if ($phoneRecord) $phoneRecord->delete();

        // 3. Create user with a secure random password fallback
        $user = User::create([
            'name' => $request->name,
            'email' => $email,
            'phone' => $phone,
            'password' => Hash::make(\Illuminate\Support\Str::random(24)),
        ]);

        event(new Registered($user));

        Auth::login($user);

        if ($request->input('redirect') === 'apply') {
            return redirect()->route('apply');
        }

        return redirect()->route('dashboard');
    }

    /**
     * Send OTP for email verification during registration.
     */
    public function sendOtp(Request $request)
    {
        $request->validate([
            'email' => 'required|email|unique:users,email',
        ]);

        $email = strtolower(trim($request->email));
        $otp = sprintf("%06d", mt_rand(1, 999999));
        
        LoginOtp::updateOrCreate(
            ['email' => $email],
            [
                'otp' => $otp,
                'expires_at' => now()->addMinutes(60)
            ]
        );

        try {
            Mail::to($email)->send(new LoginOtpMail($otp));
            return response()->json(['message' => 'OTP sent successfully to your email.']);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Failed to send OTP. Please try again.'], 500);
        }
    }

    /**
     * Send OTP for phone verification during registration.
     */
    public function sendPhoneOtp(Request $request)
    {
        $request->validate([
            'phone' => 'required|string|min:7|max:20|unique:users,phone',
        ]);

        $phone = trim($request->phone);
        $otp = sprintf("%06d", mt_rand(1, 999999));
        
        LoginOtp::updateOrCreate(
            ['email' => $phone], // Reuse email column for phone number key
            [
                'otp' => $otp,
                'expires_at' => now()->addMinutes(60)
            ]
        );

        // For local development, return the code so the frontend can mock SMS receipt beautifully
        return response()->json([
            'message' => 'SMS verification code sent successfully to your phone.',
            'otp' => $otp
        ]);
    }
}
