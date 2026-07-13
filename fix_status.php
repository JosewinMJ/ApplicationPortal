<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$applications = \App\Models\Application::where('status', 'Interview Scheduled')->get();
foreach($applications as $application) {
    $interview = \App\Models\Interview::where('application_id', $application->id)->latest()->first();
    if($interview && $interview->status === 'Cancelled') {
        $application->status = 'Pending';
        $application->save();
        echo "Fixed app " . $application->id . "\n";
    }
}
