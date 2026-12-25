<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Inspection extends Model
{
    public $timestamps = false;
    protected $fillable = ['facility_id','user_id','inspection_date','cleanliness_score','odor_score','waste_level','notes'];
    public function facility() { return $this->belongsTo(Facility::class); }
    public function user() { return $this->belongsTo(User::class); }
    public function rules(): array
    {
        return [
            'facility_id'=>'required|integer|exists:facilities,id',
            'user_id'=>'required|integer|exists:users,id',
            'inspection_date'=>'required|date_format:Y-m-d|before_or_equal:today',
            'cleanliness_score'=>'required|integer|between:0,10',
            'odor_score'=>'required|integer|between:0,10',
            'waste_level'=>'required|integer|between:0,100',
            'notes'=>'nullable|string|max:500'
        ];
    }
}
