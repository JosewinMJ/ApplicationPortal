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
use Inertia\Inertia;
use Inertia\Response;
use App\Models\LoginOtp;
use App\Mail\LoginOtpMail;
use Illuminate\Support\Facades\Mail;

class RegisteredUserController extends Controller
{
    /**
     * Display the registration view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Register');
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        \Illuminate\Support\Facades\Log::info('Registration attempt (SUB)', [
            'email' => $request->email,
            'has_otp' => !empty($request->otp)
        ]);

        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:'.User::class,
            'password' => ['required', 'confirmed', 'min:8'],
            'otp' => 'required|string|size:6',
        ]);

        $email = strtolower(trim($request->email));

        $otpRecord = LoginOtp::where('email', $email)
            ->where('otp', trim($request->otp))
            ->first();

        if (!$otpRecord) {
            throw ValidationException::withMessages([
                'otp' => 'The provided OTP is invalid. Please check your email again.',
            ]);
        }

        if ($otpRecord->expires_at->isPast()) {
             throw ValidationException::withMessages([
                'otp' => 'This security code has expired. Please request a new one.',
            ]);
        }

        // Clear OTP
        $otpRecord->delete();

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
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

        $email = strtolower($request->email);
        $otp = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        
        LoginOtp::updateOrCreate(
            ['email' => $email],
            [
                'otp' => $otp,
                'expires_at' => now()->addMinutes(60)
            ]
        );

        try {
            Mail::to($request->email)->send(new LoginOtpMail($otp));
            return response()->json(['message' => 'OTP sent successfully to your email.']);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Failed to send OTP. Please try again.'], 500);
        }
    }
}
