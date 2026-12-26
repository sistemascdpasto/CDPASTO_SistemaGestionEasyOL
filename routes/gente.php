<?php

use App\Http\Controllers\Gente\AusentismoController;
use App\Http\Controllers\Gente\ColaboradorCalificacionController;
use App\Http\Controllers\Gente\ColaboradorController;
use App\Http\Controllers\Gente\ColaboradorEntrenamientoController;
use App\Http\Controllers\Gente\ColaboradorImportController;
use App\Http\Controllers\Gente\CorreccionMarcacionController;
use App\Http\Controllers\Gente\DpoAcademyController;
use App\Http\Controllers\Gente\GeovictoriaAsistenciaController;
use App\Http\Controllers\Gente\IncentivosController;
use App\Http\Controllers\Gente\LlamadoAtencionController;
use App\Http\Controllers\Gente\OrganizationalStructureController;
use App\Http\Controllers\Gente\PlanPremiacionController;
use App\Http\Controllers\Gente\ReferenciaExternaController;
use App\Http\Controllers\Gente\ResponsableRutaController;
use App\Http\Controllers\Gente\SeguimientoPruebasController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'active', 'role:Administrador|Gente', 'submodule.access'])
    ->prefix('modules/gente')
    ->name('gente.')
    ->group(function () {
        Route::get('colaboradores/exportar', [ColaboradorController::class, 'exportar'])
            ->name('colaboradores.exportar');
        Route::get('colaboradores/configuracion', [OrganizationalStructureController::class, 'index'])
            ->name('colaboradores.configuracion');
        Route::post('colaboradores/configuracion/centros', [OrganizationalStructureController::class, 'storeCenter'])
            ->name('colaboradores.configuracion.centros.store');
        Route::patch('colaboradores/configuracion/centros/{centro}', [OrganizationalStructureController::class, 'updateCenter'])
            ->name('colaboradores.configuracion.centros.update');
        Route::post('colaboradores/configuracion/areas', [OrganizationalStructureController::class, 'storeArea'])
            ->name('colaboradores.configuracion.areas.store');
        Route::patch('colaboradores/configuracion/areas/{area}', [OrganizationalStructureController::class, 'updateArea'])
            ->name('colaboradores.configuracion.areas.update');
        Route::post('colaboradores/configuracion/cargos', [OrganizationalStructureController::class, 'storePosition'])
            ->name('colaboradores.configuracion.cargos.store');
        Route::patch('colaboradores/configuracion/cargos/{cargo}', [OrganizationalStructureController::class, 'updatePosition'])
            ->name('colaboradores.configuracion.cargos.update');
        Route::delete('colaboradores/configuracion/centros/{centro}', [OrganizationalStructureController::class, 'destroyCenter'])
            ->name('colaboradores.configuracion.centros.destroy');
        Route::delete('colaboradores/configuracion/areas/{area}', [OrganizationalStructureController::class, 'destroyArea'])
            ->name('colaboradores.configuracion.areas.destroy');
        Route::delete('colaboradores/configuracion/cargos/{cargo}', [OrganizationalStructureController::class, 'destroyPosition'])
            ->name('colaboradores.configuracion.cargos.destroy');
        Route::post('colaboradores/configuracion/catalogos', [OrganizationalStructureController::class, 'storeCatalog'])
            ->name('colaboradores.configuracion.catalogos.store');
        Route::patch('colaboradores/configuracion/catalogos/{catalogo}', [OrganizationalStructureController::class, 'updateCatalog'])
            ->name('colaboradores.configuracion.catalogos.update');
        Route::delete('colaboradores/configuracion/catalogos/{catalogo}', [OrganizationalStructureController::class, 'destroyCatalog'])
            ->name('colaboradores.configuracion.catalogos.destroy');
        Route::post('colaboradores/configuracion/perfiles-cargo', [OrganizationalStructureController::class, 'storeProfile'])
            ->name('colaboradores.configuracion.perfiles.store');
        Route::patch('colaboradores/configuracion/perfiles-cargo/{perfil}', [OrganizationalStructureController::class, 'updateProfile'])
            ->name('colaboradores.configuracion.perfiles.update');
        Route::delete('colaboradores/configuracion/perfiles-cargo/{perfil}', [OrganizationalStructureController::class, 'destroyProfile'])
            ->name('colaboradores.configuracion.perfiles.destroy');

        Route::get('colaboradores/referencias/departamentos', [ReferenciaExternaController::class, 'departamentos'])
            ->name('colaboradores.referencias.departamentos');
        Route::get('colaboradores/referencias/ciudades', [ReferenciaExternaController::class, 'ciudades'])
            ->name('colaboradores.referencias.ciudades');
        Route::get('colaboradores/referencias/instituciones-sena', [ReferenciaExternaController::class, 'institucionesSena'])
            ->name('colaboradores.referencias.instituciones-sena');

        Route::post('colaboradores/importar', [ColaboradorImportController::class, 'store'])
            ->name('colaboradores.importar');

        Route::resource('colaboradores', ColaboradorController::class)
            ->parameters(['colaboradores' => 'colaborador'])
            ->only(['create', 'store', 'edit', 'update', 'destroy']);

        Route::get('colaboradores/{colaborador}/wizard', [ColaboradorController::class, 'wizard'])
            ->name('colaboradores.wizard');
        Route::patch('colaboradores/{colaborador}/paso-1', [ColaboradorController::class, 'updatePaso1'])
            ->name('colaboradores.paso1.update');
        Route::patch('colaboradores/{colaborador}/paso-2', [ColaboradorController::class, 'updatePaso2'])
            ->name('colaboradores.paso2.update');
        Route::patch('colaboradores/{colaborador}/paso-3', [ColaboradorController::class, 'updatePaso3'])
            ->name('colaboradores.paso3.update');
        Route::patch('colaboradores/{colaborador}/paso-4', [ColaboradorController::class, 'updatePaso4'])
            ->name('colaboradores.paso4.update');

        Route::patch('colaboradores/{colaborador}/toggle-activo', [ColaboradorController::class, 'toggleActivo'])
            ->name('colaboradores.toggle-activo');

        Route::post('colaboradores/{colaborador}/llamados-atencion', [LlamadoAtencionController::class, 'store'])
            ->name('colaboradores.llamados-atencion.store');
        Route::post('colaboradores/{colaborador}/entrenamientos', [ColaboradorEntrenamientoController::class, 'store'])
            ->name('colaboradores.entrenamientos.store');

        Route::post('plan-premiacion/toggle-checklist', [PlanPremiacionController::class, 'toggleChecklist'])
            ->name('plan-premiacion.toggle-checklist');

        Route::get('plan-padrinos', [SeguimientoPruebasController::class, 'index'])
            ->name('plan-padrinos.index');
        Route::post('plan-padrinos/toggle', [SeguimientoPruebasController::class, 'toggle'])
            ->name('plan-padrinos.toggle');
        Route::post('plan-padrinos/criterios/autonomia', [SeguimientoPruebasController::class, 'updateAutonomia'])
            ->name('plan-padrinos.criterios.autonomia');
        Route::post('plan-padrinos/criterios/importar', [SeguimientoPruebasController::class, 'importarCriterios'])
            ->name('plan-padrinos.criterios.importar');
        Route::post('plan-padrinos/criterios/limpiar', [SeguimientoPruebasController::class, 'limpiarCriterios'])
            ->name('plan-padrinos.criterios.limpiar');
        Route::post('plan-padrinos/criterios/toggle-indicador', [SeguimientoPruebasController::class, 'toggleIndicador'])
            ->name('plan-padrinos.criterios.toggle-indicador');
        Route::post('plan-padrinos/criterios/columna-extra', [SeguimientoPruebasController::class, 'crearColumnaExtra'])
            ->name('plan-padrinos.criterios.columna-extra.crear');
        Route::delete('plan-padrinos/criterios/columna-extra/{columna}', [SeguimientoPruebasController::class, 'eliminarColumnaExtra'])
            ->name('plan-padrinos.criterios.columna-extra.eliminar');
        Route::post('plan-padrinos/criterios/columna-extra/{columna}/toggle', [SeguimientoPruebasController::class, 'toggleColumnaExtraValor'])
            ->name('plan-padrinos.criterios.columna-extra.toggle');
        Route::post('plan-padrinos/criterios/rol-padrino', [SeguimientoPruebasController::class, 'updateRolPadrino'])
            ->name('plan-padrinos.criterios.rol-padrino');
        Route::post('plan-padrinos/padrinos/mensaje', [SeguimientoPruebasController::class, 'updateMensajePadrino'])
            ->name('plan-padrinos.padrinos.mensaje');
        Route::post('plan-padrinos/apadrinados/asignar-padrino', [SeguimientoPruebasController::class, 'asignarPadrino'])
            ->name('plan-padrinos.apadrinados.asignar-padrino');

        Route::post('calificaciones/importar', [ColaboradorCalificacionController::class, 'importar'])
            ->name('calificaciones.importar');
        Route::post('calificaciones/limpiar', [ColaboradorCalificacionController::class, 'limpiar'])
            ->name('calificaciones.limpiar');

        Route::post('dpo-academy/importar', [DpoAcademyController::class, 'importar'])
            ->name('dpo-academy.importar');
        Route::post('dpo-academy/limpiar', [DpoAcademyController::class, 'limpiar'])
            ->name('dpo-academy.limpiar');

        Route::post('ausentismo/importar', [AusentismoController::class, 'importar'])
            ->name('ausentismo.importar');
        Route::post('ausentismo/limpiar', [AusentismoController::class, 'limpiar'])
            ->name('ausentismo.limpiar');

        Route::post('responsable-ruta/inicio', [ResponsableRutaController::class, 'storeInicio'])
            ->name('responsable-ruta.inicio');
        Route::post('responsable-ruta/finalizacion', [ResponsableRutaController::class, 'storeFin'])
            ->name('responsable-ruta.finalizacion');

        Route::post('incentivos/importar', [IncentivosController::class, 'store'])
            ->name('incentivos.importar');
    });

