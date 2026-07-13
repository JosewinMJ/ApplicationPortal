<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\UserProfile;
use Illuminate\Support\Facades\Auth;

class UserProfileController extends Controller
{
    public function update(Request $request)
    {
        $user = Auth::user();
        
        $validated = $request->validate([
            'phone' => 'nullable|string|max:50',
            'address' => 'nullable|string|max:400',
            'nationality' => 'nullable|string|max:100',
            'country' => 'nullable|string|max:100',
            'degree' => 'nullable|string|max:100',
            'university' => 'nullable|string|max:100',
            'specialty' => 'nullable|string|max:100',
            'experience' => 'nullable|string',
            'nmc_pin' => 'nullable|string|max:20',
            'dbs_number' => 'nullable|string|max:30',
            'training_expiry' => 'nullable|string|max:100',
            'share_code' => 'nullable|string|max:50',
            'visa_type' => 'nullable|string|max:50',
            'gender' => 'nullable|string|max:20',
            'dob' => 'nullable|string|max:50',
            'profile_image' => 'nullable|image|mimes:jpg,jpeg,png|max:5120',
        ]);

        if ($request->hasFile('profile_image')) {
            $validated['profile_image'] = $request->file('profile_image')->store('profile_images', 'public');
        } else {
            unset($validated['profile_image']);
        }

        UserProfile::updateOrCreate(
            ['user_id' => $user->id],
            array_merge($validated, ['email' => $user->email])
        );

        return back()->with('success', 'Profile updated successfully');
    }
}
