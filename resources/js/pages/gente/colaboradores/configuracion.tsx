import AppLayout from '@/layouts/app-layout';
import HeadingSmall from '@/components/heading-small';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { type BreadcrumbItem } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { Briefcase, Building2, Layers3, Plus } from 'lucide-react';
import { useState } from 'react';

type Center = {
    id: number;
    nombre: string;
    activo: boolean;
    areas: Area[];
};
type Area = {
    id: number;
    centro_id: number;
    nombre: string;
    activo: boolean;
    cargos: Position[];
};
type Position = { id: number; area_id: number; nombre: string; activo: boolean };

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Gente', href: '/modules/gente' },
    { title: 'Colaboradores', href: '/modules/gente/colaboradores' },
    { title: 'Configuración organizacional', href: '/modules/gente/colaboradores/configuracion' },
];

export default function ConfiguracionOrganizacional({ centros }: { centros: Center[] }) {
    const centerForm = useForm({ nombre: '', activo: true });
    const areaForm = useForm({ centro_id: '', nombre: '', activo: true });
    const positionForm = useForm({ area_id: '', nombre: '', activo: true });

    const [selectedCenter, setSelectedCenter] = useState('');
    const [editingAreas, setEditingAreas] = useState<Record<number, { nombre: string; activo: boolean; centro_id: string }>>({});
    const [editingPositions, setEditingPositions] = useState<Record<number, { nombre: string; activo: boolean; area_id: string }>>({});

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Configuración de estructura organizacional" />
            <div className="flex flex-1 flex-col gap-6 p-4">
                <HeadingSmall
                    title="Configuración de estructura organizacional"
                    description="Administra dinámicamente la jerarquía Centro → Área → Cargo."
                />

                <div className="grid gap-4 lg:grid-cols-3">
                    <Card>
                        <CardHeader><CardTitle className="flex items-center gap-2"><Building2 className="size-4" />Centro</CardTitle></CardHeader>
                        <CardContent>
                            <form className="grid gap-3" onSubmit={(event) => { event.preventDefault(); centerForm.post(route('gente.colaboradores.configuracion.centros.store')); }}>
                                <Label htmlFor="center-name">Nombre del centro</Label>
                                <Input id="center-name" value={centerForm.data.nombre} onChange={(event) => centerForm.setData('nombre', event.target.value)} />
                                <Button type="submit" disabled={centerForm.processing}><Plus className="size-4" />Crear centro</Button>
                            </form>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader><CardTitle className="flex items-center gap-2"><Layers3 className="size-4" />Área</CardTitle></CardHeader>
                        <CardContent>
                            <form className="grid gap-3" onSubmit={(event) => { event.preventDefault(); areaForm.post(route('gente.colaboradores.configuracion.areas.store')); }}>
                                <Label>Centro</Label>
                                <Select value={areaForm.data.centro_id} onValueChange={(value) => areaForm.setData('centro_id', value)}>
                                    <SelectTrigger><SelectValue placeholder="Selecciona el centro" /></SelectTrigger>
                                    <SelectContent>{centros.map((centro) => <SelectItem key={centro.id} value={String(centro.id)}>{centro.nombre}</SelectItem>)}</SelectContent>
                                </Select>
                                <Label htmlFor="area-name">Nombre del área</Label>
                                <Input id="area-name" value={areaForm.data.nombre} onChange={(event) => areaForm.setData('nombre', event.target.value)} />
                                <Button type="submit" disabled={areaForm.processing}><Plus className="size-4" />Crear área</Button>
                            </form>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader><CardTitle className="flex items-center gap-2"><Briefcase className="size-4" />Cargo</CardTitle></CardHeader>
                        <CardContent>
                            <form className="grid gap-3" onSubmit={(event) => { event.preventDefault(); positionForm.post(route('gente.colaboradores.configuracion.cargos.store')); }}>
                                <Label>Centro</Label>
                                <Select value={selectedCenter} onValueChange={(value) => { setSelectedCenter(value); positionForm.setData('area_id', ''); }}>
                                    <SelectTrigger><SelectValue placeholder="Selecciona el centro" /></SelectTrigger>
                                    <SelectContent>{centros.map((centro) => <SelectItem key={centro.id} value={String(centro.id)}>{centro.nombre}</SelectItem>)}</SelectContent>
                                </Select>
                                <Label>Área</Label>
                                <Select value={positionForm.data.area_id} onValueChange={(value) => positionForm.setData('area_id', value)} disabled={!selectedCenter}>
                                    <SelectTrigger><SelectValue placeholder="Selecciona el área" /></SelectTrigger>
                                    <SelectContent>{centros.find((centro) => String(centro.id) === selectedCenter)?.areas.filter((area) => area.activo).map((area) => <SelectItem key={area.id} value={String(area.id)}>{area.nombre}</SelectItem>)}</SelectContent>
                                </Select>
                                <Label htmlFor="position-name">Nombre del cargo</Label>
                                <Input id="position-name" value={positionForm.data.nombre} onChange={(event) => positionForm.setData('nombre', event.target.value)} />
                                <Button type="submit" disabled={positionForm.processing}><Plus className="size-4" />Crear cargo</Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid gap-4">
                    {centros.map((centro) => (
                        <Card key={centro.id}>
                            <CardHeader>
                                <div className="flex flex-wrap items-center gap-2">
                                    <Input
                                        className="max-w-sm"
                                        defaultValue={centro.nombre}
                                        onBlur={(event) => router.patch(route('gente.colaboradores.configuracion.centros.update', centro.id), { nombre: event.target.value, activo: centro.activo })}
                                    />
                                    <Button type="button" variant={centro.activo ? 'outline' : 'secondary'} onClick={() => router.patch(route('gente.colaboradores.configuracion.centros.update', centro.id), { nombre: centro.nombre, activo: !centro.activo })}>
                                        {centro.activo ? 'Desactivar' : 'Activar'}
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent className="grid gap-3">
                                {centro.areas.map((area) => {
                                    const areaEdit = editingAreas[area.id] ?? { nombre: area.nombre, activo: area.activo, centro_id: String(centro.id) };
                                    return (
                                        <div key={area.id} className="rounded-lg border p-3">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Input
                                                    className="max-w-xs"
                                                    value={areaEdit.nombre}
                                                    onChange={(event) => setEditingAreas((current) => ({ ...current, [area.id]: { ...areaEdit, nombre: event.target.value } }))}
                                                />
                                                <Button type="button" variant="outline" onClick={() => router.patch(route('gente.colaboradores.configuracion.areas.update', area.id), { centro_id: Number(areaEdit.centro_id), nombre: areaEdit.nombre, activo: areaEdit.activo })}>Guardar área</Button>
                                                <Button type="button" variant={area.activo ? 'outline' : 'secondary'} onClick={() => router.patch(route('gente.colaboradores.configuracion.areas.update', area.id), { centro_id: centro.id, nombre: area.nombre, activo: !area.activo })}>
                                                    {area.activo ? 'Desactivar área' : 'Activar área'}
                                                </Button>
                                            </div>
                                            <div className="mt-3 grid gap-2 pl-3">
                                                {area.cargos.map((cargo) => {
                                                    const cargoEdit = editingPositions[cargo.id] ?? { nombre: cargo.nombre, activo: cargo.activo, area_id: String(area.id) };
                                                    return (
                                                        <div key={cargo.id} className="flex flex-wrap items-center gap-2">
                                                            <Input
                                                                className="max-w-xs"
                                                                value={cargoEdit.nombre}
                                                                onChange={(event) => setEditingPositions((current) => ({ ...current, [cargo.id]: { ...cargoEdit, nombre: event.target.value } }))}
                                                            />
                                                            <Button type="button" variant="outline" onClick={() => router.patch(route('gente.colaboradores.configuracion.cargos.update', cargo.id), { area_id: Number(cargoEdit.area_id), nombre: cargoEdit.nombre, activo: cargoEdit.activo })}>Guardar cargo</Button>
                                                            <Button type="button" variant={cargo.activo ? 'outline' : 'secondary'} onClick={() => router.patch(route('gente.colaboradores.configuracion.cargos.update', cargo.id), { area_id: area.id, nombre: cargo.nombre, activo: !cargo.activo })}>
                                                                {cargo.activo ? 'Desactivar cargo' : 'Activar cargo'}
                                                            </Button>
                                                        </div>
                                                    );
                                                })}
                                                {area.cargos.length === 0 && <p className="text-xs text-muted-foreground">Esta área no tiene cargos configurados.</p>}
                                            </div>
                                        </div>
                                    );
                                })}
                                {centro.areas.length === 0 && <p className="text-xs text-muted-foreground">Este centro no tiene áreas configuradas.</p>}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}
