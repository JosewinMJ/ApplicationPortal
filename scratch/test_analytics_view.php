<?php
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Application;
use Illuminate\Support\Facades\View;
use Illuminate\Support\Facades\Auth;
use App\Models\User;

// Find admin user to authenticate view rendering if needed
$admin = User::where('role', 'admin')->first();
Auth::login($admin);

try {
    $applications = Application::select([
        'id', 'name', 'role', 'email', 'workplace', 'nationality', 'status', 'created_at'
    ])->get();

    echo "Attempting to render admin.analytics...\n";
    $html = View::make('admin.analytics', [
        'applications' => $applications,
    ])->render();
    
    echo "SUCCESS: admin.analytics rendered successfully! Character count: " . strlen($html) . "\n";
} catch (\Exception $e) {
    echo "ERROR during render: " . $e->getMessage() . "\n";
    echo "File: " . $e->getFile() . " on line " . $e->getLine() . "\n";
    echo "Trace:\n" . $e->getTraceAsString() . "\n";
}
