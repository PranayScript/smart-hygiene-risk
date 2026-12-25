<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        DB::unprepared(file_get_contents(base_path('../database/schema.sql')));
        if (app()->environment(['local','testing'])) {
            DB::unprepared(file_get_contents(base_path('../database/seed.sql')));
        }
    }
    public function down(): void
    {
        DB::statement('DROP TABLE complaints, inspections, facilities, employees, departments, users');
    }
};
