<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Complaint extends Model
{
    public $timestamps = false;
    protected $fillable = ['facility_id','user_id','description','status'];
    public function facility() { return $this->belongsTo(Facility::class); }
    public function user() { return $this->belongsTo(User::class); }
    public function rules(): array
    {
        return [
            'facility_id'=>'required|integer|exists:facilities,id',
            'user_id'=>'required|integer|exists:users,id',
            'description'=>'required|string|max:500','status'=>'required|in:Open,Closed'
        ];
    }
}
