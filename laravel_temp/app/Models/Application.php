<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Application extends Model
{
    protected $fillable = [
        'id', 'name', 'role', 'phone', 'email', 'address', 'nationality', 'degree', 
        'university', 'country', 'experience', 'specialty', 'workplace', 'shift', 
        'availability', 'status', 'nmc_pin', 'dbs_number', 'training_expiry', 
        'share_code', 'visa_type', 'documents_json'
    ];

    protected $casts = [
        'documents_json' => 'array',
    ];

    public function interviews()
    {
        return $this->hasMany(Interview::class);
    }

    public function docRequests()
    {
        return $this->hasMany(DocRequest::class);
    }

    public function adminNotes()
    {
        return $this->hasMany(AdminNote::class);
    }

    public function statusHistory()
    {
        return $this->hasMany(StatusHistory::class);
    }
}
