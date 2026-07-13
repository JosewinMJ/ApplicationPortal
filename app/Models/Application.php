<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Application extends Model
{
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id', 'name', 'role', 'phone', 'email', 'address', 'nationality', 'degree', 
        'university', 'country', 'experience', 'specialty', 'workplace', 'shift', 
        'availability', 'status', 'nmc_pin', 'dbs_number', 'training_expiry', 
        'share_code', 'visa_type', 'documents_json', 'applied_date'
    ];

    protected $casts = [
        'documents_json' => 'array',
        'nmc_pin' => 'encrypted',
        'dbs_number' => 'encrypted',
        'share_code' => 'encrypted',
        'visa_type' => 'encrypted',
    ];

    public function interviews()
    {
        return $this->hasMany(Interview::class);
    }

    public function docRequests()
    {
        // Link by email so documents are shared across all applications from the same user
        return $this->hasMany(DocRequest::class, 'applicant_email', 'email');
    }

    public function adminNotes()
    {
        return $this->hasMany(AdminNote::class);
    }

    public function adminQueries()
    {
        return $this->hasMany(AdminQuery::class, 'applicant_email', 'email');
    }

    public function statusHistory()
    {
        return $this->hasMany(StatusHistory::class);
    }

    public function userProfile()
    {
        return $this->hasOne(UserProfile::class, 'email', 'email');
    }

    protected $appends = ['compliance_score'];

    public function getComplianceScoreAttribute()
    {
        $fields = ['phone', 'nationality', 'address', 'degree', 'university', 'specialty', 'experience', 'nmc_pin', 'dbs_number', 'visa_type'];
        $baseScore = 0;
        foreach ($fields as $field) {
            if (!empty($this->{$field}) && strtolower($this->{$field}) !== 'n/a') {
                $baseScore += 5; // Reduced weight for fields to accommodate docs
            }
        }

        // Add points for uploaded documents
        $uploadedDocsCount = $this->docRequests()->whereNotNull('file_data')->count();
        $docScore = min(50, $uploadedDocsCount * 5); // Up to 50% from documents

        return min(100, $baseScore + $docScore);
    }
}
