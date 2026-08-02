<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Settings extends Model
{
    protected $fillable = ['default_task_status'];

    protected $casts = [
        'default_task_status' => 'boolean',
    ];
}
