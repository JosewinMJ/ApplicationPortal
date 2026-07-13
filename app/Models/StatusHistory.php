<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StatusHistory extends Model
{
    protected $table = 'status_history';
    protected $fillable = ['application_id', 'applicant_email', 'old_status', 'new_status', 'changed_by'];

    public function application()
    {
        return $this->belongsTo(Application::class);
    }
}
