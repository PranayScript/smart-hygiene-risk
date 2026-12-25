<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class User extends Model
{
    public $timestamps = false;
    public function inspections() { return $this->hasMany(Inspection::class); }
    public function complaints() { return $this->hasMany(Complaint::class); }
}
