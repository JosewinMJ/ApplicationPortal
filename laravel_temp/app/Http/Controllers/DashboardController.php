<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

use App\Models\Application;
use App\Models\Interview;
use App\Models\Question;
use App\Models\Notification;
use Inertia\Inertia;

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
            ->latest('requested_at')
            ->get();

        // Load profile
        $user->load('userProfile');

        return Inertia::render('Dashboard', [
            'userData' => $user,
            'applications' => $applications,
            'interviews' => $interviews,
            'questions' => $questions,
            'notifications' => $notifications,
            'documents' => $documents
        ]);
    }
}