Route::middleware(['auth', 'active', 'role:Administrador|Seguridad|Flota|Gente', 'submodule.access'])
    ->prefix('modules/gente')
    ->name('gente.')
    ->group(function () {
        Route::resource('colaboradores', ColaboradorController::class)
            ->parameters(['colaboradores' => 'colaborador'])
            ->only(['index', 'show']);

        Route::get('plan-padrinos/alertas-bell', [SeguimientoPruebasController::class, 'alertasBell'])
            ->name('plan-padrinos.alertas-bell');
        Route::get('plan-padrinos/criterios', [SeguimientoPruebasController::class, 'criterios'])
            ->name('plan-padrinos.criterios');
        Route::get('plan-padrinos/criterios/plantilla', [SeguimientoPruebasController::class, 'plantillaCriterios'])
            ->name('plan-padrinos.criterios.plantilla');
        Route::get('plan-padrinos/padrinos', [SeguimientoPruebasController::class, 'padrinos'])
            ->name('plan-padrinos.padrinos');
        Route::get('plan-padrinos/apadrinados', [SeguimientoPruebasController::class, 'apadrinados'])
            ->name('plan-padrinos.apadrinados');
        Route::get('plan-padrinos/parejas', [SeguimientoPruebasController::class, 'parejas'])
            ->name('plan-padrinos.parejas');
        Route::post('plan-padrinos/evidencias', [SeguimientoPruebasController::class, 'subirEvidencias'])
            ->name('plan-padrinos.evidencias.subir');
        Route::delete('plan-padrinos/evidencias/{evidencia}', [SeguimientoPruebasController::class, 'eliminarEvidencia'])
            ->name('plan-padrinos.evidencias.eliminar');

        Route::get('plan-premiacion', [PlanPremiacionController::class, 'index'])
            ->name('plan-premiacion.index');
        Route::get('plan-premiacion/exportar', [PlanPremiacionController::class, 'exportar'])
            ->name('plan-premiacion.exportar');
        Route::get('plan-premiacion/{colaborador}', [PlanPremiacionController::class, 'show'])
            ->name('plan-premiacion.show');

        Route::get('responsable-ruta', [ResponsableRutaController::class, 'index'])
            ->name('responsable-ruta.index');

        Route::get('calificaciones', [ColaboradorCalificacionController::class, 'index'])
            ->name('calificaciones.index');
        Route::get('calificaciones/exportar', [ColaboradorCalificacionController::class, 'exportar'])
            ->name('calificaciones.exportar');

        Route::get('dpo-academy', [DpoAcademyController::class, 'index'])
            ->name('dpo-academy.index');
        Route::get('dpo-academy/exportar', [DpoAcademyController::class, 'exportar'])
            ->name('dpo-academy.exportar');

        Route::get('ausentismo', [AusentismoController::class, 'index'])
            ->name('ausentismo.index');
        Route::get('ausentismo/exportar', [AusentismoController::class, 'exportar'])
            ->name('ausentismo.exportar');

        Route::get('incentivos', [IncentivosController::class, 'index'])
            ->name('incentivos.index');

        Route::get('incentivos/variable', [IncentivosController::class, 'variable'])
            ->name('incentivos.variable');
    });

