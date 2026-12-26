<?php

namespace App\Models\Gente;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class OrganizationalArea extends Model
{
    protected $fillable = ['centro_id', 'nombre', 'activo'];

    protected function casts(): array
    {
        return ['activo' => 'boolean'];
    }

    public function centro(): BelongsTo
    {
        return $this->belongsTo(OrganizationalCenter::class, 'centro_id');
    }

    public function cargos(): HasMany
    {
        return $this->hasMany(OrganizationalPosition::class, 'area_id');
    }
}
