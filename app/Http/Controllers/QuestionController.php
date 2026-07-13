<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

use App\Models\Question;
use App\Mail\QuestionConfirmation;
use Illuminate\Support\Facades\Mail;

class QuestionController extends Controller
{
    public function store(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => $user ? 'nullable|string|max:100' : 'required|string|max:100',
            'email' => $user ? 'nullable|email|max:60' : 'required|email|max:60',
            'message' => 'required|string',
        ]);

        $data = [
            'name' => $validated['name'] ?? $user->name,
            'email' => $validated['email'] ?? $user->email,
            'message' => $validated['message'],
            'status' => 'Pending'
        ];

        $question = Question::create($data);

        // Send confirmation email
        try {
            Mail::to($data['email'])->send(new QuestionConfirmation($question));
        } catch (\Exception $e) {
            \Log::error("Question Mail failed: " . $e->getMessage());
        }

        return back()->with('success', 'Question submitted successfully');
    }
}
