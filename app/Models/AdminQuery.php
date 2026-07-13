<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AdminQuery extends Model
{
    protected $fillable = [
        'application_id',
        'applicant_email',
        'query_text',
        'response_type',
        'response_text',
        'response_file',
        'status'
    ];
}
