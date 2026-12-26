<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('organizational_catalog_items', function (Blueprint $table) {
            $table->id();
            $table->string('categoria', 50);
            $table->string('nombre');
            $table->boolean('activo')->default(true);
            $table->timestamps();
            $table->unique(['categoria', 'nombre']);
        });

        Schema::create('organizational_job_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('cargo_id')->constrained('organizational_positions')->restrictOnDelete();
            $table->string('nombre');
            $table->boolean('activo')->default(true);
            $table->timestamps();
            $table->unique(['cargo_id', 'nombre']);
        });

        Schema::create('organizational_job_profile_functions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('perfil_id')->constrained('organizational_job_profiles')->cascadeOnDelete();
            $table->string('descripcion', 500);
            $table->unsignedInteger('orden')->default(0);
            $table->boolean('activo')->default(true);
            $table->timestamps();
        });

        $seedData = [
            'tipo_documento' => (array) config('seguridad.colaboradores.tipos_documento', []),
            'eps' => (array) config('seguridad.colaboradores.eps_opciones', []),
            'afp' => (array) config('seguridad.colaboradores.afp_opciones', []),
            'arl' => (array) config('seguridad.colaboradores.arl_opciones', []),
            'tipo_contrato' => (array) config('seguridad.colaboradores.tipos_contrato', []),
            'centro_trabajo' => (array) config('seguridad.colaboradores.centros_trabajo', []),
            'estado_civil' => [
                'soltero', 'union_libre', 'casado', 'divorciado', 'viudo',
            ],
            'perfil' => [],
        ];

        if (Schema::hasTable('colaboradores')) {
            $seedData['tipo_documento'] = array_merge($seedData['tipo_documento'], DB::table('colaboradores')->whereNotNull('tipo_documento')->distinct()->pluck('tipo_documento')->all());
            $seedData['eps'] = array_merge($seedData['eps'], DB::table('colaboradores')->whereNotNull('eps')->distinct()->pluck('eps')->all());
            $seedData['afp'] = array_merge($seedData['afp'], DB::table('colaboradores')->whereNotNull('afp')->distinct()->pluck('afp')->all());
            $seedData['arl'] = array_merge($seedData['arl'], DB::table('colaboradores')->whereNotNull('arl')->distinct()->pluck('arl')->all());
            $seedData['tipo_contrato'] = array_merge($seedData['tipo_contrato'], DB::table('colaboradores')->whereNotNull('tipo_contrato')->distinct()->pluck('tipo_contrato')->all());
            $seedData['centro_trabajo'] = array_merge($seedData['centro_trabajo'], DB::table('colaboradores')->whereNotNull('centro_trabajo')->distinct()->pluck('centro_trabajo')->all());
            $seedData['estado_civil'] = array_merge($seedData['estado_civil'], DB::table('colaboradores')->whereNotNull('estado_civil')->distinct()->pluck('estado_civil')->all());
        }

        foreach ($seedData as $categoria => $nombres) {
            foreach (array_unique(array_map(fn ($nombre) => trim((string) $nombre), $nombres)) as $nombre) {
                if ($nombre !== '') {
                    DB::table('organizational_catalog_items')->insertOrIgnore([
                        'categoria' => $categoria,
                        'nombre' => $nombre,
                        'activo' => true,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }
        }

        if (Schema::hasTable('organizational_centers')) {
            $centro = DB::table('organizational_centers')->orderBy('id')->first();
            if ($centro) {
                DB::table('organizational_centers')->where('id', '!=', $centro->id)->update(['activo' => false]);
            }
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('organizational_job_profile_functions');
        Schema::dropIfExists('organizational_job_profiles');
        Schema::dropIfExists('organizational_catalog_items');
    }
};
