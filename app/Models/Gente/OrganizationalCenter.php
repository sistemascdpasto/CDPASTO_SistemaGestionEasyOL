<?php

namespace App\Models\Gente;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class OrganizationalCenter extends Model
{
    protected $fillable = ['nombre', 'activo'];

    protected function casts(): array
    {
        return ['activo' => 'boolean'];
    }

    public function areas(): HasMany
    {
        return $this->hasMany(OrganizationalArea::class, 'centro_id');
    }
}
