<?php

namespace App\Models\Gente;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class OrganizationalJobProfile extends Model
{
    protected $fillable = ['cargo_id', 'nombre', 'activo'];

    protected function casts(): array
    {
        return ['activo' => 'boolean'];
    }

    public function cargo(): BelongsTo
    {
        return $this->belongsTo(OrganizationalPosition::class, 'cargo_id');
    }

    public function funciones(): HasMany
    {
        return $this->hasMany(OrganizationalJobProfileFunction::class, 'perfil_id')->orderBy('orden');
    }
}
