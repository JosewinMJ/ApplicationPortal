<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

use App\Models\Application;
use App\Models\Interview;
use App\Models\Question;
use App\Models\Notification;


use App\Models\DocRequest;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $email = $user->email;

        $applications = Application::where('email', $email)
            ->latest()
            ->get();

        $interviews = Interview::where('applicant_email', $email)
            ->orderBy('scheduled_date', 'asc')
            ->get();

        $questions = Question::where('email', $email)
            ->latest()
            ->get();

        $notifications = Notification::where('applicant_email', $email)
            ->latest()
            ->limit(10)
            ->get();

        $documents = DocRequest::where('applicant_email', $email)
            ->latest()
            ->get();

        // Load or Auto-Create profile from latest application
        if (!$user->userProfile && $applications->count() > 0) {
            $latest = $applications->first();
            \App\Models\UserProfile::create([
                'user_id' => $user->id,
                'email' => $user->email,
                'phone' => $latest->phone,
                'address' => $latest->address,
                'nationality' => $latest->nationality,
                'degree' => $latest->degree,
                'university' => $latest->university,
                'specialty' => $latest->specialty ?: $latest->role,
                'experience' => $latest->experience,
                'nmc_pin' => $latest->nmc_pin,
            ]);
            $user->load('userProfile');
        } else {
            $user->load('userProfile');
        }

        $queries = \App\Models\AdminQuery::where('applicant_email', $email)
            ->latest()
            ->get();

        return view('dashboard', [
            'userData' => $user,
            'applications' => $applications,
            'interviews' => $interviews,
            'questions' => $questions,
            'notifications' => $notifications,
            'documents' => $documents,
            'adminQueries' => $queries
        ]);
    }

    public function uploadDocument(Request $request)
    {
        $request->validate([
            'doc_name' => 'required|string',
            'file' => 'required',
            'file.*' => 'file|mimes:pdf,jpg,jpeg,png|max:5120',
        ]);

        $user = $request->user();
        $latestApp = Application::where('email', $user->email)->latest()->first();

        $files = $request->file('file');
        if (!is_array($files)) {
            $files = [$files];
        }

        foreach ($files as $f) {
            if (!$f) continue;
            $path = $f->store('documents', 'public');
            DocRequest::create([
                'application_id' => $latestApp ? $latestApp->id : 0,
                'applicant_email' => $user->email,
                'doc_name' => $request->doc_name,
                'file_name' => $f->getClientOriginalName(),
                'file_data' => $path,
                'status' => 'Pending Review',
                'uploaded_at' => now(),
            ]);
        }

        return back()->with('success', 'Document uploaded successfully!');
    }
    public function respondToQuery(Request $request)
    {
        $request->validate([
            'query_id' => 'required|exists:admin_queries,id',
            'response_text' => 'nullable|string',
            'file' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120',
        ]);

        $query = \App\Models\AdminQuery::findOrFail($request->query_id);
        
        if ($request->hasFile('file')) {
            $file = $request->file('file');
            $path = $file->store('queries', 'public');
            $query->response_file = $path;

            // Also reflect in Document Vault (DocRequest)
            DocRequest::updateOrCreate(
                [
                    'applicant_email' => $query->applicant_email,
                    'doc_name' => 'HR Request: ' . substr($query->query_text, 0, 30) . '...',
                ],
                [
                    'application_id' => $query->application_id,
                    'file_name' => $file->getClientOriginalName(),
                    'file_data' => $path,
                    'status' => 'Pending Review',
                    'uploaded_at' => now(),
                ]
            );
        }

        if ($request->response_text) {
            $query->response_text = $request->response_text;
        }

        $query->status = 'Answered';
        $query->save();

        return back()->with('success', 'Your response has been submitted successfully and recorded in your Document Vault.');
    }
}
