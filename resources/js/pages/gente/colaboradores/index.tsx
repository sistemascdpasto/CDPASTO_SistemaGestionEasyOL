import { IconActionButton } from '@/components/icon-action-button';
import { SafeImage } from '@/components/safe-image';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import AppLayout from '@/layouts/app-layout';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { calcularTiempoTrabajado } from '@/pages/seguridad/colaboradores/colaborador-form-fields';
import { ColaboradorPageHeader } from '@/components/gente/colaborador-page-header';
import { ColaboradorFilters } from '@/components/gente/colaborador-filters';
import { ReusableDataTable } from '@/components/gente/reusable-data-table';
import { Users } from 'lucide-react';
import { type WizardCatalogos } from '@/pages/gente/colaboradores/wizard/catalogos';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowRight, Eye, Pencil, Trash2 } from 'lucide-react';
import { FormEventHandler, useEffect, useRef, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Gente', href: '/modules/gente' },
    { title: 'Colaboradores', href: '/modules/gente/colaboradores' },
];

const TODOS = 'todos';

function nombreArl(colaborador: ColaboradorRow): string {
    if (!colaborador.arl) return '—';
    return colaborador.arl === 'Otro' ? (colaborador.arl_otro ?? 'Otro') : colaborador.arl;
}

function labelTipoPadrino(catalogos: WizardCatalogos, tipo: string | null): string {
    if (!tipo) return '—';
    return catalogos.tiposPadrino.find((t) => t.value === tipo)?.label ?? tipo;
}

interface ColaboradorRow {
    id: number;
    cedula: string;
    nombres: string;
    apellidos: string;
    area: string | null;
    cargo: string | null;
    centro: string | null;
    celular_1: string | null;
    codigo_qr_skap: string | null;
    correo: string | null;
    direccion: string | null;
    centro_trabajo: string | null;
    eps: string | null;
    eps_otro: string | null;
    arl: string | null;
    arl_otro: string | null;
    fecha_ingreso_empresa: string | null;
    tipo_padrino: string | null;
    imagen: string | null;
    is_active: boolean;
    estado_registro: 'borrador' | 'completo';
    wizard_step: number | null;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface ColaboradoresPaginator {
    data: ColaboradorRow[];
    links: PaginationLink[];
    from: number | null;
    to: number | null;
    total: number;
    per_page: number;
    current_page: number;
    last_page: number;
}

type ViewMode = 'lista' | 'fotografias';

interface Resumen {
    total: number;
    activos: number;
    inactivos: number;
    borradores: number;
    area_operativa: number;
    area_administrativa: number;
    contratos_proximos: number;
    contratos_vencidos: number;
}

type Filters = {
    search: string;
    registro: string;
    estado: string;
    area: string;
    cargo: string;
    centro: string;
    eps: string;
    fecha_ingreso_desde: string;
    fecha_ingreso_hasta: string;
    vencimiento_contrato: string;
    per_page: string;
};

export default function ColaboradoresIndex({
    colaboradores,
    resumen,
    filters,
    borradoresCount,
    catalogos,
}: {
    colaboradores: ColaboradoresPaginator;
    resumen: Resumen;
    filters: Filters;
    borradoresCount: number;
    catalogos: WizardCatalogos;
}) {
    const { auth } = usePage<SharedData>().props;
    // Crear/importar/editar/eliminar colaboradores es exclusivo de Gente
    // (Administrador siempre pasa).
    const canManageColaboradores = auth.isAdmin || auth.roles.includes('Gente');

    const [search, setSearch] = useState(filters.search);
    const [viewMode, setViewMode] = useState<ViewMode>('lista');
    const debouncedSearch = useDebouncedValue(search);
    const isFirstRender = useRef(true);

    const applyFilters = (overrides: Partial<Filters>) => {
        router.get(route('gente.colaboradores.index'), { ...filters, search, ...overrides }, { preserveState: true, replace: true });
    };
    const changePage = (page: number) => {
        router.get(route('gente.colaboradores.index'), { ...filters, search, page, per_page: filters.per_page || String(colaboradores.per_page) }, { preserveState: true, replace: true });
    };
    const changePageSize = (perPage: number) => {
        router.get(route('gente.colaboradores.index'), { ...filters, search, page: 1, per_page: String(perPage) }, { preserveState: true, replace: true });
    };

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        applyFilters({ search: debouncedSearch });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [debouncedSearch]);

    const submitFilters: FormEventHandler = (e) => {
        e.preventDefault();
        applyFilters({ search });
    };

    const toggleBorradores = () => {
        applyFilters({ registro: filters.registro === 'borrador' ? '' : 'borrador' });
    };

