<?php
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use App\Models\Application;
use App\Models\UserProfile;

$email = 'testapplicant_new123@example.com';
$user = User::where('email', $email)->first();

if (!$user) {
    echo "User not found!\n";
    exit;
}

echo "User ID: {$user->id}\n";

$applications = Application::where('email', $email)->get();
echo "Applications Count: " . $applications->count() . "\n";
foreach ($applications as $app) {
    echo "App ID: {$app->id} | Name: {$app->name} | Role: {$app->role} | Specialty: {$app->specialty} | Created: {$app->created_at}\n";
}

$profile = UserProfile::where('user_id', $user->id)->first();
if ($profile) {
    echo "UserProfile Auto-Created: YES!\n";
    echo "Profile Email: {$profile->email}\n";
    echo "Profile Phone: {$profile->phone}\n";
    echo "Profile Specialty: {$profile->specialty}\n";
    echo "Profile Specialty Type: " . gettype($profile->specialty) . " (Value: " . var_export($profile->specialty, true) . ")\n";
} else {
    echo "UserProfile Auto-Created: NO!\n";
}
