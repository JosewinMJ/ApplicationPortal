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
        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'email' => 'required|email|max:60',
            'message' => 'required|string',
        ]);

        $question = Question::create(array_merge($validated, [
            'status' => 'Pending'
        ]));

        // Send confirmation email
        try {
            Mail::to($validated['email'])->send(new QuestionConfirmation($question));
        } catch (\Exception $e) {
            \Log::error("Question Mail failed: " . $e->getMessage());
        }

        return response()->json(['message' => 'Question submitted successfully']);
    }
}