    const destroyColaborador = (colaborador: ColaboradorRow) => {
        router.delete(route('gente.colaboradores.destroy', colaborador.id), { preserveScroll: true });
    };

    const getInitials = (colaborador: ColaboradorRow) => {
        const first = colaborador.nombres?.trim().charAt(0) ?? '';
        const last = colaborador.apellidos?.trim().charAt(0) ?? '';
        return `${first}${last}`.toUpperCase();
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Colaboradores" />
            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
                <ColaboradorPageHeader
                    title="Colaboradores"
                    description="Administra el listado de colaboradores para las pruebas de alcoholemia."
                    operativos={resumen.area_operativa}
                    administrativos={resumen.area_administrativa}
                    canManage={canManageColaboradores}
                    extraActions={
                        <div className="col-span-2 flex rounded-md border border-slate-200 p-1 dark:border-slate-800">
                            <Button
                                type="button"
                                className={viewMode === 'lista' ? 'border-0 bg-[linear-gradient(90deg,#1a3a5c_0%,#1e5f74_55%,#2a9d8f_100%)] text-white' : ''}
                                variant={viewMode === 'lista' ? 'default' : 'ghost'}
                                size="sm"
                                onClick={() => setViewMode('lista')}
                            >
                                Lista
                            </Button>
                            <Button
                                type="button"
                                className={viewMode === 'fotografias' ? 'border-0 bg-[linear-gradient(90deg,#1a3a5c_0%,#1e5f74_55%,#2a9d8f_100%)] text-white' : ''}
                                variant={viewMode === 'fotografias' ? 'default' : 'ghost'}
                                size="sm"
                                onClick={() => setViewMode('fotografias')}
                            >
                                Fotografías
                            </Button>
                        </div>
                    }
                />

                <ReusableDataTable
                    title="Colaboradores"
                    icon={Users}
                    total={colaboradores.total}
                    from={colaboradores.from}
                    to={colaboradores.to}
                    pageSize={colaboradores.per_page}
                    currentPage={colaboradores.current_page}
                    lastPage={colaboradores.last_page}
                    onPageChange={changePage}
                    onPageSizeChange={changePageSize}
                    toolbar={
                        <div className="flex flex-wrap items-end gap-2">
                            <ColaboradorFilters
                                search={search}
                                onSearchChange={setSearch}
                                onSubmit={submitFilters}
                                estado={filters.estado}
                                area={filters.area}
                                cargo={filters.cargo}
                                centro={filters.centro}
                                eps={filters.eps}
                                fechaIngresoDesde={filters.fecha_ingreso_desde}
                                fechaIngresoHasta={filters.fecha_ingreso_hasta}
                                vencimientoContrato={filters.vencimiento_contrato}
                                estadoOptions={catalogos.estadoFiltroOpciones}
                                areas={catalogos.areas}
                                cargos={catalogos.cargos}
                                centros={catalogos.centros}
                                epsOptions={catalogos.epsOpciones}
                                vencimientoOptions={catalogos.vencimientoContratoOpciones}
                                onChange={applyFilters}
                            />
                            {borradoresCount > 0 && (
                                <Button type="button" variant={filters.registro === 'borrador' ? 'default' : 'outline'} size="sm" onClick={toggleBorradores}>
                                    Borradores ({borradoresCount})
                                </Button>
                            )}
                        </div>
                    }
                >
                {viewMode === 'lista' ? (
                    <div className="rounded-lg border border-sidebar-border/70 dark:border-sidebar-border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>#</TableHead>
                                    <TableHead>Identificación</TableHead>
                                    <TableHead>Nombres y apellidos</TableHead>
                                    <TableHead>Área</TableHead>
                                    <TableHead>Cargo</TableHead>
                                    <TableHead>Estado</TableHead>
                                    <TableHead className="text-right">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {colaboradores.data.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-muted-foreground py-6 text-center">
                                            No se encontraron colaboradores.
                                        </TableCell>
                                    </TableRow>
                                )}
                                {colaboradores.data.map((colaborador, index) => (
                                    <TableRow key={colaborador.id}>
                                        <TableCell className="text-muted-foreground">{(colaboradores.from ?? 1) + index}</TableCell>
                                        <TableCell>{colaborador.cedula}</TableCell>
                                        <TableCell className="font-medium">
                                            {colaborador.nombres} {colaborador.apellidos}
                                        </TableCell>
                                        <TableCell>{colaborador.area ?? '—'}</TableCell>
                                        <TableCell>{colaborador.cargo ?? '—'}</TableCell>
                                        <TableCell>
                                            {colaborador.estado_registro === 'borrador' ? (
                                                <Badge variant="secondary">Borrador · Paso {colaborador.wizard_step ?? 1}</Badge>
                                            ) : (
                                                <span className={colaborador.is_active ? 'font-normal text-slate-700 dark:text-slate-300' : 'font-normal text-red-600'}>
                                                    {colaborador.is_active ? 'Activo' : 'Inactivo'}
                                                </span>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            {colaborador.estado_registro === 'borrador' ? (
                                                canManageColaboradores && (
                                                    <div className="flex justify-end gap-1">
                                                        <IconActionButton
                                                            icon={ArrowRight}
                                                            label="Continuar registro"
                                                            href={route('gente.colaboradores.wizard', colaborador.id)}
                                                        />
                                                        <Dialog>
                                                            <TooltipProvider delayDuration={200}>
                                                                <Tooltip>
                                                                    <TooltipTrigger asChild>
                                                                        <DialogTrigger asChild>
                                                                            <Button
                                                                                variant="ghost"
                                                                                size="icon"
                                                                                className="text-destructive hover:text-destructive"
                                                                                aria-label="Eliminar borrador"
                                                                            >
                                                                                <Trash2 className="size-4" />
                                                                            </Button>
                                                                        </DialogTrigger>
                                                                    </TooltipTrigger>
                                                                    <TooltipContent>Eliminar borrador</TooltipContent>
                                                                </Tooltip>
                                                            </TooltipProvider>
                                                            <DialogContent>
                                                                <DialogTitle>
                                                                    ¿Eliminar el borrador de {colaborador.nombres} {colaborador.apellidos}?
                                                                </DialogTitle>
                                                                <DialogDescription>
                                                                    Se perderá el progreso del registro (paso {colaborador.wizard_step ?? 1} de
                                                                    4). Esta acción no se puede deshacer.
                                                                </DialogDescription>
                                                                <DialogFooter>
                                                                    <DialogClose asChild>
                                                                        <Button variant="secondary">Cancelar</Button>
                                                                    </DialogClose>
                                                                    <Button variant="destructive" onClick={() => destroyColaborador(colaborador)}>
                                                                        Eliminar
                                                                    </Button>
                                                                </DialogFooter>
                                                            </DialogContent>
                                                        </Dialog>
                                                    </div>
                                                )
                                            ) : (
                                                <div className="flex justify-end gap-1">
                                                    <IconActionButton
                                                        icon={Eye}
                                                        label="Ver"
                                                        href={route('gente.colaboradores.show', colaborador.id)}
                                                    />
                                                    {canManageColaboradores && (
                                                        <IconActionButton
                                                            icon={Pencil}
                                                            label="Editar"
                                                            href={route('gente.colaboradores.edit', colaborador.id)}
                                                        />
                                                    )}
                                                    {canManageColaboradores && (
                                                        <Dialog>
                                                            <TooltipProvider delayDuration={200}>
                                                                <Tooltip>
                                                                    <TooltipTrigger asChild>
                                                                        <DialogTrigger asChild>
                                                                            <Button
                                                                                variant="ghost"
                                                                                size="icon"
                                                                                className="text-destructive hover:text-destructive"
                                                                                aria-label="Eliminar"
                                                                            >
                                                                                <Trash2 className="size-4" />
                                                                            </Button>
                                                                        </DialogTrigger>
                                                                    </TooltipTrigger>
                                                                    <TooltipContent>Eliminar</TooltipContent>
                                                                </Tooltip>
                                                            </TooltipProvider>
                                                            <DialogContent>
                                                                <DialogTitle>
                                                                    ¿Eliminar a {colaborador.nombres} {colaborador.apellidos}?
                                                                </DialogTitle>
                                                                <DialogDescription>
                                                                    Esta acción elimina al colaborador de forma lógica; su historial de pruebas
                                                                    se conserva.
                                                                </DialogDescription>
                                                                <DialogFooter>
                                                                    <DialogClose asChild>
                                                                        <Button variant="secondary">Cancelar</Button>
                                                                    </DialogClose>
                                                                    <Button variant="destructive" onClick={() => destroyColaborador(colaborador)}>
                                                                        Eliminar
                                                                    </Button>
                                                                </DialogFooter>
                                                            </DialogContent>
                                                        </Dialog>
                                                    )}
                                                </div>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                ) : (
                    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {colaboradores.data.length === 0 && (
                            <div className="col-span-full rounded-lg border border-dashed border-sidebar-border/70 p-8 text-center text-muted-foreground">
                                No se encontraron colaboradores.
                            </div>
                        )}
                        {colaboradores.data.map((colaborador) => (
                            <div key={colaborador.id} className="overflow-hidden rounded-2xl border border-sidebar-border/70 bg-background shadow-sm">
                                <div className="flex h-48 items-center justify-center bg-muted/40 p-4">
                                    {colaborador.imagen ? (
                                        <SafeImage
                                            src={`/storage/${colaborador.imagen}`}
                                            alt={`${colaborador.nombres} ${colaborador.apellidos}`}
                                            className="h-full w-full rounded-xl object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center rounded-xl bg-muted text-3xl font-semibold text-muted-foreground">
                                            {getInitials(colaborador)}
                                        </div>
                                    )}
                                </div>
                                <div className="p-4">
                                    <div className="flex flex-wrap items-center gap-2">
                                        {colaborador.estado_registro === 'borrador' ? (
                                            <Badge variant="secondary">Borrador · Paso {colaborador.wizard_step ?? 1}</Badge>
                                        ) : (
                                            <span className={colaborador.is_active ? 'font-normal text-slate-700 dark:text-slate-300' : 'font-normal text-red-600'}>
                                                {colaborador.is_active ? 'Activo' : 'Inactivo'}
                                            </span>
                                        )}
                                        {colaborador.cargo ? <Badge variant="secondary">{colaborador.cargo}</Badge> : null}
                                    </div>
                                    <div className="mt-3">
                                        <Link href={route('gente.colaboradores.show', colaborador.id)} className="text-base font-semibold hover:underline">
                                            {colaborador.nombres} {colaborador.apellidos}
                                        </Link>
                                        <p className="mt-1 text-sm text-muted-foreground">{colaborador.cedula}</p>
                                    </div>
                                    <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-1.5 text-sm text-muted-foreground">
                                        <div>
                                            <dt className="text-[11px] uppercase tracking-wide">Tiempo trabajado</dt>
                                            <dd className="text-foreground">{calcularTiempoTrabajado(colaborador.fecha_ingreso_empresa)}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-[11px] uppercase tracking-wide">Centro</dt>
                                            <dd className="text-foreground">{colaborador.centro ?? '—'}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-[11px] uppercase tracking-wide">Tipo padrino</dt>
                                            <dd className="text-foreground">{labelTipoPadrino(catalogos, colaborador.tipo_padrino)}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-[11px] uppercase tracking-wide">ARL</dt>
                                            <dd className="text-foreground">{nombreArl(colaborador)}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-[11px] uppercase tracking-wide">% Autónomo</dt>
                                            <dd className="text-foreground">—</dd>
                                        </div>
                                    </dl>
                                    {colaborador.estado_registro === 'borrador' ? (
                                        canManageColaboradores && (
                                            <div className="mt-4 flex flex-wrap gap-1">
                                                <IconActionButton
                                                    icon={ArrowRight}
                                                    label="Continuar registro"
                                                    variant="outline"
                                                    href={route('gente.colaboradores.wizard', colaborador.id)}
                                                />
                                                <Dialog>
                                                    <DialogTrigger asChild>
                                                        <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
                                                            <Trash2 className="size-4" />
                                                            Eliminar
                                                        </Button>
                                                    </DialogTrigger>
                                                    <DialogContent>
                                                        <DialogTitle>
                                                            ¿Eliminar el borrador de {colaborador.nombres} {colaborador.apellidos}?
                                                        </DialogTitle>
                                                        <DialogDescription>
                                                            Se perderá el progreso del registro (paso {colaborador.wizard_step ?? 1} de 4). Esta
                                                            acción no se puede deshacer.
                                                        </DialogDescription>
                                                        <DialogFooter>
                                                            <DialogClose asChild>
                                                                <Button variant="secondary">Cancelar</Button>
                                                            </DialogClose>
                                                            <Button variant="destructive" onClick={() => destroyColaborador(colaborador)}>
                                                                Eliminar
                                                            </Button>
                                                        </DialogFooter>
                                                    </DialogContent>
                                                </Dialog>
                                            </div>
                                        )
                                    ) : (
                                        <div className="mt-4 flex flex-wrap gap-1">
                                            <IconActionButton
                                                icon={Eye}
                                                label="Ver"
                                                variant="outline"
                                                href={route('gente.colaboradores.show', colaborador.id)}
                                            />
                                            {canManageColaboradores && (
                                                <IconActionButton
                                                    icon={Pencil}
                                                    label="Editar"
                                                    variant="outline"
                                                    href={route('gente.colaboradores.edit', colaborador.id)}
                                                />
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                </ReusableDataTable>
            </div>
        </AppLayout>
    );
}
