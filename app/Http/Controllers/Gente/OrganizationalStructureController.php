<?php

namespace App\Http\Controllers\Gente;

use App\Http\Controllers\Controller;
use App\Models\Gente\OrganizationalArea;
use App\Models\Gente\OrganizationalCenter;
use App\Models\Gente\OrganizationalPosition;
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

        return Inertia::render('gente/colaboradores/configuracion', [
            'centros' => $centros,
        ]);
    }

    public function storeCenter(Request $request): RedirectResponse
    {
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

    private function validateUniqueArea(Request $request, array $data): void
    {
        $exists = OrganizationalArea::where('centro_id', $data['centro_id'])->where('nombre', trim($data['nombre']))->exists();
        abort_if($exists, 422, 'Ya existe un área con ese nombre en el centro seleccionado.');
    }
}
