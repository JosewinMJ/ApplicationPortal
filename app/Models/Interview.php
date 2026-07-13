<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Interview extends Model
{
    protected $fillable = [
        'application_id', 'applicant_email', 'applicant_name', 'scheduled_date', 
        'round_number', 'interviewer', 'meeting_link', 'status', 'outcome', 'notes'
    ];

    protected $casts = [
        'scheduled_date' => 'datetime',
    ];
}
