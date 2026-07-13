<?php
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Interview;

$interviews = Interview::all();
echo "Total Interviews: " . $interviews->count() . "\n";
foreach ($interviews as $i) {
    echo "ID: {$i->id} | App ID: {$i->application_id} | Applicant: {$i->applicant_name} | Email: {$i->applicant_email} | Date: {$i->scheduled_date} | Interviewer: {$i->interviewer} | Meeting Link: " . var_export($i->meeting_link, true) . " | Status: {$i->status}\n";
}
