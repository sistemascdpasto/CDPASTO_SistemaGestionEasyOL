import AppLayout from '@/layouts/app-layout';
import { ColaboradorPageHeader } from '@/components/gente/colaborador-page-header';
import { ReusableDataTable } from '@/components/gente/reusable-data-table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { type BreadcrumbItem } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { Briefcase, Building2, Layers3, List, Pencil, Plus, Trash2, UserCog } from 'lucide-react';
import { useState } from 'react';

type Center = { id: number; nombre: string; activo: boolean; areas: Area[] };
type Area = { id: number; centro_id: number; nombre: string; activo: boolean; cargos: Position[] };
type Position = { id: number; area_id: number; nombre: string; activo: boolean };
type CatalogItem = { id: number; categoria: string; nombre: string; activo: boolean };
type ProfileFunction = { id: number; descripcion: string; orden: number; activo: boolean };
type JobProfile = { id: number; cargo_id: number; nombre: string; activo: boolean; cargo?: Position & { area?: Area & { centro?: Center } }; funciones: ProfileFunction[] };

type Props = {
    centros: Center[];
    catalogos: CatalogItem[];
    perfilesCargo: JobProfile[];
    resumen: { area_operativa: number; area_administrativa: number };
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Gente', href: '/modules/gente' },
    { title: 'Colaboradores', href: '/modules/gente/colaboradores' },
    { title: 'Configuración', href: '/modules/gente/colaboradores/configuracion' },
];

const catalogDefinitions: Array<{ category: string; title: string }> = [
    { category: 'tipo_documento', title: 'Tipo de documento' },
    { category: 'eps', title: 'EPS' },
    { category: 'afp', title: 'AFP' },
    { category: 'arl', title: 'ARL' },
    { category: 'estado_civil', title: 'Estado civil' },
    { category: 'tipo_contrato', title: 'Tipo de contrato' },
    { category: 'perfil', title: 'Perfil' },
    { category: 'centro_trabajo', title: 'Centro de trabajo' },
];

const paletteActionButton =
    'border-0 bg-[linear-gradient(90deg,#1a3a5c_0%,#1e5f74_55%,#2a9d8f_100%)] text-white shadow-sm hover:brightness-110';

