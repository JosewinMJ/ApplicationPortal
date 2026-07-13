<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DocRequest extends Model
{
    protected $fillable = [
        'application_id',
        'applicant_email',
        'doc_name',
        'status',
        'file_data',
        'file_name',
        'uploaded_at',
        'requested_at'
    ];
}
