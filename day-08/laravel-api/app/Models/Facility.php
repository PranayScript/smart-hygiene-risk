<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\Rule;

class Facility extends Model
{
    public $timestamps = false;
    protected $fillable = ['name','location','status'];
    public function inspections() { return $this->hasMany(Inspection::class); }
    public function complaints() { return $this->hasMany(Complaint::class); }
    public function rules(): array
    {
        return [
            'name'=>['required','string','max:100',Rule::unique('facilities')->ignore($this)],
            'location'=>'required|string|max:100','status'=>'required|in:Active,Maintenance'
        ];
    }
}
