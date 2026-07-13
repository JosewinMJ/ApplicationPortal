<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

use App\Models\Application;
use App\Models\StatusHistory;
use App\Mail\ApplicationConfirmation;
use Illuminate\Support\Facades\Mail;
use Carbon\Carbon;

class ApplicationController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email|max:60',
            'name' => 'required|string|max:100',
            'role' => 'required|string|max:30',
            'phone' => 'required|string|max:50',
            'address' => 'required|string',
            'nationality' => 'required|string|max:100',
            'degree' => 'nullable|string|max:100',
            'university' => 'nullable|string|max:100',
            'country' => 'nullable|string|max:100',
            'experience' => 'nullable|string',
            'specialty' => 'nullable|string|max:100',
            'workplace' => 'nullable|string|max:100',
            'shift' => 'nullable|string|max:100',
            'availability' => 'nullable|string|max:100',
            'nmc_pin' => 'nullable|string|max:20',
            'documents' => 'nullable|array',
            'cvData' => 'nullable|file|mimes:pdf|max:5120',
        ]);

        $email = $validated['email'];
        $name = $validated['name'];
        $role = $validated['role'];

        // 1. Check for active application for SAME role
        // Active means: Pending, Interview Scheduled, or already Accepted.
        $existing = Application::where(function($query) use ($email, $name) {
                $query->whereRaw('LOWER(email) = ?', [strtolower($email)])
                      ->orWhereRaw('LOWER(name) = ?', [strtolower($name)]);
            })
            ->whereRaw('LOWER(role) = ?', [strtolower($role)])
            ->whereIn('status', ['Pending', 'Interview Scheduled', 'Accepted'])
            ->first();

        if ($existing) {
            $statusMsg = $existing->status === 'Accepted' ? 'already been accepted' : 'currently in progress';
            return back()->withErrors(['role' => "Duplicate Application: You already have a submission for the $role position that has $statusMsg."]);
        }

        // 2. Check for rejection within 30 days
        $thirtyDaysAgo = Carbon::now()->subDays(30);
        $lastReject = StatusHistory::whereHas('application', function($query) use ($email, $name, $role) {
                $query->where(function($q) use ($email, $name) {
                    $q->whereRaw('LOWER(email) = ?', [strtolower($email)])
                      ->orWhereRaw('LOWER(name) = ?', [strtolower($name)]);
                })->whereRaw('LOWER(role) = ?', [strtolower($role)]);
            })
            ->where('new_status', 'Rejected')
            ->where('created_at', '>', $thirtyDaysAgo)
            ->latest()
            ->first();

        if ($lastReject) {
            $daysLeft = Carbon::now()->diffInDays($lastReject->created_at->addDays(30));
            return back()->withErrors(['role' => "Your previous application for the $role position was recently rejected. You can re-apply in $daysLeft day(s)."]);
        }

        // Generate ID (YYMMNNNN)
        $prefix = date('ym');
        $minId = (int)($prefix . "0000");
        $maxId = (int)($prefix . "9999");

        $maxExistingId = Application::where('id', '>', $minId)->where('id', '<=', $maxId)->max('id');
        $nextId = $maxExistingId ? $maxExistingId + 1 : $minId + 1;

        $application = Application::create(array_merge($validated, [
            'id' => $nextId,
            'status' => 'Pending',
            'applied_date' => now(),
            'documents_json' => '{}'
        ]));

        // Sync to User Profile (Master Data)
        \App\Models\UserProfile::updateOrCreate(
            ['user_id' => auth()->id()],
            [
                'email' => $validated['email'],
                'phone' => $validated['phone'],
                'address' => $validated['address'],
                'nationality' => $validated['nationality'],
                'degree' => $validated['degree'] ?? null,
                'university' => $validated['university'] ?? null,
                'country' => $validated['country'] ?? null,
                'specialty' => $validated['specialty'] ?? null,
                'experience' => $validated['experience'] ?? null,
                'nmc_pin' => $validated['nmc_pin'] ?? null,
            ]
        );

        // Handle File Upload
        if ($request->hasFile('cvData')) {
            $path = $request->file('cvData')->store('cvs', 'public');
            $application->update([
                'documents_json' => [
                    'cv' => [
                        'name' => $request->input('cvName'),
                        'path' => $path
                    ]
                ]
            ]);
        }

        // Send confirmation email
        try {
            Mail::to($email)->send(new ApplicationConfirmation($application));
        } catch (\Exception $e) {
            \Log::error("Mail failed: " . $e->getMessage());
        }

        return redirect()->route('dashboard')->with('success', 'Application submitted successfully!');
    }

    public function withdraw(Request $request)
    {
        $validated = $request->validate([
            'id' => 'required|exists:applications,id',
        ]);

        $application = Application::where('id', $validated['id'])
            ->where('email', auth()->user()->email) // Security: check email match
            ->firstOrFail();

        if (in_array($application->status, ['Accepted', 'Rejected', 'Withdrawn'])) {
            return back()->withErrors(['status' => 'You cannot withdraw an application that has already been finalized.']);
        }

        $oldStatus = $application->status;
        $application->update(['status' => 'Withdrawn']);

        StatusHistory::create([
            'application_id' => $application->id,
            'applicant_email' => $application->email,
            'old_status' => $oldStatus,
            'new_status' => 'Withdrawn',
            'changed_by' => 'User (Self)',
        ]);

        // Email Notification
        try {
            \Illuminate\Support\Facades\Mail::to($application->email)->send(new \App\Mail\ApplicationWithdrawn($application));
        } catch (\Exception $e) {
            \Log::error("Failed to send withdrawal email: " . $e->getMessage());
        }

        return back()->with('message', 'Application withdrawn successfully.');
    }
}
