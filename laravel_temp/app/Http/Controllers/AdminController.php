<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Application;
use App\Models\Question;
use App\Models\Interview;
use App\Models\User;
use Inertia\Inertia;

class AdminController extends Controller
{
    public function dashboard()
    {
        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'total_applications' => Application::count(),
                'pending_applications' => Application::where('status', 'Pending')->count(),
                'total_users' => User::count(),
            ]
        ]);
    }

    public function applicants()
    {
        $applicants = Application::latest()->get();
        return Inertia::render('Admin/Applicants', [
            'applicants' => $applicants
        ]);
    }

    public function questions()
    {
        $questions = Question::latest('asked_at')->get();
        return Inertia::render('Admin/Questions', [
            'questions' => $questions
        ]);
    }

    public function updateQuestion(Request $request)
    {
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

        return back()->with('message', 'Reply sent successfully');
    }

    public function interviews()
    {
        $interviews = Interview::orderBy('scheduled_date', 'asc')->get();
        return Inertia::render('Admin/Interviews', [
            'interviews' => $interviews
        ]);
    }

    public function analytics()
    {
        // Sample analytics data
        $analytics = [
            'applications_by_role' => Application::selectRaw('role, count(*) as total')->groupBy('role')->get(),
            'applications_by_status' => Application::selectRaw('status, count(*) as total')->groupBy('status')->get(),
            'applications_by_location' => Application::selectRaw('workplace, count(*) as total')->groupBy('workplace')->get(),
        ];

        return Inertia::render('Admin/Analytics', [
            'analytics' => $analytics
        ]);
    }

    public function updateInterviewStatus(Request $request)
    {
        $validated = $request->validate([
            'id' => 'required|exists:interviews,id',
            'status' => 'required|string',
        ]);

        $interview = Interview::findOrFail($validated['id']);
        $interview->update([
            'status' => $validated['status'],
        ]);

        return back()->with('message', 'Interview status updated');
    }

    public function exportApplicants()
    {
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
}

