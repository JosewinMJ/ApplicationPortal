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
            'documents' => 'nullable|array'
        ]);

        $email = $validated['email'];
        $name = $validated['name'];
        $role = $validated['role'];

        // 1. Check for active application for SAME role
        $existing = Application::where(function($query) use ($email, $name) {
                $query->whereRaw('LOWER(email) = ?', [strtolower($email)])
                      ->orWhereRaw('LOWER(name) = ?', [strtolower($name)]);
            })
            ->whereRaw('LOWER(role) = ?', [strtolower($role)])
            ->whereNotIn('status', ['Rejected', 'Withdrawn'])
            ->first();

        if ($existing) {
            return response()->json(['error' => "You already have an active application in progress for the $role position."], 400);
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
            return response()->json(['error' => "Your previous application for the $role position was recently rejected. You can re-apply in $daysLeft day(s)."], 400);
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

        // Handle File Upload
        if ($request->hasFile('cvData')) {
            $path = $request->file('cvData')->store('cvs', 'public');
            $application->update([
                'documents_json' => json_encode([
                    'cv' => [
                        'name' => $request->input('cvName'),
                        'path' => $path
                    ]
                ])
            ]);
        }

        // Send confirmation email
        try {
            Mail::to($email)->send(new ApplicationConfirmation($application));
        } catch (\Exception $e) {
            \Log::error("Mail failed: " . $e->getMessage());
        }

        return response()->json(['message' => 'Saved', 'id' => $nextId]);
    }
}