function CatalogCard({ category, title, items }: { category: string; title: string; items: CatalogItem[] }) {
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<CatalogItem | null>(null);
    const form = useForm({ categoria: category, nombre: '', activo: true });

    const startCreate = () => {
        setEditing(null);
        form.setData({ categoria: category, nombre: '', activo: true });
        setOpen(true);
    };
    const startEdit = (item: CatalogItem) => {
        setEditing(item);
        form.setData({ categoria: category, nombre: item.nombre, activo: item.activo });
        setOpen(true);
    };
    const save = () => {
        if (editing) {
            router.patch(route('gente.colaboradores.configuracion.catalogos.update', editing.id), { nombre: form.data.nombre, activo: form.data.activo }, { onSuccess: () => setOpen(false) });
        } else {
            form.post(route('gente.colaboradores.configuracion.catalogos.store'), { onSuccess: () => setOpen(false) });
        }
    };

    return (
        <>
            <ReusableDataTable
                title={title}
                icon={List}
                total={items.length}
                actions={<Button type="button" size="sm" className={paletteActionButton} onClick={startCreate}><Plus className="size-4" />Agregar</Button>}
            >
                <Table>
                    <TableHeader><TableRow><TableHead>Nombre</TableHead><TableHead>Estado</TableHead><TableHead className="text-right">Acciones</TableHead></TableRow></TableHeader>
                    <TableBody>
                        {items.map((item) => (
                            <TableRow key={item.id}>
                                <TableCell className="font-medium">{item.nombre}</TableCell>
                                <TableCell>
                                    <span className={item.activo ? 'font-normal text-slate-700 dark:text-slate-300' : 'font-normal text-red-600'}>
                                        {item.activo ? 'Activo' : 'Inactivo'}
                                    </span>
                                </TableCell>
                                <TableCell className="text-right">
                                    <Button type="button" variant="ghost" size="icon" aria-label={`Editar ${item.nombre}`} onClick={() => startEdit(item)}><Pencil className="size-4" /></Button>
                                    <Button type="button" variant="ghost" size="icon" aria-label={`Eliminar ${item.nombre}`} onClick={() => {
                                        if (window.confirm(`¿Eliminar "${item.nombre}"?`)) router.delete(route('gente.colaboradores.configuracion.catalogos.destroy', item.id));
                                    }}><Trash2 className="size-4 text-red-600" /></Button>
                                </TableCell>
                            </TableRow>
                        ))}
                        {items.length === 0 && <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground">No hay registros.</TableCell></TableRow>}
                    </TableBody>
                </Table>
            </ReusableDataTable>
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogContent>
                        <DialogHeader><DialogTitle>{editing ? `Editar ${title}` : `Agregar ${title}`}</DialogTitle></DialogHeader>
                        <div className="grid gap-3">
                            <Label htmlFor={`${category}-name`}>Nombre</Label>
                            <Input id={`${category}-name`} value={form.data.nombre} onChange={(event) => form.setData('nombre', event.target.value)} />
                            <Label>Estado</Label>
                            <Select value={form.data.activo ? 'activo' : 'inactivo'} onValueChange={(value) => form.setData('activo', value === 'activo')}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent><SelectItem value="activo">Activo</SelectItem><SelectItem value="inactivo">Inactivo</SelectItem></SelectContent>
                            </Select>
                        </div>
                        <DialogFooter><Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button><Button type="button" onClick={save} disabled={form.processing}>Guardar</Button></DialogFooter>
                    </DialogContent>
                </Dialog>
        </>
    );
}

export default function ConfiguracionOrganizacional({ centros, catalogos, perfilesCargo, resumen }: Props) {
    const activeCenter = centros.find((center) => center.activo) ?? centros[0];
    const areas = activeCenter?.areas ?? [];
    const allPositions = areas.flatMap((area) => area.cargos);

    const [centerOpen, setCenterOpen] = useState(false);
    const centerForm = useForm({ nombre: activeCenter?.nombre ?? '', activo: true });
    const [areaOpen, setAreaOpen] = useState(false);
    const [editingArea, setEditingArea] = useState<Area | null>(null);
    const areaForm = useForm({ centro_id: activeCenter ? String(activeCenter.id) : '', nombre: '', activo: true });
    const [positionOpen, setPositionOpen] = useState(false);
    const [editingPosition, setEditingPosition] = useState<Position | null>(null);
    const positionForm = useForm({ area_id: '', nombre: '', activo: true });
    const [profileOpen, setProfileOpen] = useState(false);
    const [editingProfile, setEditingProfile] = useState<JobProfile | null>(null);
    const profileForm = useForm<{ cargo_id: string; nombre: string; activo: boolean; funciones: Array<{ descripcion: string }> }>({ cargo_id: '', nombre: '', activo: true, funciones: [{ descripcion: '' }] });

    const saveCenter = () => router.patch(route('gente.colaboradores.configuracion.centros.update', activeCenter.id), { nombre: centerForm.data.nombre, activo: true }, { onSuccess: () => setCenterOpen(false) });

    const openArea = (area?: Area) => {
        setEditingArea(area ?? null);
        areaForm.setData({ centro_id: activeCenter ? String(activeCenter.id) : '', nombre: area?.nombre ?? '', activo: area?.activo ?? true });
        setAreaOpen(true);
    };
    const saveArea = () => {
        if (editingArea) router.patch(route('gente.colaboradores.configuracion.areas.update', editingArea.id), { centro_id: Number(areaForm.data.centro_id), nombre: areaForm.data.nombre, activo: areaForm.data.activo }, { onSuccess: () => setAreaOpen(false) });
        else areaForm.post(route('gente.colaboradores.configuracion.areas.store'), { onSuccess: () => setAreaOpen(false) });
    };

    const openPosition = (position?: Position) => {
        setEditingPosition(position ?? null);
        positionForm.setData({ area_id: position ? String(position.area_id) : '', nombre: position?.nombre ?? '', activo: position?.activo ?? true });
        setPositionOpen(true);
    };
    const savePosition = () => {
        if (editingPosition) router.patch(route('gente.colaboradores.configuracion.cargos.update', editingPosition.id), { area_id: Number(positionForm.data.area_id), nombre: positionForm.data.nombre, activo: positionForm.data.activo }, { onSuccess: () => setPositionOpen(false) });
        else positionForm.post(route('gente.colaboradores.configuracion.cargos.store'), { onSuccess: () => setPositionOpen(false) });
    };

    const openProfile = (profile?: JobProfile) => {
        setEditingProfile(profile ?? null);
        profileForm.setData({
            cargo_id: profile ? String(profile.cargo_id) : '',
            nombre: profile?.nombre ?? '',
            activo: profile?.activo ?? true,
            funciones: profile?.funciones?.map((fn) => ({ descripcion: fn.descripcion })) ?? [{ descripcion: '' }],
        });
        setProfileOpen(true);
    };
    const saveProfile = () => {
        const payload = { cargo_id: Number(profileForm.data.cargo_id), nombre: profileForm.data.nombre, activo: profileForm.data.activo, funciones: profileForm.data.funciones.filter((fn) => fn.descripcion.trim()) };
        if (editingProfile) router.patch(route('gente.colaboradores.configuracion.perfiles.update', editingProfile.id), payload, { onSuccess: () => setProfileOpen(false) });
        else router.post(route('gente.colaboradores.configuracion.perfiles.store'), payload, { onSuccess: () => setProfileOpen(false) });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Configuración de colaboradores" />
            <div className="flex flex-1 flex-col gap-6 p-4">
                <ColaboradorPageHeader
                    title="Configuración"
                    description="Administra los catálogos y la estructura organizacional de los colaboradores."
                    operativos={resumen.area_operativa}
                    administrativos={resumen.area_administrativa}
                />

                <div className="grid grid-cols-1 gap-4">
                    <ReusableDataTable title="Centro" icon={Building2} total={activeCenter ? 1 : 0} actions={activeCenter ? <Button type="button" size="sm" className={paletteActionButton} onClick={() => { centerForm.setData({ nombre: activeCenter.nombre, activo: true }); setCenterOpen(true); }}><Pencil className="size-4" />Editar</Button> : undefined}>
                            {activeCenter ? <Table><TableHeader><TableRow><TableHead>Nombre</TableHead><TableHead>Estado</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell className="font-medium">{activeCenter.nombre}</TableCell><TableCell><span className="font-normal text-slate-700 dark:text-slate-300">Activo</span></TableCell></TableRow></TableBody></Table> : <p className="text-sm text-muted-foreground">No hay centro configurado.</p>}
                            <Dialog open={centerOpen} onOpenChange={setCenterOpen}><DialogContent><DialogHeader><DialogTitle>Editar centro único</DialogTitle></DialogHeader><div className="grid gap-2"><Label>Nombre</Label><Input value={centerForm.data.nombre} onChange={(event) => centerForm.setData('nombre', event.target.value)} /></div><DialogFooter><Button type="button" variant="outline" onClick={() => setCenterOpen(false)}>Cancelar</Button><Button type="button" onClick={saveCenter}>Guardar</Button></DialogFooter></DialogContent></Dialog>
                    </ReusableDataTable>

                    <ReusableDataTable title="Área / Dependencia" icon={Layers3} total={areas.length} actions={<Button type="button" size="sm" className={paletteActionButton} onClick={() => openArea()} disabled={!activeCenter}><Plus className="size-4" />Agregar</Button>}>
                        <Table><TableHeader><TableRow><TableHead>Área</TableHead><TableHead>Centro</TableHead><TableHead>Estado</TableHead><TableHead /></TableRow></TableHeader><TableBody>{areas.map((area) => <TableRow key={area.id}><TableCell className="font-medium">{area.nombre}</TableCell><TableCell>{activeCenter?.nombre}</TableCell><TableCell><span className={area.activo ? 'font-normal text-slate-700 dark:text-slate-300' : 'font-normal text-red-600'}>{area.activo ? 'Activo' : 'Inactivo'}</span></TableCell><TableCell className="text-right"><Button type="button" variant="ghost" size="icon" onClick={() => openArea(area)}><Pencil className="size-4" /></Button><Button type="button" variant="ghost" size="icon" onClick={() => { if (window.confirm(`¿Eliminar el área "${area.nombre}"?`)) router.delete(route('gente.colaboradores.configuracion.areas.destroy', area.id)); }}><Trash2 className="size-4 text-red-600" /></Button></TableCell></TableRow>)}</TableBody></Table>
                    </ReusableDataTable>

                    <ReusableDataTable title="Cargos" icon={Briefcase} total={allPositions.length} actions={<Button type="button" size="sm" className={paletteActionButton} onClick={() => openPosition()} disabled={areas.length === 0}><Plus className="size-4" />Agregar</Button>}>
                        <Table><TableHeader><TableRow><TableHead>Cargo</TableHead><TableHead>Área</TableHead><TableHead>Centro</TableHead><TableHead /></TableRow></TableHeader><TableBody>{allPositions.map((position) => { const area = areas.find((item) => item.id === position.area_id); return <TableRow key={position.id}><TableCell className="font-medium">{position.nombre}</TableCell><TableCell>{area?.nombre ?? '—'}</TableCell><TableCell>{activeCenter?.nombre}</TableCell><TableCell className="text-right"><Button type="button" variant="ghost" size="icon" onClick={() => openPosition(position)}><Pencil className="size-4" /></Button><Button type="button" variant="ghost" size="icon" onClick={() => { if (window.confirm(`¿Eliminar el cargo "${position.nombre}"?`)) router.delete(route('gente.colaboradores.configuracion.cargos.destroy', position.id)); }}><Trash2 className="size-4 text-red-600" /></Button></TableCell></TableRow>; })}</TableBody></Table>
                    </ReusableDataTable>
                </div>

                <div className="grid grid-cols-1 gap-4">
                    {catalogDefinitions.map((definition) => <CatalogCard key={definition.category} category={definition.category} title={definition.title} items={catalogos.filter((item) => item.categoria === definition.category)} />)}
                </div>

                <ReusableDataTable
                    title="Perfil de cargo"
                    icon={UserCog}
                    total={perfilesCargo.length}
                    actions={<Button type="button" size="sm" className={paletteActionButton} onClick={() => openProfile()} disabled={allPositions.length === 0}><Plus className="size-4" />Agregar perfil</Button>}
                >
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Perfil</TableHead>
                                <TableHead>Cargo</TableHead>
                                <TableHead>Funciones</TableHead>
                                <TableHead>Estado</TableHead>
                                <TableHead />
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {perfilesCargo.map((profile) => (
                                <TableRow key={profile.id}>
                                    <TableCell className="font-medium">{profile.nombre}</TableCell>
                                    <TableCell>{profile.cargo?.nombre ?? '—'}</TableCell>
                                    <TableCell>{profile.funciones.length}</TableCell>
                                    <TableCell>
                                        <span className={profile.activo ? 'font-normal text-slate-700 dark:text-slate-300' : 'font-normal text-red-600'}>
                                            {profile.activo ? 'Activo' : 'Inactivo'}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button type="button" variant="ghost" size="icon" onClick={() => openProfile(profile)}><Pencil className="size-4" /></Button>
                                        <Button type="button" variant="ghost" size="icon" onClick={() => { if (window.confirm(`¿Eliminar el perfil "${profile.nombre}"?`)) router.delete(route('gente.colaboradores.configuracion.perfiles.destroy', profile.id)); }}><Trash2 className="size-4 text-red-600" /></Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </ReusableDataTable>

                <Dialog open={areaOpen} onOpenChange={setAreaOpen}><DialogContent><DialogHeader><DialogTitle>{editingArea ? 'Editar área' : 'Agregar área'}</DialogTitle></DialogHeader><div className="grid gap-3"><Label>Centro</Label><Input value={activeCenter?.nombre ?? ''} disabled /><Label>Nombre del área</Label><Input value={areaForm.data.nombre} onChange={(event) => areaForm.setData('nombre', event.target.value)} /><Label>Estado</Label><Select value={areaForm.data.activo ? 'activo' : 'inactivo'} onValueChange={(value) => areaForm.setData('activo', value === 'activo')}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="activo">Activo</SelectItem><SelectItem value="inactivo">Inactivo</SelectItem></SelectContent></Select></div><DialogFooter><Button type="button" variant="outline" onClick={() => setAreaOpen(false)}>Cancelar</Button><Button type="button" onClick={saveArea}>Guardar</Button></DialogFooter></DialogContent></Dialog>

                <Dialog open={positionOpen} onOpenChange={setPositionOpen}><DialogContent><DialogHeader><DialogTitle>{editingPosition ? 'Editar cargo' : 'Agregar cargo'}</DialogTitle></DialogHeader><div className="grid gap-3"><Label>Centro</Label><Input value={activeCenter?.nombre ?? ''} disabled /><Label>Área</Label><Select value={positionForm.data.area_id} onValueChange={(value) => positionForm.setData('area_id', value)}><SelectTrigger><SelectValue placeholder="Selecciona el área" /></SelectTrigger><SelectContent>{areas.filter((area) => area.activo).map((area) => <SelectItem key={area.id} value={String(area.id)}>{area.nombre}</SelectItem>)}</SelectContent></Select><Label>Nombre del cargo</Label><Input value={positionForm.data.nombre} onChange={(event) => positionForm.setData('nombre', event.target.value)} /><Label>Estado</Label><Select value={positionForm.data.activo ? 'activo' : 'inactivo'} onValueChange={(value) => positionForm.setData('activo', value === 'activo')}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="activo">Activo</SelectItem><SelectItem value="inactivo">Inactivo</SelectItem></SelectContent></Select></div><DialogFooter><Button type="button" variant="outline" onClick={() => setPositionOpen(false)}>Cancelar</Button><Button type="button" onClick={savePosition}>Guardar</Button></DialogFooter></DialogContent></Dialog>

                <Dialog open={profileOpen} onOpenChange={setProfileOpen}><DialogContent className="max-h-[85vh] overflow-y-auto max-w-2xl"><DialogHeader><DialogTitle>{editingProfile ? 'Editar perfil de cargo' : 'Agregar perfil de cargo'}</DialogTitle></DialogHeader><div className="grid gap-3"><Label>Cargo</Label><Select value={profileForm.data.cargo_id} onValueChange={(value) => profileForm.setData('cargo_id', value)}><SelectTrigger><SelectValue placeholder="Selecciona el cargo" /></SelectTrigger><SelectContent>{allPositions.filter((position) => position.activo).map((position) => <SelectItem key={position.id} value={String(position.id)}>{position.nombre}</SelectItem>)}</SelectContent></Select><Label>Nombre del perfil</Label><Input value={profileForm.data.nombre} onChange={(event) => profileForm.setData('nombre', event.target.value)} /><Label>Estado</Label><Select value={profileForm.data.activo ? 'activo' : 'inactivo'} onValueChange={(value) => profileForm.setData('activo', value === 'activo')}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="activo">Activo</SelectItem><SelectItem value="inactivo">Inactivo</SelectItem></SelectContent></Select><div className="grid gap-2"><div className="flex items-center justify-between"><Label>Funciones</Label><Button type="button" variant="outline" size="sm" onClick={() => profileForm.setData('funciones', [...profileForm.data.funciones, { descripcion: '' }])}><Plus className="size-4" />Agregar función</Button></div>{profileForm.data.funciones.map((fn, index) => <div key={index} className="flex gap-2"><Input value={fn.descripcion} onChange={(event) => profileForm.setData('funciones', profileForm.data.funciones.map((item, itemIndex) => itemIndex === index ? { descripcion: event.target.value } : item))} /><Button type="button" variant="ghost" size="icon" onClick={() => profileForm.setData('funciones', profileForm.data.funciones.filter((_, itemIndex) => itemIndex !== index))}><Trash2 className="size-4 text-red-600" /></Button></div>)}</div></div><DialogFooter><Button type="button" variant="outline" onClick={() => setProfileOpen(false)}>Cancelar</Button><Button type="button" onClick={saveProfile}>Guardar perfil</Button></DialogFooter></DialogContent></Dialog>
            </div>
        </AppLayout>
    );
}
