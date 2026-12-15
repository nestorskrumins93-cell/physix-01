<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['dati'])]
class Progress extends Model
{
    protected $table = 'progresi';

    // "object", nevis "array": tā tukšs {} paliek {} (JS to sagaida), nevis kļūst par []
    protected function casts(): array
    {
        return ['dati' => 'object'];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
