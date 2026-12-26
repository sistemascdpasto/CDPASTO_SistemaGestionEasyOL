<?php

namespace App\Models\Gente;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrganizationalJobProfileFunction extends Model
{
    protected $fillable = ['perfil_id', 'descripcion', 'orden', 'activo'];

    protected function casts(): array
    {
        return ['activo' => 'boolean', 'orden' => 'integer'];
    }

    public function perfil(): BelongsTo
    {
        return $this->belongsTo(OrganizationalJobProfile::class, 'perfil_id');
    }
}
