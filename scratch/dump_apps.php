<?php
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Application;

$applications = Application::select([
    'id', 'name', 'role', 'email', 'workplace', 'nationality', 'status', 'created_at'
])->get();

echo "Total: " . $applications->count() . "\n";
if ($applications->count() > 0) {
    $first = $applications->first();
    echo "Class: " . get_class($first) . "\n";
    echo "Is array? " . (is_array($first) ? 'yes' : 'no') . "\n";
    echo "Created At type: " . gettype($first->created_at) . "\n";
    if (is_object($first->created_at)) {
        echo "Created At Class: " . get_class($first->created_at) . "\n";
    } else {
        echo "Created At Value: " . var_export($first->created_at, true) . "\n";
    }
} else {
    echo "No applications found in database.\n";
}