Route::middleware(['auth', 'active', 'role:Administrador|Gente', 'submodule.access'])
    ->prefix('modules/gente')
    ->name('gente.')
    ->group(function () {
        Route::get('asistencia-geovictoria', [GeovictoriaAsistenciaController::class, 'index'])
            ->name('asistencia-geovictoria.index');
    });

Route::middleware(['auth', 'active', 'role:Administrador|Gente|Seguridad', 'submodule.access'])
    ->prefix('modules/gente')
    ->name('gente.')
    ->group(function () {
        Route::post('correccion-marcaciones/preview',  [CorreccionMarcacionController::class, 'preview'])  ->name('correccion-marcaciones.preview');
        Route::post('correccion-marcaciones/importar', [CorreccionMarcacionController::class, 'importar']) ->name('correccion-marcaciones.importar');
        Route::post('correccion-marcaciones/limpiar',  [CorreccionMarcacionController::class, 'limpiar'])  ->name('correccion-marcaciones.limpiar');
        Route::delete('correccion-marcaciones/{id}',   [CorreccionMarcacionController::class, 'destroy'])  ->name('correccion-marcaciones.destroy');
    });

Route::middleware(['auth', 'active', 'role:Administrador|Seguridad|Gente', 'submodule.access'])
    ->prefix('modules/gente')
    ->name('gente.')
    ->group(function () {
        Route::get('correccion-marcaciones',              [CorreccionMarcacionController::class, 'index'])    ->name('correccion-marcaciones.index');
        Route::get('correccion-marcaciones/exportar.csv', [CorreccionMarcacionController::class, 'exportar']) ->name('correccion-marcaciones.exportar');
        Route::get('correccion-marcaciones/plantilla.csv',[CorreccionMarcacionController::class, 'plantilla'])->name('correccion-marcaciones.plantilla');
    });
