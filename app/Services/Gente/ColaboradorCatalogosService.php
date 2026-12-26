<?php

namespace App\Services\Gente;

use App\Models\Gente\OrganizationalArea;
use App\Models\Gente\OrganizationalCenter;
use App\Models\Gente\OrganizationalPosition;
use App\Models\Gente\OrganizationalCatalogItem;
use Illuminate\Support\Facades\Schema;

class ColaboradorCatalogosService
{
    /**
     * Devuelve la lista de cargos únicos presentes en la tabla
     * `geovictoria_asistencias` (columna `cargo`), ordenados
     * alfabéticamente y sin valores vacíos.
     *
     * Si la tabla no tiene ningún cargo registrado (por ejemplo la
     * ingesta de GeoVictoria aún no ha corrido en el entorno), se
     * usa el catálogo hardcodeado de config/seguridad.php como
     * fallback, para no dejar selects vacíos durante el desarrollo
     * o en instalaciones nuevas.
     *
     * @return string[]
     */
    public static function cargos(): array
    {
        if (Schema::hasTable('organizational_positions')) {
            $cargos = OrganizationalPosition::query()
                ->where('activo', true)
                ->orderBy('nombre')
                ->pluck('nombre')
                ->unique()
                ->values()
                ->all();
            if ($cargos !== []) {
                return $cargos;
            }
        }
        return (array) config('seguridad.colaboradores.cargos', []);
    }

    public static function estructura(): array
    {
        if (! Schema::hasTable('organizational_centers')) {
            $centrosConfig = (array) config('seguridad.colaboradores.centros', []);
            $areasConfig = (array) config('seguridad.colaboradores.areas', []);
            $centros = array_map(fn ($nombre, $indice) => ['id' => $indice + 1, 'nombre' => $nombre, 'activo' => true], array_values($centrosConfig), array_keys($centrosConfig));
            $areas = [];
            $cargos = [];
            $areaId = 1;
            foreach ($centros as $centro) {
                foreach ($areasConfig as $nombreArea) {
                    $areas[] = ['id' => $areaId, 'centro_id' => $centro['id'], 'nombre' => $nombreArea, 'activo' => true];
                    $areaId++;
                }
            }
            return ['centros' => $centros, 'areas' => $areas, 'cargos' => $cargos];
        }

        return [
            'centros' => OrganizationalCenter::query()->orderBy('nombre')->get(['id', 'nombre', 'activo'])->toArray(),
            'areas' => OrganizationalArea::query()->orderBy('nombre')->get(['id', 'centro_id', 'nombre', 'activo'])->toArray(),
            'cargos' => OrganizationalPosition::query()->orderBy('nombre')->get(['id', 'area_id', 'nombre', 'activo'])->toArray(),
        ];
    }

    public static function flatCatalogs(): array
    {
        $estructura = self::estructura();
        return [
            'centros' => collect($estructura['centros'])->where('activo', true)->pluck('nombre')->values()->all(),
            'areas' => collect($estructura['areas'])->where('activo', true)->pluck('nombre')->unique()->values()->all(),
            'cargos' => collect($estructura['cargos'])->where('activo', true)->pluck('nombre')->unique()->values()->all(),
        ];
    }

    public static function catalogItemNames(string $categoria): array
    {
        if (Schema::hasTable('organizational_catalog_items')) {
            $nombres = OrganizationalCatalogItem::query()
                ->where('categoria', $categoria)
                ->where('activo', true)
                ->orderBy('nombre')
                ->pluck('nombre')
                ->values()
                ->all();
            if ($nombres !== []) {
                return $nombres;
            }
        }

        return match ($categoria) {
            'tipo_documento' => (array) config('seguridad.colaboradores.tipos_documento', []),
            'eps' => (array) config('seguridad.colaboradores.eps_opciones', []),
            'afp' => (array) config('seguridad.colaboradores.afp_opciones', []),
            'arl' => (array) config('seguridad.colaboradores.arl_opciones', []),
            'tipo_contrato' => (array) config('seguridad.colaboradores.tipos_contrato', []),
            'centro_trabajo' => (array) config('seguridad.colaboradores.centros_trabajo', []),
            'estado_civil' => ['soltero', 'union_libre', 'casado', 'divorciado', 'viudo'],
            default => [],
        };
    }
}
