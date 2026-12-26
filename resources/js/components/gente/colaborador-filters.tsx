import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FormEventHandler } from 'react';

export type FilterOption = { value: string; label: string };

type ColaboradorFiltersProps = {
    search: string;
    onSearchChange: (value: string) => void;
    onSubmit: FormEventHandler;
    estado: string;
    area: string;
    cargo: string;
    licenciaVencida: string;
    fechaIngresoDesde: string;
    fechaIngresoHasta: string;
    vencimientoContrato: string;
    estadoOptions: FilterOption[];
    areas: string[];
    cargos: string[];
    vencimientoOptions: FilterOption[];
    onChange: (overrides: Record<string, string>) => void;
};

const TODOS = 'todos';

export function ColaboradorFilters({
    search,
    onSearchChange,
    onSubmit,
    estado,
    area,
    cargo,
    licenciaVencida,
    fechaIngresoDesde,
    fechaIngresoHasta,
    vencimientoContrato,
    estadoOptions,
    areas,
    cargos,
    vencimientoOptions,
    onChange,
}: ColaboradorFiltersProps) {
    return (
        <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <form onSubmit={onSubmit} className="grid gap-1">
                <Label className="text-xs text-muted-foreground">Buscar</Label>
                <Input
                    className="w-full"
                    value={search}
                    onChange={(event) => onSearchChange(event.target.value)}
                    placeholder="Identificación, nombres o apellidos..."
                />
            </form>

            <div className="grid gap-1">
                <Label className="text-xs text-muted-foreground">Estado</Label>
                <Select value={estado || TODOS} onValueChange={(value) => onChange({ estado: value === TODOS ? '' : value })}>
                    <SelectTrigger className="w-full"><SelectValue placeholder="Estado" /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value={TODOS}>Estado: todos</SelectItem>
                        {estadoOptions.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>

            <div className="grid gap-1">
                <Label className="text-xs text-muted-foreground">Área</Label>
                <Select value={area || TODOS} onValueChange={(value) => onChange({ area: value === TODOS ? '' : value })}>
                    <SelectTrigger className="w-full"><SelectValue placeholder="Área" /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value={TODOS}>Área: todas</SelectItem>
                        {areas.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>

            <div className="grid gap-1">
                <Label className="text-xs text-muted-foreground">Cargo</Label>
                <Select value={cargo || TODOS} onValueChange={(value) => onChange({ cargo: value === TODOS ? '' : value })}>
                    <SelectTrigger className="w-full"><SelectValue placeholder="Cargo" /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value={TODOS}>Cargo: todos</SelectItem>
                        {cargos.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>

            <div className="grid gap-1">
                <Label className="text-xs text-muted-foreground">Licencia vencida</Label>
                <Select value={licenciaVencida || TODOS} onValueChange={(value) => onChange({ licencia_vencida: value === TODOS ? '' : value })}>
                    <SelectTrigger className="w-full"><SelectValue placeholder="Licencia vencida" /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value={TODOS}>Licencia: todas</SelectItem>
                        <SelectItem value="vencida">Licencia vencida</SelectItem>
                        <SelectItem value="vigente">Licencia vigente</SelectItem>
                        <SelectItem value="sin_fecha">Sin fecha registrada</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="grid gap-1">
                <Label className="text-xs text-muted-foreground">Ingreso desde</Label>
                <Input type="date" className="w-full" value={fechaIngresoDesde} onChange={(event) => onChange({ fecha_ingreso_desde: event.target.value })} />
            </div>
            <div className="grid gap-1">
                <Label className="text-xs text-muted-foreground">Ingreso hasta</Label>
                <Input type="date" className="w-full" value={fechaIngresoHasta} onChange={(event) => onChange({ fecha_ingreso_hasta: event.target.value })} />
            </div>

            <div className="grid gap-1">
                <Label className="text-xs text-muted-foreground">Vencimiento de contrato</Label>
                <Select value={vencimientoContrato || TODOS} onValueChange={(value) => onChange({ vencimiento_contrato: value === TODOS ? '' : value })}>
                    <SelectTrigger className="w-full"><SelectValue placeholder="Vencimiento de contrato" /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value={TODOS}>Vencimiento: todos</SelectItem>
                        {vencimientoOptions.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>
        </div>
    );
}
