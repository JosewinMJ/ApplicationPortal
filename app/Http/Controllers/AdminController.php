<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Application;
use App\Models\Question;
use App\Models\Interview;
use App\Models\User;
use App\Models\Admin;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth as AdminAuth;


class AdminController extends Controller
{
    public function dashboard(Request $request)
    {
        $now = now();
        $todayStart = $now->startOfDay();
        $todayEnd = $now->copy()->endOfDay();
        $monthStart = $now->copy()->startOfMonth();

        $stats = [
            'total_applications' => Application::count(),
            'pending_applications' => Application::where('status', 'Pending')->count(),
            'verification_applications' => Application::where('status', 'Passed Interview')->count(),
            'total_users' => User::count(),
            'interviews_today' => Interview::whereBetween('scheduled_date', [$todayStart, $todayEnd])->where('status', '!=', 'Cancelled')->count(),
            'pending_questions' => Question::where('status', 'Pending')->count(),
            'new_this_month' => Application::where('created_at', '>=', $monthStart)->count(),
        ];

        // Get next interview today
        $nextInterview = Interview::whereBetween('scheduled_date', [now(), $todayEnd])
            ->where('status', '!=', 'Cancelled')
            ->orderBy('scheduled_date', 'asc')
            ->first();
        
        $stats['next_interview_time'] = $nextInterview ? $nextInterview->scheduled_date->format('H:i') : null;

        $applicants = Application::with(['userProfile'])
            ->latest()
            ->limit(10)
            ->get();

        $questions = Question::latest()->limit(5)->get();

        return view('admin.dashboard', [
            'stats' => $stats,
            'applicants' => $applicants,
            'questions' => $questions
        ]);
    }

    public function applicants()
    {
        $applicants = Application::with(['docRequests', 'adminNotes', 'statusHistory', 'userProfile', 'adminQueries'])
            ->latest()
            ->get();
            
        return view('admin.applicants', [
            'applicants' => $applicants
        ]);
    }

    public function questions()
    {
        $questions = Question::latest()->get();
        return view('admin.questions', [
            'questions' => $questions
        ]);
    }

    public function updateQuestion(Request $request)
    {
        $this->authorizeAdminRole(['recruiter','admin','manager','super-admin']);
        $validated = $request->validate([
            'id' => 'required|exists:questions,id',
            'answer' => 'required|string',
            'status' => 'required|string',
        ]);

        $question = Question::findOrFail($validated['id']);
        $question->update([
            'answer' => $validated['answer'],
            'status' => $validated['status'],
        ]);

        // Send email notification to the user
        try {
            // support optional attachment
            if ($request->hasFile('file')) {
                $file = $request->file('file');
                $path = $file->store('questions', 'public');
                $question->response_file = $path;
                $question->save();
            }

            \Illuminate\Support\Facades\Mail::to($question->email)->queue(new \App\Mail\QuestionAnswered($question));
            if (strncasecmp(PHP_OS, 'WIN', 3) === 0) {
                pclose(popen("start /B php artisan queue:work --once > NUL 2>&1", "r"));
            } else {
                exec("php artisan queue:work --once > /dev/null 2>&1 &");
            }
        } catch (\Exception $e) {
            \Log::error("Failed to send question answer email: " . $e->getMessage());
        }

        return back()->with('message', 'Reply sent successfully and email notification dispatched.');
    }

    public function interviews()
    {
        $interviews = Interview::latest()->get();
        return view('admin.interviews', [
            'interviews' => $interviews
        ]);
    }

    public function analytics()
    {
        // Pass raw data so the React page can compute KPIs and chart data
        // exactly as the original analytics.js did (client-side processing)
        $applications = Application::select([
            'id', 'name', 'role', 'email', 'workplace', 'nationality', 'status', 'created_at'
        ])->get();

        return view('admin.analytics', [
            'applications' => $applications,
        ]);
    }

    // --- Admin user management ---
    public function users()
    {
        $admins = Admin::latest()->get();
        return view('admin.users', [
            'admins' => $admins
        ]);
    }

    public function createUser()
    {
        $me = AdminAuth::guard('admin')->user();
        if (!$me || $me->role !== 'super-admin') {
            return back()->withErrors(['permission' => 'Only super admin can add users.']);
        }

        $roles = ['super-admin', 'admin', 'manager', 'recruiter'];
        return view('admin.users_create', [
            'roles' => $roles
        ]);
    }

