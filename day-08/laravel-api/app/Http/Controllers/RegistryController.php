<?php
namespace App\Http\Controllers;

use App\Models\{Facility,Inspection,Complaint};
use Illuminate\Http\Request;
use Illuminate\Database\QueryException;

class RegistryController
{
    private const TYPES = [
        'facilities'=>Facility::class,
        'inspections'=>Inspection::class,
        'complaints'=>Complaint::class
    ];

    public function index(Request $request, string $kind)
    {
        $query = self::TYPES[$kind]::query();
        if ($kind !== 'facilities' && $request->filled('facility_id')) {
            $request->validate(['facility_id'=>'integer|exists:facilities,id']);
            $query->where('facility_id',$request->integer('facility_id'));
        }
        if ($kind === 'inspections') {
            $query->orderByDesc('inspection_date');
        }
        return $query->orderByDesc('id')->get();
    }

    public function show(string $kind, int $id)
    {
        return self::TYPES[$kind]::findOrFail($id);
    }

    public function save(Request $request, string $kind, ?int $id = null)
    {
        $class = self::TYPES[$kind];
        $item = $id === null ? new $class : $class::findOrFail($id);
        $item->fill($request->validate($item->rules()));
        $item->save();
        return response()->json($item->refresh(), $id === null ? 201 : 200);
    }

    public function destroy(string $kind, int $id)
    {
        try {
            self::TYPES[$kind]::findOrFail($id)->delete();
        } catch (QueryException $e) {
            if (!in_array((string) $e->getCode(), ['23503','23001'], true)) throw $e;
            return response()->json(['message'=>'This facility still has linked records.'],409);
        }
        return response()->noContent();
    }
}
