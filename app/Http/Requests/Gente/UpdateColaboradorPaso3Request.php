<?php

namespace App\Http\Requests\Gente;

use App\Http\Requests\Seguridad\Concerns\ValidatesFutureDates;
use App\Services\Gente\ColaboradorCatalogosService;
use App\Models\Gente\OrganizationalArea;
use App\Models\Gente\OrganizationalCenter;
use App\Models\Gente\OrganizationalPosition;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateColaboradorPaso3Request extends FormRequest
{
    use ValidatesFutureDates;

    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $colaborador = $this->route('colaborador');

        return [
            'area' => ['nullable', Rule::in(ColaboradorCatalogosService::flatCatalogs()['areas'])],
            'cargo' => ['nullable', Rule::in(ColaboradorCatalogosService::cargos())],
            'centro_id' => ['nullable', 'integer', 'exists:organizational_centers,id'],
            'area_id' => ['nullable', 'integer', 'exists:organizational_areas,id'],
            'cargo_id' => ['nullable', 'integer', 'exists:organizational_positions,id'],
            'cargo_fecha_inicio' => [
                'nullable',
                'date',
                Rule::requiredIf(fn () => $this->input('cargo') && $this->input('cargo') !== $colaborador?->cargo),
            ],

            'centro' => ['nullable', Rule::in(ColaboradorCatalogosService::flatCatalogs()['centros'])],
            'centro_trabajo' => ['nullable', Rule::in(ColaboradorCatalogosService::catalogItemNames('centro_trabajo'))],
            'fecha_ingreso_empresa' => ['nullable', 'date'],
            'fecha_retiro_empresa' => ['nullable', 'date', $this->futureUnlessUnchanged($colaborador, 'fecha_retiro_empresa')],
            'motivo_retiro' => ['nullable', Rule::in(config('seguridad.colaboradores.motivos_retiro'))],
            'tipo_contrato' => ['nullable', Rule::in(ColaboradorCatalogosService::catalogItemNames('tipo_contrato'))],
            'contrato_fecha_desde' => ['nullable', 'date'],
            'contrato_fecha_hasta' => ['nullable', 'date', 'after_or_equal:contrato_fecha_desde', $this->futureUnlessUnchanged($colaborador, 'contrato_fecha_hasta')],

            'codigo_qr_skap' => ['nullable', 'string', 'max:100'],

            'vacaciones_aplica' => ['nullable', Rule::in(['no_aplica', 'aplica'])],
            'vacaciones_fecha_desde' => ['nullable', 'date', $this->futureUnlessUnchanged($colaborador, 'vacaciones_fecha_desde')],
            'vacaciones_fecha_hasta' => ['nullable', 'date', 'after_or_equal:vacaciones_fecha_desde', $this->futureUnlessUnchanged($colaborador, 'vacaciones_fecha_hasta')],
            'vacaciones_pagadas_fecha_desde' => ['nullable', 'date', $this->futureUnlessUnchanged($colaborador, 'vacaciones_pagadas_fecha_desde')],
            'vacaciones_pagadas_fecha_hasta' => ['nullable', 'date', 'after_or_equal:vacaciones_pagadas_fecha_desde', $this->futureUnlessUnchanged($colaborador, 'vacaciones_pagadas_fecha_hasta')],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator) {
            $colaborador = $this->route('colaborador');
            $cargoFechaInicio = $this->input('cargo_fecha_inicio');

            $centroId = $this->integer('centro_id');
            $areaId = $this->integer('area_id');
            $cargoId = $this->integer('cargo_id');

            if ($centroId) {
                $centro = OrganizationalCenter::whereKey($centroId)->where('activo', true)->first();
                if (! $centro) {
                    $validator->errors()->add('centro_id', 'El centro seleccionado no está activo.');
                }
            }
            if ($areaId) {
                $area = OrganizationalArea::whereKey($areaId)->where('activo', true)->first();
                if (! $area || ($centroId && $area->centro_id !== $centroId)) {
                    $validator->errors()->add('area_id', 'El área no pertenece al centro seleccionado.');
                }
            }
            if ($cargoId) {
                $cargo = OrganizationalPosition::whereKey($cargoId)->where('activo', true)->first();
                if (! $cargo || ($areaId && $cargo->area_id !== $areaId)) {
                    $validator->errors()->add('cargo_id', 'El cargo no pertenece al área seleccionada.');
                }
            }

            if (! $colaborador || ! $this->input('cargo') || ! $cargoFechaInicio) {
                return;
            }

            $cargoActivo = $colaborador->cargoActual;

            if ($cargoActivo && $cargoActivo->cargo !== $this->input('cargo')
                && $cargoFechaInicio < $cargoActivo->fecha_inicio->toDateString()) {
                $validator->errors()->add(
                    'cargo_fecha_inicio',
                    'La fecha de inicio del nuevo cargo no puede ser anterior a la fecha de inicio del cargo actual.'
                );
            }
        });
    }
}
