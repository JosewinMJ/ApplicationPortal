<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UserProfile extends Model
{
    protected $fillable = [
        'user_id', 'email', 'phone', 'address', 'nationality', 'country', 
        'degree', 'university', 'specialty', 'experience', 'nmc_pin', 
        'dbs_number', 'training_expiry', 'share_code', 'visa_type', 
        'gender', 'dob', 'profile_image'
    ];

    protected $casts = [
        'nmc_pin' => 'encrypted',
        'dbs_number' => 'encrypted',
        'share_code' => 'encrypted',
        'visa_type' => 'encrypted',
    ];
}