    public function storeUser(Request $request)
    {
        $me = AdminAuth::guard('admin')->user();
        if (!$me || $me->role !== 'super-admin') {
            return back()->withErrors(['permission' => 'Only super admin can add users.']);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'email' => 'required|email|unique:admins,email',
            'role' => 'required|string',
            'password' => 'nullable|string|min:8',
        ]);

        $password = $validated['password'] ?? bin2hex(random_bytes(4));

        $admin = Admin::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'role' => $validated['role'],
            'password' => Hash::make($password),
            'is_active' => true,
        ]);

        // Optionally email new admin credentials (best practice: invite link)
        try {
            \Illuminate\Support\Facades\Mail::to($admin->email)->queue(new \App\Mail\NewAdminCreated($admin, $password));
            if (strncasecmp(PHP_OS, 'WIN', 3) === 0) {
                pclose(popen("start /B php artisan queue:work --once > NUL 2>&1", "r"));
            } else {
                exec("php artisan queue:work --once > /dev/null 2>&1 &");
            }
        } catch (\Exception $e) {
            \Log::error("Failed to send new admin email: " . $e->getMessage());
        }

        return redirect()->route('admin.users')->with('message', 'Admin user created successfully.');
    }

    public function editUser($id)
    {
        $me = AdminAuth::guard('admin')->user();
        if (!$me || $me->role !== 'super-admin') {
            return back()->withErrors(['permission' => 'Only super admin can edit users.']);
        }

        $admin = Admin::findOrFail($id);
        $roles = ['super-admin', 'admin', 'manager', 'recruiter'];
        return view('admin.users_edit', [
            'admin' => $admin,
            'roles' => $roles
        ]);
    }

    public function updateUser(Request $request, $id)
    {
        $me = AdminAuth::guard('admin')->user();
        if (!$me || $me->role !== 'super-admin') {
            return back()->withErrors(['permission' => 'Only super admin can update users.']);
        }

        $admin = Admin::findOrFail($id);

        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'email' => 'required|email|unique:admins,email,' . $admin->id,
            'role' => 'required|string',
            'is_active' => 'sometimes|boolean',
            'password' => 'nullable|string|min:8'
        ]);

        $admin->name = $validated['name'];
        $admin->email = $validated['email'];
        $admin->role = $validated['role'];
        $admin->is_active = $validated['is_active'] ?? $admin->is_active;
        if (!empty($validated['password'])) {
            $admin->password = Hash::make($validated['password']);
        }
        $admin->save();

        return redirect()->route('admin.users')->with('message', 'Admin user updated successfully.');
    }

    public function deleteUser(Request $request, $id)
    {
        $me = AdminAuth::guard('admin')->user();
        if (!$me || $me->role !== 'super-admin') {
            return back()->withErrors(['permission' => 'Only super admin can delete users.']);
        }

        $admin = Admin::findOrFail($id);
        if ($admin->role === 'super-admin') {
            return back()->withErrors(['permission' => 'Cannot delete a super-admin account.']);
        }

        $admin->delete();
        return redirect()->route('admin.users')->with('message', 'Admin user deleted.');
    }

    public function updateStatus(Request $request)
    {
        $this->authorizeAdminRole(['admin','manager','recruiter','super-admin']);
        $validated = $request->validate([
            'id' => 'required|exists:applications,id',
            'status' => 'required|string',
        ]);

        $application = Application::findOrFail($validated['id']);
        $oldStatus = $application->status;

        if ($oldStatus !== $validated['status']) {
            $application->update(['status' => $validated['status']]);

            \App\Models\StatusHistory::create([
                'application_id' => $application->id,
                'applicant_email' => $application->email,
                'old_status' => $oldStatus,
                'new_status' => $validated['status'],
                'changed_by' => \Illuminate\Support\Facades\Auth::guard('admin')->user()->name ?? 'Admin',
            ]);

            // Website Notification
            \App\Models\Notification::create([
                'applicant_email' => $application->email,
                'title' => 'Application Status Updated',
                'message' => "The status of your application for {$application->role} has been changed to: {$validated['status']}.",
            ]);

            // Email Notification
            try {
                \Illuminate\Support\Facades\Mail::to($application->email)->queue(new \App\Mail\ApplicationStatusUpdated($application));
                if (strncasecmp(PHP_OS, 'WIN', 3) === 0) {
                    pclose(popen("start /B php artisan queue:work --once > NUL 2>&1", "r"));
                } else {
                    exec("php artisan queue:work --once > /dev/null 2>&1 &");
                }
            } catch (\Exception $e) {
                \Log::error("Failed to send status update email: " . $e->getMessage());
            }
        }

        if ($request->ajax()) {
            return response()->json(['success' => true, 'message' => 'Status updated successfully']);
        }

        return back()->with('message', 'Status updated successfully');
    }

    public function saveNotes(Request $request)
    {
        $this->authorizeAdminRole(['admin','manager','recruiter','super-admin']);
        $validated = $request->validate([
            'application_id' => 'required|exists:applications,id',
            'notes' => 'required|string',
        ]);

        \App\Models\AdminNote::updateOrCreate(
            ['application_id' => $validated['application_id']],
            [
                'notes' => $validated['notes'],
                'updated_by' => \Illuminate\Support\Facades\Auth::guard('admin')->user()->name ?? 'Admin',
            ]
        );

        if ($request->ajax()) {
            return response()->json(['success' => true, 'message' => 'Notes saved successfully']);
        }

        return back()->with('message', 'Notes saved successfully');
    }

    public function exportApplicants()
    {
        $this->authorizeAdminRole(['manager','super-admin','admin']);
        // Use latest() to keep the export organized
        $applicants = Application::latest()->get();
        $fileName = 'applicants_export_' . date('Y-m-d') . '.csv';
        
        $headers = [
            "Content-type"        => "text/csv; charset=UTF-8",
            "Content-Disposition" => "attachment; filename=$fileName",
            "Pragma"              => "no-cache",
            "Cache-Control"       => "must-revalidate, post-check=0, pre-check=0",
            "Expires"             => "0"
        ];

        $columns = ['ID', 'Name', 'Email', 'Phone', 'Role', 'Workplace', 'Status', 'Applied Date'];

        $callback = function() use($applicants, $columns) {
            $file = fopen('php://output', 'w');
            
            // Add UTF-8 BOM for Excel compatibility
            fprintf($file, chr(0xEF).chr(0xBB).chr(0xBF));
            
            fputcsv($file, $columns);

            foreach ($applicants as $a) {
                fputcsv($file, [
                    $a->id,
                    $a->name,
                    $a->email,
                    $a->phone,
                    $a->role,
                    $a->workplace,
                    $a->status,
                    $a->created_at ? $a->created_at->format('Y-m-d H:i') : ($a->applied_date ?? 'N/A')
                ]);
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    public function storeDocRequest(Request $request)
    {
        $this->authorizeAdminRole(['recruiter','admin','manager','super-admin']);
        $validated = $request->validate([
            'application_id' => 'required|exists:applications,id',
            'doc_name' => 'required',
        ]);

        $application = Application::findOrFail($validated['application_id']);

        // support comma separated or array of doc names for multi-request
        $names = $validated['doc_name'];
        if (is_string($names)) {
            $names = array_filter(array_map('trim', explode("\n", str_replace(',', "\n", $names))));
        }

        $createdDocRequests = [];
        foreach ($names as $name) {
            $createdDocRequests[] = \App\Models\DocRequest::create([
                'application_id' => $application->id,
                'applicant_email' => $application->email,
                'doc_name' => $name,
                'status' => 'Requested',
            ]);
        }

        // Also send a notification to the applicant on website
        \App\Models\Notification::create([
            'applicant_email' => $application->email,
            'title' => 'Document Requested',
            'message' => "An administrator has requested a new document(s). Please upload it in your Document Vault.",
        ]);

        // Send Email Notification for each requested document
        try {
            foreach ($createdDocRequests as $docRequest) {
                \Illuminate\Support\Facades\Mail::to($application->email)->queue(new \App\Mail\DocumentRequested($docRequest));
            }
            if (strncasecmp(PHP_OS, 'WIN', 3) === 0) {
                pclose(popen("start /B php artisan queue:work --once > NUL 2>&1", "r"));
            } else {
                exec("php artisan queue:work --once > /dev/null 2>&1 &");
            }
        } catch (\Exception $e) {
            \Log::error("Failed to send document request email: " . $e->getMessage());
        }

        return back()->with('message', 'Document requested successfully and applicant notified via email.');
    }

    public function updateInterviewStatus(Request $request)
    {
        $this->authorizeAdminRole(['recruiter','manager','admin','super-admin']);
        $validated = $request->validate([
            'id' => 'required|exists:interviews,id',
            'status' => 'required|string',
        ]);

        $interview = Interview::findOrFail($validated['id']);
        $oldStatus = $interview->status;
        
        $interview->update([
            'status' => $validated['status'],
        ]);

        if ($oldStatus !== $validated['status']) {
            $application = Application::where('id', $interview->application_id)->first();
            
            // Define messages based on status
            $title = "Interview Status Updated";
            $message = "Your interview status has been updated to {$validated['status']}.";

            if ($validated['status'] === 'Completed') {
                $title = "Interview Completed";
                $message = "Your interview with {$interview->interviewer} is now over. We will notify you of the outcome soon.";
            } elseif ($validated['status'] === 'Passed') {
                $title = "Congratulations! Interview Passed";
                $message = "You have passed your interview! Please visit your Document Vault to upload all required documents to finalize your compliance.";
                
                // Also update application status if it was just "Interview Scheduled"
                if ($application && $application->status === 'Interview Scheduled') {
                    $application->update(['status' => 'Passed Interview']);
                }
            } elseif ($validated['status'] === 'Failed') {
                $title = "Interview Outcome";
                $message = "We regret to inform you that you did not pass the interview stage. Thank you for your interest.";
                
                if ($application) {
                    $application->update(['status' => 'Rejected']);
                }
            } elseif ($validated['status'] === 'Cancelled') {
                $title = "Interview Cancelled";
                $message = "Your scheduled interview has been cancelled. We will contact you regarding next steps.";
                
                if ($application) {
                    $application->update(['status' => 'Pending']);
                }
            }

            // Dashboard Notification
            \App\Models\Notification::create([
                'applicant_email' => $interview->applicant_email,
                'title' => $title,
                'message' => $message,
            ]);

            // Email Notification
            try {
                \Illuminate\Support\Facades\Mail::to($interview->applicant_email)->queue(new \App\Mail\InterviewOutcome($interview, $validated['status']));
                if (strncasecmp(PHP_OS, 'WIN', 3) === 0) {
                    pclose(popen("start /B php artisan queue:work --once > NUL 2>&1", "r"));
                } else {
                    exec("php artisan queue:work --once > /dev/null 2>&1 &");
                }
            } catch (\Exception $e) {
                \Log::error("Failed to send interview outcome email: " . $e->getMessage());
            }
        }

        if ($request->ajax()) {
            return response()->json(['success' => true, 'message' => 'Interview status updated and candidate notified.']);
        }

        return back()->with('message', 'Interview status updated and candidate notified.');
    }

    public function updateDocStatus(Request $request)
    {
        $validated = $request->validate([
            'id' => 'required|exists:doc_requests,id',
            'status' => 'required|string',
        ]);

        $doc = \App\Models\DocRequest::findOrFail($validated['id']);
        $doc->update(['status' => $validated['status']]);

        return back()->with('message', 'Document status updated');
    }

    public function storeAdminQuery(Request $request)
    {
        $this->authorizeAdminRole(['recruiter','admin','manager','super-admin']);
        $validated = $request->validate([
            'application_id' => 'required|exists:applications,id',
            'query_text' => 'required|string',
            'response_type' => 'required|string',
        ]);

        $application = Application::findOrFail($validated['application_id']);

        $query = \App\Models\AdminQuery::create([
            'application_id' => $application->id,
            'applicant_email' => $application->email,
            'query_text' => $validated['query_text'],
            'response_type' => $validated['response_type'],
            'status' => 'Pending'
        ]);

        // Notify applicant
        \App\Models\Notification::create([
            'applicant_email' => $application->email,
            'title' => 'New Message from Admin',
            'message' => "An administrator has sent you a new inquiry: {$validated['query_text']}. Please respond in your dashboard.",
        ]);

        // Send Email Notification
        try {
            \Illuminate\Support\Facades\Mail::to($application->email)->queue(new \App\Mail\AdminInquiry($query)); 
            if (strncasecmp(PHP_OS, 'WIN', 3) === 0) {
                pclose(popen("start /B php artisan queue:work --once > NUL 2>&1", "r"));
            } else {
                exec("php artisan queue:work --once > /dev/null 2>&1 &");
            }
        } catch (\Exception $e) {
            \Log::error("Failed to send admin query email: " . $e->getMessage());
        }

        return back()->with('message', 'Inquiry sent successfully to candidate.');
    }

    public function storeInterview(Request $request)
    {
        $this->authorizeAdminRole(['recruiter','manager','admin','super-admin']);
        $validated = $request->validate([
            'application_id' => 'required|exists:applications,id',
            'date' => 'required|date',
            'interviewer' => 'required|string',
            'link' => 'nullable|url',
        ]);

        $application = Application::findOrFail($validated['application_id']);

        // Prevent scheduling multiple active interviews for the same application
        $exists = \App\Models\Interview::where('application_id', $application->id)
            ->where('status', 'Scheduled')
            ->exists();

        if ($exists) {
            if ($request->ajax()) {
                return response()->json([
                    'success' => false,
                    'message' => 'An active interview is already scheduled for this candidate.'
                ], 422);
            }
            return back()->withErrors(['message' => 'An active interview is already scheduled for this candidate.']);
        }

        $interview = \App\Models\Interview::create([
            'application_id' => $application->id,
            'applicant_email' => $application->email,
            'applicant_name' => $application->name,
            'scheduled_date' => $validated['date'],
            'round_number' => 1,
            'interviewer' => $validated['interviewer'],
            'meeting_link' => $validated['link'] ?? null,
            'status' => 'Scheduled',
        ]);

        $application->update(['status' => 'Interview Scheduled']);

        \App\Models\Notification::create([
            'applicant_email' => $application->email,
            'title' => 'Interview Scheduled',
            'message' => "Your interview has been scheduled for " . \Carbon\Carbon::parse($validated['date'])->format('M d, Y @ H:i') . " with {$validated['interviewer']}.",
        ]);

        try {
            \Illuminate\Support\Facades\Mail::to($application->email)->queue(new \App\Mail\InterviewScheduled($interview));
            if (strncasecmp(PHP_OS, 'WIN', 3) === 0) {
                pclose(popen("start /B php artisan queue:work --once > NUL 2>&1", "r"));
            } else {
                exec("php artisan queue:work --once > /dev/null 2>&1 &");
            }
        } catch (\Exception $e) {
            \Log::error("Failed to send interview email: " . $e->getMessage());
        }

        if ($request->ajax()) {
            return response()->json([
                'success' => true,
                'message' => 'Interview scheduled successfully'
            ]);
        }
        
        return back()->with('message', 'Interview scheduled and candidate notified.');
    }

    // Export single applicant as PDF (or HTML fallback)
    public function exportApplicantPdf($id)
    {
        $this->authorizeAdminRole(['manager','super-admin','admin']);

        $app = Application::with(['userProfile', 'docRequests', 'statusHistory', 'adminNotes', 'adminQueries'])->findOrFail($id);

        // If barryvdh/laravel-dompdf is installed, use it; otherwise return HTML for download
        if (class_exists('\\Barryvdh\\DomPDF\\Facade\\Pdf')) {
            $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('admin.applicant_pdf', ['app' => $app]);
            return $pdf->download('applicant_' . $app->id . '.pdf');
        }

        // Fallback: return HTML view as attachment
        $html = view('admin.applicant_pdf', ['app' => $app])->render();
        return response($html, 200, [
            'Content-Type' => 'text/html; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="applicant_' . $app->id . '.html"'
        ]);
    }

    // helper for simple role-based authorization
    private function authorizeAdminRole(array $allowedRoles)
    {
        $me = \Illuminate\Support\Facades\Auth::guard('admin')->user();
        if (!$me || !in_array($me->role, $allowedRoles)) {
            abort(403, 'Unauthorized');
        }
    }
}
