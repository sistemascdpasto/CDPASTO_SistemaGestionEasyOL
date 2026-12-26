import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search } from 'lucide-react';
import { FormEventHandler } from 'react';

export type FilterOption = { value: string; label: string };

type ColaboradorFiltersProps = {
    search: string;
    onSearchChange: (value: string) => void;
    onSubmit: FormEventHandler;
    estado: string;
    area: string;
    cargo: string;
    centro: string;
    eps: string;
    fechaIngresoDesde: string;
    fechaIngresoHasta: string;
    vencimientoContrato: string;
    estadoOptions: FilterOption[];
    areas: string[];
    cargos: string[];
    centros: string[];
    epsOptions: string[];
    vencimientoOptions: FilterOption[];
    onChange: (overrides: Record<string, string>) => void;
};

const TODOS = 'todos';
const paletteActionButton =
    'border-0 bg-[linear-gradient(90deg,#1a3a5c_0%,#1e5f74_55%,#2a9d8f_100%)] text-white shadow-sm hover:brightness-110';

export function ColaboradorFilters({
    search,
    onSearchChange,
    onSubmit,
    estado,
    area,
    cargo,
    centro,
    eps,
    fechaIngresoDesde,
    fechaIngresoHasta,
    vencimientoContrato,
    estadoOptions,
    areas,
    cargos,
    centros,
    epsOptions,
    vencimientoOptions,
    onChange,
}: ColaboradorFiltersProps) {
    return (
        <div className="flex flex-wrap items-end gap-2">
            <form onSubmit={onSubmit} className="flex max-w-sm items-center gap-2">
                <Input value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="Identificación, nombres o apellidos..." />
                <Button type="submit" size="icon" className={paletteActionButton} aria-label="Buscar">
                    <Search className="size-4" />
                </Button>
            </form>

            <Select value={estado || TODOS} onValueChange={(value) => onChange({ estado: value === TODOS ? '' : value })}>
                <SelectTrigger className="w-36"><SelectValue placeholder="Estado" /></SelectTrigger>
                <SelectContent>
                    <SelectItem value={TODOS}>Estado: todos</SelectItem>
                    {estadoOptions.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
                </SelectContent>
            </Select>

            <Select value={area || TODOS} onValueChange={(value) => onChange({ area: value === TODOS ? '' : value })}>
                <SelectTrigger className="w-40"><SelectValue placeholder="Área" /></SelectTrigger>
                <SelectContent>
                    <SelectItem value={TODOS}>Área: todas</SelectItem>
                    {areas.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}
                </SelectContent>
            </Select>

            <Select value={cargo || TODOS} onValueChange={(value) => onChange({ cargo: value === TODOS ? '' : value })}>
                <SelectTrigger className="w-44"><SelectValue placeholder="Cargo" /></SelectTrigger>
                <SelectContent>
                    <SelectItem value={TODOS}>Cargo: todos</SelectItem>
                    {cargos.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}
                </SelectContent>
            </Select>

            <Select value={centro || TODOS} onValueChange={(value) => onChange({ centro: value === TODOS ? '' : value })}>
                <SelectTrigger className="w-36"><SelectValue placeholder="Centro" /></SelectTrigger>
                <SelectContent>
                    <SelectItem value={TODOS}>Centro: todos</SelectItem>
                    {centros.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}
                </SelectContent>
            </Select>

            <Select value={eps || TODOS} onValueChange={(value) => onChange({ eps: value === TODOS ? '' : value })}>
                <SelectTrigger className="w-40"><SelectValue placeholder="EPS" /></SelectTrigger>
                <SelectContent>
                    <SelectItem value={TODOS}>EPS: todas</SelectItem>
                    {epsOptions.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}
                </SelectContent>
            </Select>

            <div className="grid gap-1">
                <Label className="text-xs text-muted-foreground">Ingreso desde</Label>
                <Input type="date" className="w-40" value={fechaIngresoDesde} onChange={(event) => onChange({ fecha_ingreso_desde: event.target.value })} />
            </div>
            <div className="grid gap-1">
                <Label className="text-xs text-muted-foreground">Ingreso hasta</Label>
                <Input type="date" className="w-40" value={fechaIngresoHasta} onChange={(event) => onChange({ fecha_ingreso_hasta: event.target.value })} />
            </div>

            <Select value={vencimientoContrato || TODOS} onValueChange={(value) => onChange({ vencimiento_contrato: value === TODOS ? '' : value })}>
                <SelectTrigger className="w-52"><SelectValue placeholder="Vencimiento de contrato" /></SelectTrigger>
                <SelectContent>
                    <SelectItem value={TODOS}>Vencimiento: todos</SelectItem>
                    {vencimientoOptions.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
                </SelectContent>
            </Select>
        </div>
    );
}
