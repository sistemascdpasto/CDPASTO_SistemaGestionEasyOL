<?php

namespace App\Http\Controllers\Gente;

use App\Http\Controllers\Controller;
use App\Models\Gente\OrganizationalArea;
use App\Models\Gente\OrganizationalCenter;
use App\Models\Gente\OrganizationalPosition;
use App\Models\Gente\OrganizationalCatalogItem;
use App\Models\Gente\OrganizationalJobProfile;
use App\Models\Seguridad\Colaborador;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class OrganizationalStructureController extends Controller
{
    public function index(): Response
    {
        $centros = OrganizationalCenter::query()
            ->with(['areas' => fn ($query) => $query->orderBy('nombre')->with(['cargos' => fn ($query) => $query->orderBy('nombre')])])
            ->orderBy('nombre')
            ->get();
        $catalogos = OrganizationalCatalogItem::query()->orderBy('categoria')->orderBy('nombre')->get();
        $perfiles = OrganizationalJobProfile::query()
            ->with(['cargo.area.centro', 'funciones'])
            ->orderBy('nombre')
            ->get();

        return Inertia::render('gente/colaboradores/configuracion', [
            'centros' => $centros,
            'catalogos' => $catalogos,
            'perfilesCargo' => $perfiles,
            'resumen' => [
                'area_operativa' => Colaborador::completos()->where('area', 'Operativa')->count(),
                'area_administrativa' => Colaborador::completos()->where('area', 'Administrativa')->count(),
            ],
        ]);
    }

    public function storeCenter(Request $request): RedirectResponse
    {
        if (OrganizationalCenter::where('activo', true)->exists()) {
            abort(422, 'La organización utiliza un centro único. Puede editarlo, pero no crear otro.');
        }
        $data = $request->validate([
            'nombre' => ['required', 'string', 'max:150', 'unique:organizational_centers,nombre'],
            'activo' => ['boolean'],
        ]);
        OrganizationalCenter::create(['nombre' => trim($data['nombre']), 'activo' => $request->boolean('activo', true)]);

        return back()->with('status', 'Centro creado correctamente.');
    }

    public function updateCenter(Request $request, OrganizationalCenter $centro): RedirectResponse
    {
        $data = $request->validate([
            'nombre' => ['required', 'string', 'max:150', Rule::unique('organizational_centers', 'nombre')->ignore($centro->id)],
            'activo' => ['boolean'],
        ]);
        $centro->update(['nombre' => trim($data['nombre']), 'activo' => $request->boolean('activo', $centro->activo)]);

        return back()->with('status', 'Centro actualizado correctamente.');
    }

    public function storeArea(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'centro_id' => ['required', 'integer', 'exists:organizational_centers,id'],
            'nombre' => ['required', 'string', 'max:150'],
            'activo' => ['boolean'],
        ]);
        $this->validateUniqueArea($request, $data);
        OrganizationalArea::create(['centro_id' => $data['centro_id'], 'nombre' => trim($data['nombre']), 'activo' => $request->boolean('activo', true)]);

        return back()->with('status', 'Área creada correctamente.');
    }

    public function updateArea(Request $request, OrganizationalArea $area): RedirectResponse
    {
        $data = $request->validate([
            'centro_id' => ['required', 'integer', 'exists:organizational_centers,id'],
            'nombre' => ['required', 'string', 'max:150'],
            'activo' => ['boolean'],
        ]);
        $exists = OrganizationalArea::where('centro_id', $data['centro_id'])
            ->where('nombre', trim($data['nombre']))
            ->whereKeyNot($area->id)
            ->exists();
        abort_if($exists, 422, 'Ya existe un área con ese nombre en el centro seleccionado.');

        $area->update(['centro_id' => $data['centro_id'], 'nombre' => trim($data['nombre']), 'activo' => $request->boolean('activo', $area->activo)]);

        return back()->with('status', 'Área actualizada correctamente.');
    }

    public function storePosition(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'area_id' => ['required', 'integer', 'exists:organizational_areas,id'],
            'nombre' => ['required', 'string', 'max:150'],
            'activo' => ['boolean'],
        ]);
        $exists = OrganizationalPosition::where('area_id', $data['area_id'])->where('nombre', trim($data['nombre']))->exists();
        abort_if($exists, 422, 'Ya existe un cargo con ese nombre en el área seleccionada.');

        OrganizationalPosition::create(['area_id' => $data['area_id'], 'nombre' => trim($data['nombre']), 'activo' => $request->boolean('activo', true)]);

        return back()->with('status', 'Cargo creado correctamente.');
    }

    public function updatePosition(Request $request, OrganizationalPosition $cargo): RedirectResponse
    {
        $data = $request->validate([
            'area_id' => ['required', 'integer', 'exists:organizational_areas,id'],
            'nombre' => ['required', 'string', 'max:150'],
            'activo' => ['boolean'],
        ]);
        $exists = OrganizationalPosition::where('area_id', $data['area_id'])
            ->where('nombre', trim($data['nombre']))
            ->whereKeyNot($cargo->id)
            ->exists();
        abort_if($exists, 422, 'Ya existe un cargo con ese nombre en el área seleccionada.');

        $cargo->update(['area_id' => $data['area_id'], 'nombre' => trim($data['nombre']), 'activo' => $request->boolean('activo', $cargo->activo)]);

        return back()->with('status', 'Cargo actualizado correctamente.');
    }

    public function destroyCenter(OrganizationalCenter $centro): RedirectResponse
    {
        $centroUsado = $centro->areas()->exists()
            || Colaborador::where('centro_id', $centro->id)->exists();
        abort_if($centroUsado, 422, 'No se puede eliminar el centro porque tiene áreas o colaboradores asociados.');
        $centro->delete();

        return back()->with('status', 'Centro eliminado correctamente.');
    }

    public function destroyArea(OrganizationalArea $area): RedirectResponse
    {
        $areaUsada = $area->cargos()->exists()
            || Colaborador::where('area_id', $area->id)->exists();
        abort_if($areaUsada, 422, 'No se puede eliminar el área porque tiene cargos o colaboradores asociados.');
        $area->delete();

        return back()->with('status', 'Área eliminada correctamente.');
    }

    public function destroyPosition(OrganizationalPosition $cargo): RedirectResponse
    {
        $cargoUsado = OrganizationalJobProfile::where('cargo_id', $cargo->id)->exists()
            || Colaborador::where('cargo_id', $cargo->id)->exists()
            || Colaborador::where('cargo', $cargo->nombre)->exists();
        abort_if($cargoUsado, 422, 'No se puede eliminar el cargo porque tiene colaboradores o perfiles asociados.');
        $cargo->delete();

        return back()->with('status', 'Cargo eliminado correctamente.');
    }

    public function storeCatalog(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'categoria' => ['required', 'string', 'max:50'],
            'nombre' => ['required', 'string', 'max:150'],
            'activo' => ['boolean'],
        ]);
        $exists = OrganizationalCatalogItem::where('categoria', $data['categoria'])->where('nombre', trim($data['nombre']))->exists();
        abort_if($exists, 422, 'Ya existe un registro con ese nombre en el catálogo.');
        OrganizationalCatalogItem::create([
            'categoria' => $data['categoria'],
            'nombre' => trim($data['nombre']),
            'activo' => $request->boolean('activo', true),
        ]);

        return back()->with('status', 'Registro agregado correctamente.');
    }

    public function updateCatalog(Request $request, OrganizationalCatalogItem $catalogo): RedirectResponse
    {
        $data = $request->validate([
            'nombre' => ['required', 'string', 'max:150'],
            'activo' => ['boolean'],
        ]);
        $exists = OrganizationalCatalogItem::where('categoria', $catalogo->categoria)
            ->where('nombre', trim($data['nombre']))
            ->whereKeyNot($catalogo->id)
            ->exists();
        abort_if($exists, 422, 'Ya existe un registro con ese nombre en el catálogo.');
        $catalogo->update(['nombre' => trim($data['nombre']), 'activo' => $request->boolean('activo', $catalogo->activo)]);

        return back()->with('status', 'Registro actualizado correctamente.');
    }

    public function destroyCatalog(OrganizationalCatalogItem $catalogo): RedirectResponse
    {
        $columna = match ($catalogo->categoria) {
            'tipo_documento' => 'tipo_documento',
            'eps' => 'eps',
            'afp' => 'afp',
            'arl' => 'arl',
            'tipo_contrato' => 'tipo_contrato',
            'centro_trabajo' => 'centro_trabajo',
            'estado_civil' => 'estado_civil',
            'perfil' => null,
            default => null,
        };
        $usado = $columna ? Colaborador::where($columna, $catalogo->nombre)->exists() : false;
        abort_if($usado, 422, 'No se puede eliminar porque existen colaboradores que utilizan este registro.');
        $catalogo->delete();

        return back()->with('status', 'Registro eliminado correctamente.');
    }

    public function storeProfile(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'cargo_id' => ['required', 'integer', 'exists:organizational_positions,id'],
            'nombre' => ['required', 'string', 'max:150'],
            'activo' => ['boolean'],
            'funciones' => ['array'],
            'funciones.*.descripcion' => ['required', 'string', 'max:500'],
        ]);
        $exists = OrganizationalJobProfile::where('cargo_id', $data['cargo_id'])->where('nombre', trim($data['nombre']))->exists();
        abort_if($exists, 422, 'Ya existe un perfil con ese nombre para el cargo seleccionado.');

        $perfil = OrganizationalJobProfile::create([
            'cargo_id' => $data['cargo_id'],
            'nombre' => trim($data['nombre']),
            'activo' => $request->boolean('activo', true),
        ]);
        foreach (array_values($data['funciones'] ?? []) as $index => $funcion) {
            $descripcion = trim((string) ($funcion['descripcion'] ?? ''));
            if ($descripcion !== '') {
                $perfil->funciones()->create(['descripcion' => $descripcion, 'orden' => $index + 1, 'activo' => true]);
            }
        }

        return back()->with('status', 'Perfil de cargo creado correctamente.');
    }

    public function updateProfile(Request $request, OrganizationalJobProfile $perfil): RedirectResponse
    {
        $data = $request->validate([
            'cargo_id' => ['required', 'integer', 'exists:organizational_positions,id'],
            'nombre' => ['required', 'string', 'max:150'],
            'activo' => ['boolean'],
            'funciones' => ['array'],
            'funciones.*.descripcion' => ['required', 'string', 'max:500'],
        ]);
        $exists = OrganizationalJobProfile::where('cargo_id', $data['cargo_id'])
            ->where('nombre', trim($data['nombre']))
            ->whereKeyNot($perfil->id)
            ->exists();
        abort_if($exists, 422, 'Ya existe un perfil con ese nombre para el cargo seleccionado.');

        $perfil->update([
            'cargo_id' => $data['cargo_id'],
            'nombre' => trim($data['nombre']),
            'activo' => $request->boolean('activo', $perfil->activo),
        ]);
        $perfil->funciones()->delete();
        foreach (array_values($data['funciones'] ?? []) as $index => $funcion) {
            $descripcion = trim((string) ($funcion['descripcion'] ?? ''));
            if ($descripcion !== '') {
                $perfil->funciones()->create(['descripcion' => $descripcion, 'orden' => $index + 1, 'activo' => true]);
            }
        }

        return back()->with('status', 'Perfil de cargo actualizado correctamente.');
    }

    public function destroyProfile(OrganizationalJobProfile $perfil): RedirectResponse
    {
        $perfil->delete();
        return back()->with('status', 'Perfil de cargo eliminado correctamente.');
    }

    private function validateUniqueArea(Request $request, array $data): void
    {
        $exists = OrganizationalArea::where('centro_id', $data['centro_id'])->where('nombre', trim($data['nombre']))->exists();
        abort_if($exists, 422, 'Ya existe un área con ese nombre en el centro seleccionado.');
    }
}
