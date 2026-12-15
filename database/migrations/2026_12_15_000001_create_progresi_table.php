<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // lietotāja progress (tas pats JSON, ko lietotne glabā localStorage)
        Schema::create('progresi', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->json('dati');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('progresi');
    }
};
