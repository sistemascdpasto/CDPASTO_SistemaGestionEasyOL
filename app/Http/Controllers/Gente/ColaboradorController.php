<?php

namespace App\Http\Controllers\Gente;

use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Http\Requests\Gente\StoreColaboradorRequest;
use App\Http\Requests\Gente\UpdateColaboradorPaso1Request;
use App\Http\Requests\Gente\UpdateColaboradorPaso2Request;
use App\Http\Requests\Gente\UpdateColaboradorPaso3Request;
use App\Http\Requests\Gente\UpdateColaboradorPaso4Request;
use App\Http\Requests\Gente\UpdateColaboradorRequest;
use App\Models\Seguridad\Colaborador;
use App\Models\Seguridad\Entrenamiento;
use App\Models\Gente\OrganizationalArea;
use App\Models\Gente\OrganizationalCenter;
use App\Models\Gente\OrganizationalPosition;
use App\Models\User;
use App\Services\Gente\ColaboradorCatalogosService;
use App\Services\Seguridad\CargoHistorialService;
use App\Services\Seguridad\ColaboradorAutoprovisionService;
use App\Services\Seguridad\IndiceRiesgoCalculator;
use App\Support\Seguridad\ColaboradorDocumentoCampos;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Inertia\Response;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ColaboradorController extends Controller
{
    /**
     * HU05/HU06: columnas y filtros exactos del PDF. `registro` controla
     * borrador/completo (antes vivía en el parámetro `estado`); `estado`
     * ahora significa lo que pide HU06: Activo/Inactivo/Todos.
     */
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString();
        $registro = $request->string('registro')->trim()->toString();
        $estado = $request->string('estado')->trim()->toString();
        $area = $request->string('area')->trim()->toString();
        $cargo = $request->string('cargo')->trim()->toString();
        $licenciaVencida = $request->string('licencia_vencida')->trim()->toString();
        $fechaIngresoDesde = $request->string('fecha_ingreso_desde')->trim()->toString();
        $fechaIngresoHasta = $request->string('fecha_ingreso_hasta')->trim()->toString();
        $vencimientoContrato = $request->string('vencimiento_contrato')->trim()->toString();
        $perPage = $request->integer('per_page', 10);
        $perPage = in_array($perPage, [10, 50, 100, 200], true) ? $perPage : 10;

        // Mismo umbral que la alerta de HU03, para que "próximos a vencer"
        // signifique lo mismo en la alerta y en este filtro.
        $limiteProximoVencer = now()->addDays((int) config('seguridad.dias_alerta_vencimiento_contrato'));

        $colaboradores = Colaborador::query()
            ->select([
                'id', 'cedula', 'nombres', 'apellidos', 'area', 'cargo', 'centro',
                'celular_1', 'codigo_qr_skap', 'correo', 'direccion', 'centro_trabajo',
                'eps', 'eps_otro', 'arl', 'arl_otro', 'fecha_ingreso_empresa', 'tipo_padrino',
                'licencia_fecha_vencimiento',
                'imagen', 'is_active', 'estado_registro', 'wizard_step',
            ])
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('nombres', 'like', "%{$search}%")
                        ->orWhere('apellidos', 'like', "%{$search}%")
                        ->orWhere('cedula', 'like', "%{$search}%");
                });
            })
            ->when(
                $registro === 'borrador',
                fn ($query) => $query->where('estado_registro', 'borrador'),
                fn ($query) => $query->when($registro !== 'todos', fn ($query) => $query->completos())
            )
            ->when($estado === 'activo', fn ($query) => $query->where('is_active', true))
            ->when($estado === 'inactivo', fn ($query) => $query->where('is_active', false))
            ->when($area !== '', fn ($query) => $query->where('area', $area))
            ->when($cargo !== '', fn ($query) => $query->where('cargo', $cargo))
            ->when($licenciaVencida === 'vencida', fn ($query) => $query->whereNotNull('licencia_fecha_vencimiento')->whereDate('licencia_fecha_vencimiento', '<', now()))
            ->when($licenciaVencida === 'vigente', fn ($query) => $query->whereNotNull('licencia_fecha_vencimiento')->whereDate('licencia_fecha_vencimiento', '>=', now()))
            ->when($licenciaVencida === 'sin_fecha', fn ($query) => $query->whereNull('licencia_fecha_vencimiento'))
            ->when($fechaIngresoDesde !== '', fn ($query) => $query->whereDate('fecha_ingreso_empresa', '>=', $fechaIngresoDesde))
            ->when($fechaIngresoHasta !== '', fn ($query) => $query->whereDate('fecha_ingreso_empresa', '<=', $fechaIngresoHasta))
            ->when($vencimientoContrato === 'vencidos', fn ($query) => $query->whereNotNull('contrato_fecha_hasta')->where('contrato_fecha_hasta', '<', now()))
            ->when($vencimientoContrato === 'proximos', fn ($query) => $query->whereNotNull('contrato_fecha_hasta')->whereBetween('contrato_fecha_hasta', [now(), $limiteProximoVencer]))
            ->when($vencimientoContrato === 'vigentes', fn ($query) => $query->where(function ($query) use ($limiteProximoVencer) {
                $query->whereNull('contrato_fecha_hasta')->orWhere('contrato_fecha_hasta', '>', $limiteProximoVencer);
            }))
            ->orderBy('nombres')
            ->paginate($perPage)
            ->withQueryString();

        // Resumen global (siempre sobre todos los registros, sin filtros activos)
        $limiteProximoVencerResumen = now()->addDays((int) config('seguridad.dias_alerta_vencimiento_contrato'));
        $totalCompletos  = Colaborador::completos()->count();
        $resumen = [
            'total'              => $totalCompletos,
            'activos'            => Colaborador::completos()->where('is_active', true)->count(),
            'inactivos'          => Colaborador::completos()->where('is_active', false)->count(),
            'borradores'         => Colaborador::where('estado_registro', 'borrador')->count(),
            'area_operativa'     => Colaborador::completos()->where('area', 'Operativa')->count(),
            'area_administrativa'=> Colaborador::completos()->where('area', 'Administrativa')->count(),
            'contratos_proximos' => Colaborador::completos()
                ->whereNotNull('contrato_fecha_hasta')
                ->whereBetween('contrato_fecha_hasta', [now(), $limiteProximoVencerResumen])
                ->count(),
            'contratos_vencidos' => Colaborador::completos()
                ->whereNotNull('contrato_fecha_hasta')
                ->where('contrato_fecha_hasta', '<', now())
                ->count(),
        ];

        return Inertia::render('gente/colaboradores/index', [
            'colaboradores' => $colaboradores,
            'resumen'        => $resumen,
            'filters' => [
                'search' => $search,
                'registro' => $registro,
                'estado' => $estado,
                'area' => $area,
                'cargo' => $cargo,
                'licencia_vencida' => $licenciaVencida,
                'fecha_ingreso_desde' => $fechaIngresoDesde,
                'fecha_ingreso_hasta' => $fechaIngresoHasta,
                'vencimiento_contrato' => $vencimientoContrato,
                'per_page' => (string) $perPage,
            ],
            'borradoresCount' => $resumen['borradores'],
            'catalogos' => $this->catalogos(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('gente/colaboradores/wizard/index', [
            'colaborador' => null,
            'currentStep' => 1,
            'catalogos' => $this->catalogos(),
        ]);
    }

    /**
     * Paso 1 del wizard: crea el colaborador como borrador. Los pasos
     * siguientes se completan sobre este mismo registro vía wizard().
     */
    public function store(StoreColaboradorRequest $request, ColaboradorAutoprovisionService $autoprovision): RedirectResponse
    {
        $data = $request->validated();

        foreach (ColaboradorDocumentoCampos::PASO1 as $field) {
            unset($data[$field]);
        }

        if ($request->hasFile('imagen')) {
            $data['imagen'] = $request->file('imagen')->store('colaboradores', 'public');
        }

        if (empty($data['user_id'])) {
            $data['user_id'] = $autoprovision->provisionar($data['cedula'], $data['nombres'], $data['apellidos'], $data['correo'] ?? null)->id;
        }

        $colaborador = Colaborador::create([
            ...$data,
            'is_active' => $request->boolean('is_active', true),
            'estado_registro' => 'borrador',
            'wizard_step' => 1,
        ]);

        $this->storeDocuments($request, $colaborador, ColaboradorDocumentoCampos::PASO1);

        return to_route('gente.colaboradores.wizard', $colaborador);
    }

    /**
     * Muestra el wizard sobre un colaborador ya existente: retoma un
     * borrador donde se quedó, o permite revisar/editar cualquier paso de
     * un colaborador ya completo (esta es también la vista de "editar").
     */
    public function wizard(Request $request, Colaborador $colaborador): Response
    {
        $maxStep = max(1, (int) $colaborador->wizard_step);
        // Un borrador arranca en el siguiente paso sin completar; un
        // colaborador completo arranca en el Paso 1 para revisar desde el
        // principio (no tendría sentido aterrizar siempre en "Archivos").
        $siguienteStepPorDefecto = $colaborador->estado_registro === 'completo' ? 1 : min($maxStep + 1, 4);
        $currentStep = min(max((int) $request->integer('paso', $siguienteStepPorDefecto), 1), 4);

        $colaboradorData = $this->colaboradorArrayConFechasSimples($colaborador);
        $colaboradorData = [...$colaboradorData, ...$this->documentPaths($colaborador)];

        return Inertia::render('gente/colaboradores/wizard/index', [
            'colaborador' => $colaboradorData,
            'currentStep' => $currentStep,
            'catalogos' => $this->catalogos(),
            'historialCargos' => $colaborador->cargos()->orderByDesc('fecha_inicio')->get(),
            'usuarios' => $this->usuariosVinculables($colaborador),
        ]);
    }

    /**
     * @return array<string, array<int, string|array{value:string,label:string}>>
     */
    private function catalogos(): array
    {
        $flat = ColaboradorCatalogosService::flatCatalogs();
        $estructura = ColaboradorCatalogosService::estructura();
        return [
            'tiposDocumento' => ColaboradorCatalogosService::catalogItemNames('tipo_documento'),
            'epsOpciones' => ColaboradorCatalogosService::catalogItemNames('eps'),
            'afpOpciones' => ColaboradorCatalogosService::catalogItemNames('afp'),
            'arlOpciones' => ColaboradorCatalogosService::catalogItemNames('arl'),
            'cargos' => $flat['cargos'],
            'centros' => $flat['centros'],
            'centrosTrabajo' => ColaboradorCatalogosService::catalogItemNames('centro_trabajo'),
            'tiposContrato' => ColaboradorCatalogosService::catalogItemNames('tipo_contrato'),
            'estadosCiviles' => ColaboradorCatalogosService::catalogItemNames('estado_civil'),
            'motivosRetiro' => config('seguridad.colaboradores.motivos_retiro'),
            'licenciaCategorias' => config('seguridad.colaboradores.licencia_conduccion_categorias'),
            'areas' => $flat['areas'],
            'centrosOrganizacionales' => $estructura['centros'],
            'areasOrganizacionales' => $estructura['areas'],
            'cargosOrganizacionales' => $estructura['cargos'],
            'estratos' => config('seguridad.colaboradores.estratos'),
            'sexoOpciones' => config('seguridad.colaboradores.sexo_opciones'),
            'estadoFiltroOpciones' => config('seguridad.colaboradores.estado_filtro_opciones'),
            'vencimientoContratoOpciones' => config('seguridad.colaboradores.vencimiento_contrato_opciones'),
            'tiposPadrino' => config('seguridad.colaboradores.tipos_padrino'),
        ];
    }

    public function updatePaso1(UpdateColaboradorPaso1Request $request, Colaborador $colaborador): RedirectResponse
    {
        $data = $request->validated();

        foreach (ColaboradorDocumentoCampos::PASO1 as $field) {
            unset($data[$field]);
        }

        if ($request->hasFile('imagen')) {
            if ($colaborador->imagen) {
                Storage::disk('public')->delete($colaborador->imagen);
            }

            $data['imagen'] = $request->file('imagen')->store('colaboradores', 'public');
        } else {
            // Sin archivo nuevo, no se toca la foto ya guardada — 'imagen'
            // siempre llega en el request (aunque sea vacía) porque Inertia
            // envía todos los campos del formulario en cada envío.
            unset($data['imagen']);
        }

        $colaborador->update([
            ...$data,
            'wizard_step' => max((int) $colaborador->wizard_step, 1),
        ]);

        $this->storeDocuments($request, $colaborador, ColaboradorDocumentoCampos::PASO1);

        return to_route('gente.colaboradores.wizard', ['colaborador' => $colaborador, 'paso' => 2]);
    }

    public function updatePaso2(UpdateColaboradorPaso2Request $request, Colaborador $colaborador): RedirectResponse
    {
        $data = $request->validated();

        foreach (ColaboradorDocumentoCampos::PASO2 as $field) {
            unset($data[$field]);
        }

        $colaborador->update([
            ...$data,
            'wizard_step' => max((int) $colaborador->wizard_step, 2),
        ]);

        $this->storeDocuments($request, $colaborador, ColaboradorDocumentoCampos::PASO2);

        return to_route('gente.colaboradores.wizard', ['colaborador' => $colaborador, 'paso' => 3]);
    }

    public function updatePaso3(UpdateColaboradorPaso3Request $request, Colaborador $colaborador, CargoHistorialService $cargoHistorial): RedirectResponse
    {
        $data = $request->validated();
        if (! empty($data['centro_id'])) {
            $centro = OrganizationalCenter::find($data['centro_id']);
            if ($centro) {
                $data['centro'] = $centro->nombre;
            }
        }
        if (! empty($data['area_id'])) {
            $area = OrganizationalArea::find($data['area_id']);
            if ($area) {
                $data['area'] = $area->nombre;
            }
        }
        if (! empty($data['cargo_id'])) {
            $cargoCatalogo = OrganizationalPosition::find($data['cargo_id']);
            if ($cargoCatalogo) {
                $data['cargo'] = $cargoCatalogo->nombre;
            }
        }
        $cargo = $data['cargo'] ?? null;
        $cargoFechaInicio = $data['cargo_fecha_inicio'] ?? null;
        unset($data['cargo'], $data['cargo_fecha_inicio']);

        $colaborador->update([
            ...$data,
            'wizard_step' => max((int) $colaborador->wizard_step, 3),
        ]);

        if ($cargo && $cargoFechaInicio) {
            $cargoHistorial->asignar($colaborador, $cargo, $cargoFechaInicio);
        }

        return to_route('gente.colaboradores.wizard', ['colaborador' => $colaborador, 'paso' => 4]);
    }

    public function updatePaso4(UpdateColaboradorPaso4Request $request, Colaborador $colaborador): RedirectResponse
    {
        $data = $request->validated();

        foreach (ColaboradorDocumentoCampos::PASO4 as $field) {
            unset($data[$field]);
        }
        unset($data['licencia_conduccion_categorias']);

        $colaborador->update([
            ...$data,
            'estado_registro' => 'completo',
            'wizard_step' => 4,
        ]);

        $this->storeDocuments($request, $colaborador, ColaboradorDocumentoCampos::PASO4);

        return to_route('gente.colaboradores.show', $colaborador)->with('status', 'Colaborador registrado correctamente.');
    }

    public function show(Colaborador $colaborador, IndiceRiesgoCalculator $calculator): Response
    {
        $documentos = $this->documentPaths($colaborador);
        $colaboradorData = [...$this->colaboradorArrayConFechasSimples($colaborador), ...$documentos];

        return Inertia::render('gente/colaboradores/show', [
            'colaborador' => $colaboradorData,
            'indiceRiesgo' => $calculator->calcular($colaborador),
            'pruebas' => $colaborador->pruebasAlcoholemia()
                ->with('alcoholimetro:id,codigo')
                ->latest('fecha_hora')
                ->limit(25)
                ->get(),
            'condicionesSalud' => $colaborador->condicionesSalud()
                ->latest('fecha_hora')
                ->limit(25)
                ->get(),
            'evaluacionesMedicas' => $colaborador->evaluacionesMedicas()
                ->with('conceptoAptitud:id,nombre')
                ->latest('fecha_evaluacion')
                ->limit(25)
                ->get(),
            'llamadosAtencion' => $colaborador->llamadosAtencion()
                ->with('registradoPor:id,name')
                ->latest('fecha_hora')
                ->limit(25)
                ->get(),
            'entrenamientos' => $colaborador->entrenamientos()
                ->with(['entrenamiento:id,nombre', 'registradoPor:id,name'])
                ->orderByDesc('fecha_registro')
                ->orderByDesc('hora_registro')
                ->limit(50)
                ->get(),
            'entrenamientosCatalogo' => Entrenamiento::orderBy('nombre')->get(['id', 'nombre']),
            'certificadosAprendizaje' => [
                'escuelaPilotos' => count($documentos['documento_escuela_pilotos'] ?? []) > 0,
                'brigadista' => count($documentos['documento_certificado_brigadista'] ?? []) > 0,
            ],
        ]);
    }

    /**
     * HU04: botón dedicado en la vista de detalle para activar/desactivar
     * al colaborador en el sistema. Se sincroniza en ambos sentidos con la
     * cuenta de usuario vinculada (si tiene una), para que no quede activa
     * en Gestión de Usuarios un colaborador desactivado, ni bloqueada la
     * cuenta de uno que se vuelve a activar.
     */
    public function toggleActivo(Colaborador $colaborador): RedirectResponse
    {
        $colaborador->update(['is_active' => ! $colaborador->is_active]);

        $colaborador->user?->update(['is_active' => $colaborador->is_active]);

        return back()->with('status', $colaborador->is_active ? 'Colaborador activado.' : 'Colaborador desactivado.');
    }

    public function exportar(): StreamedResponse
    {
        $columnas = Schema::getColumnListing('colaboradores');
        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();

        $encabezados = array_map(fn (string $columna) => str($columna)->replace('_', ' ')->headline()->toString(), $columnas);
        $encabezados[] = 'Cantidad de documentos';
        $encabezados[] = 'Documentos';

        foreach ($encabezados as $indice => $encabezado) {
            $sheet->setCellValueByColumnAndRow($indice + 1, 1, $encabezado);
        }

        $fila = 2;
        Colaborador::query()
            ->with('documentos:id,colaborador_id,campo,path,fecha_documento')
            ->orderBy('nombres')
            ->chunkById(500, function ($colaboradores) use (&$fila, $sheet, $columnas) {
                foreach ($colaboradores as $colaborador) {
                    foreach ($columnas as $indice => $columna) {
                        $valor = $colaborador->getAttribute($columna);
                        if ($valor instanceof \DateTimeInterface) {
                            $valor = $valor->format('Y-m-d');
                        } elseif (is_bool($valor)) {
                            $valor = $valor ? 'Sí' : 'No';
                        } elseif (is_array($valor) || is_object($valor)) {
                            $valor = json_encode($valor, JSON_UNESCAPED_UNICODE);
                        }
                        $valor = is_string($valor) && str_starts_with($valor, '=') ? "'".$valor : $valor;
                        $sheet->setCellValueByColumnAndRow($indice + 1, $fila, $valor);
                    }

                    $documentos = $colaborador->documentos;
                    $sheet->setCellValueByColumnAndRow(count($columnas) + 1, $fila, $documentos->count());
                    $sheet->setCellValueByColumnAndRow(
                        count($columnas) + 2,
                        $fila,
                        $documentos->map(fn ($documento) => trim(($documento->campo ? $documento->campo.': ' : '').($documento->path ?? '')))->implode(' | ')
                    );
                    $fila++;
                }
            });

        $sheet->freezePane('A2');
        $sheet->setAutoFilter($sheet->calculateWorksheetDimension());
        foreach (range('A', $sheet->getHighestColumn()) as $columnaLetra) {
            $sheet->getColumnDimension($columnaLetra)->setWidth(18);
        }
        $sheet->getStyle('A1:'.$sheet->getHighestColumn().'1')->getFont()->setBold(true);

        $nombreArchivo = 'colaboradores_'.now()->format('Y-m-d_His').'.xlsx';

        return response()->streamDownload(function () use ($spreadsheet) {
            (new Xlsx($spreadsheet))->save('php://output');
        }, $nombreArchivo, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ]);
    }

    /**
     * "Editar" reutiliza el mismo wizard que crear: para un colaborador ya
     * completo simplemente arranca en el Paso 1 con los 4 pasos
     * desbloqueados (ver wizard()).
     */
    public function edit(Request $request, Colaborador $colaborador): Response
    {
        return $this->wizard($request, $colaborador);
    }

    public function update(UpdateColaboradorRequest $request, Colaborador $colaborador, CargoHistorialService $cargoHistorial, ColaboradorAutoprovisionService $autoprovision): RedirectResponse
    {
        $data = $request->validated();

        if (! empty($data['centro_id'])) {
            $centro = OrganizationalCenter::find($data['centro_id']);
            if ($centro) $data['centro'] = $centro->nombre;
        }
        if (! empty($data['area_id'])) {
            $area = OrganizationalArea::find($data['area_id']);
            if ($area) $data['area'] = $area->nombre;
        }
        if (! empty($data['cargo_id'])) {
            $cargoCatalogo = OrganizationalPosition::find($data['cargo_id']);
            if ($cargoCatalogo) $data['cargo'] = $cargoCatalogo->nombre;
        }

        foreach (ColaboradorDocumentoCampos::todas() as $field) {
            unset($data[$field]);
        }
        unset($data['licencia_conduccion_categorias']);

        $cargo = $data['cargo'] ?? null;
        $cargoFechaInicio = $data['cargo_fecha_inicio'] ?? null;
        unset($data['cargo'], $data['cargo_fecha_inicio']);

        if ($request->hasFile('imagen')) {
            if ($colaborador->imagen) {
                Storage::disk('public')->delete($colaborador->imagen);
            }

            $data['imagen'] = $request->file('imagen')->store('colaboradores', 'public');
        } else {
            unset($data['imagen']);
        }

        $colaborador->update([
            ...$data,
            'is_active' => $request->boolean('is_active', true),
        ]);

        if ($cargo && $cargoFechaInicio && $cargo !== $colaborador->cargoActual?->cargo) {
            $cargoHistorial->asignar($colaborador, $cargo, $cargoFechaInicio);
        }

        if ($colaborador->user_id) {
            $usuario = User::find($colaborador->user_id);

            if ($usuario) {
                $autoprovision->sincronizarCorreo($usuario, $data['correo'] ?? null);
            }
        }

        $this->storeDocuments($request, $colaborador, ColaboradorDocumentoCampos::todas());

        return to_route('gente.colaboradores.index')->with('status', 'Colaborador actualizado correctamente.');
    }

    public function destroy(Colaborador $colaborador): RedirectResponse
    {
        foreach ($this->documentPaths($colaborador) as $paths) {
            foreach ($paths as $path) {
                Storage::disk('public')->delete($path['path']);
            }
        }

        $colaborador->delete();

        return to_route('gente.colaboradores.index')->with('status', 'Colaborador eliminado correctamente.');
    }

    /**
     * @param  array<int, string>  $campos
     */
    private function storeDocuments(Request $request, Colaborador $colaborador, array $campos): void
    {
        foreach ($campos as $field) {
            $files = $request->file($field, []);
            $files = is_array($files) ? $files : [$files];

            foreach (array_filter($files) as $file) {
                $colaborador->documentos()->create([
                    'campo' => $field,
                    'path' => $file->store('colaboradores/documentos', 'public'),
                    'fecha_documento' => now()->toDateString(),
                ]);
            }
        }
    }

    private function usuariosVinculables(?Colaborador $colaborador = null): Collection
    {
        return User::role(Role::Colaborador->value)
            ->where(function ($query) use ($colaborador) {
                $query->whereDoesntHave('colaborador')
                    ->when($colaborador?->user_id, fn ($q) => $q->orWhere('id', $colaborador->user_id));
            })
            ->orderBy('name')
            ->get(['id', 'name', 'identification_number']);
    }

    /**
     * `toArray()` serializa los atributos con cast 'date' como datetime ISO
     * completo (ej. "2024-06-01T00:00:00.000000Z"), lo que no calza con el
     * formato "Y-m-d" que esperan los <input type="date"> del wizard ni con
     * el valor que se vuelve a enviar al reenviar un paso sin tocar esa
     * fecha. Se normalizan a "Y-m-d" antes de mandarlos a Inertia.
     */
    private function colaboradorArrayConFechasSimples(Colaborador $colaborador): array
    {
        $data = $colaborador->toArray();

        foreach ($colaborador->getCasts() as $campo => $cast) {
            if ($cast === 'date' && $colaborador->{$campo} !== null) {
                $data[$campo] = $colaborador->{$campo}->toDateString();
            }
        }

        return $data;
    }

    private function documentPaths(Colaborador $colaborador): array
    {
        $paths = [];

        foreach (ColaboradorDocumentoCampos::todas() as $field) {
            $paths[$field] = $colaborador->{$field}
                ? [['path' => $colaborador->{$field}, 'fecha' => null]]
                : [];
        }

        foreach ($colaborador->documentos as $documento) {
            $paths[$documento->campo][] = [
                'path' => $documento->path,
                'fecha' => $documento->fecha_documento?->format('Y-m-d'),
            ];
        }

        return $paths;
    }
}
