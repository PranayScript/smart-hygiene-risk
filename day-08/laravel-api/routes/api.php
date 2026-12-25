<?php
use App\Http\Controllers\RegistryController;
use App\Models\User;
use Illuminate\Support\Facades\Route;

Route::get('inspectors', fn () => User::orderBy('name')->get(['id','name']));
Route::pattern('kind','facilities|inspections|complaints');
Route::pattern('id','[1-9][0-9]*');
Route::controller(RegistryController::class)->group(function () {
    Route::get('{kind}', 'index');
    Route::post('{kind}', 'save');
    Route::get('{kind}/{id}', 'show');
    Route::put('{kind}/{id}', 'save');
    Route::delete('{kind}/{id}', 'destroy');
});
