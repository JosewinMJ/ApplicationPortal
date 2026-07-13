<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Notification extends Model
{
    protected $fillable = [
        'applicant_email',
        'title',
        'message',
        'read_at'
    ];
}
