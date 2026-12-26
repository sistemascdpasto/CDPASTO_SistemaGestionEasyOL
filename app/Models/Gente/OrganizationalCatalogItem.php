<?php

namespace App\Models\Gente;

use Illuminate\Database\Eloquent\Model;

class OrganizationalCatalogItem extends Model
{
    protected $fillable = ['categoria', 'nombre', 'activo'];

    protected function casts(): array
    {
        return ['activo' => 'boolean'];
    }
}
