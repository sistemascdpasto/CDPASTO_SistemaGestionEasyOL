<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('organizational_centers', function (Blueprint $table) {
            $table->id();
            $table->string('nombre');
            $table->boolean('activo')->default(true);
            $table->timestamps();
            $table->unique('nombre');
        });

        Schema::create('organizational_areas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('centro_id')->constrained('organizational_centers')->cascadeOnUpdate()->restrictOnDelete();
            $table->string('nombre');
            $table->boolean('activo')->default(true);
            $table->timestamps();
            $table->unique(['centro_id', 'nombre']);
        });

        Schema::create('organizational_positions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('area_id')->constrained('organizational_areas')->cascadeOnUpdate()->restrictOnDelete();
            $table->string('nombre');
            $table->boolean('activo')->default(true);
            $table->timestamps();
            $table->unique(['area_id', 'nombre']);
        });

        Schema::table('colaboradores', function (Blueprint $table) {
            $table->foreignId('centro_id')->nullable()->constrained('organizational_centers')->nullOnDelete();
            $table->foreignId('area_id')->nullable()->constrained('organizational_areas')->nullOnDelete();
            $table->foreignId('cargo_id')->nullable()->constrained('organizational_positions')->nullOnDelete();
        });

        $centroNombres = (array) config('seguridad.colaboradores.centros', []);
        foreach ($centroNombres as $nombre) {
            if (trim((string) $nombre) === '') {
                continue;
            }
            DB::table('organizational_centers')->insert([
                'nombre' => trim((string) $nombre),
                'activo' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $centros = DB::table('organizational_centers')->get();
        foreach ($centros as $centro) {
            foreach (['Administrativa', 'Operativa'] as $nombreArea) {
                DB::table('organizational_areas')->insert([
                    'centro_id' => $centro->id,
                    'nombre' => $nombreArea,
                    'activo' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }

        $cargos = collect((array) config('seguridad.colaboradores.cargos', []));
        if (Schema::hasTable('geovictoria_asistencias')) {
            $cargos = $cargos->merge(
                DB::table('geovictoria_asistencias')
                    ->whereNotNull('cargo')
                    ->where('cargo', '!=', '')
                    ->distinct()
                    ->pluck('cargo')
                    ->filter()
            );
        }

        $areaIds = DB::table('organizational_areas')->get()->keyBy(fn ($area) => $area->centro_id.'|'.$area->nombre);
        foreach ($cargos->map(fn ($cargo) => trim((string) $cargo))->filter()->unique(fn ($cargo) => mb_strtoupper($cargo)) as $cargo) {
            $operativo = preg_match('/CONDUCTOR|REPARTO|FLOTA|OPERACI|DESPACHO|BODEGA|SUPERVISOR|MULA|MÓVIL|MOVILIZADOR/i', $cargo) === 1;
            foreach ($centros as $centro) {
                $nombreArea = $operativo ? 'Operativa' : 'Administrativa';
                $area = $areaIds->get($centro->id.'|'.$nombreArea);
                if ($area) {
                    DB::table('organizational_positions')->insertOrIgnore([
                        'area_id' => $area->id,
                        'nombre' => $cargo,
                        'activo' => true,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }
        }

        DB::table('colaboradores')->select(['id', 'centro', 'area', 'cargo'])->orderBy('id')->chunkById(500, function ($filas) {
            foreach ($filas as $fila) {
                $centro = $fila->centro ? DB::table('organizational_centers')->where('nombre', $fila->centro)->first() : null;
                $area = $centro && $fila->area
                    ? DB::table('organizational_areas')->where('centro_id', $centro->id)->where('nombre', $fila->area)->first()
                    : null;
                $cargo = $area && $fila->cargo
                    ? DB::table('organizational_positions')->where('area_id', $area->id)->where('nombre', $fila->cargo)->first()
                    : null;

                DB::table('colaboradores')->where('id', $fila->id)->update([
                    'centro_id' => $centro?->id,
                    'area_id' => $area?->id,
                    'cargo_id' => $cargo?->id,
                ]);
            }
        });
    }

    public function down(): void
    {
        Schema::table('colaboradores', function (Blueprint $table) {
            $table->dropConstrainedForeignId('cargo_id');
            $table->dropConstrainedForeignId('area_id');
            $table->dropConstrainedForeignId('centro_id');
        });
        Schema::dropIfExists('organizational_positions');
        Schema::dropIfExists('organizational_areas');
        Schema::dropIfExists('organizational_centers');
    }
};
