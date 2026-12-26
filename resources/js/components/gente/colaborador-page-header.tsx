import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ImportarColaboradoresDialog } from '@/pages/gente/colaboradores/importar-dialog';
import { Link } from '@inertiajs/react';
import { Download, Grid2X2, List, Plus, Settings, Upload, Users } from 'lucide-react';

type ColaboradorPageHeaderProps = {
    title: string;
    description?: string;
    operativos?: number;
    administrativos?: number;
    canManage?: boolean;
    total?: number;
    activos?: number;
    inactivos?: number;
    viewMode?: 'lista' | 'fotografias';
    onViewModeChange?: (mode: 'lista' | 'fotografias') => void;
    borradoresCount?: number;
    borradoresActive?: boolean;
    onToggleBorradores?: () => void;
};

const outlineActionButton =
    'border border-[#1e5f74]/25 bg-transparent text-[#1e5f74] shadow-none hover:border-[#1e5f74]/45 hover:bg-[#1e5f74]/5 dark:text-sky-300';
const primaryActionButton =
    'border-0 bg-[linear-gradient(90deg,#1a3a5c_0%,#1e5f74_55%,#2a9d8f_100%)] text-white shadow-none hover:brightness-110';

export function ColaboradorPageHeader({
    title,
    description,
    operativos,
    administrativos,
    canManage = true,
    total,
    activos,
    inactivos,
    viewMode,
    onViewModeChange,
    borradoresCount = 0,
    borradoresActive = false,
    onToggleBorradores,
}: ColaboradorPageHeaderProps) {
    return (
        <Card className="overflow-hidden border-slate-200/80 bg-white p-0 shadow-none dark:border-slate-800 dark:bg-slate-950">
            <div className="flex flex-col gap-4 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-[linear-gradient(135deg,#1a3a5c_0%,#1e5f74_55%,#2a9d8f_100%)] text-white">
                        <Users className="size-6" />
                    </div>
                    <div className="min-w-0">
                        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{title}</h2>
                        {description && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>}
                    </div>
                </div>

                {canManage && (
                    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                        <ImportarColaboradoresDialog
                            trigger={
                                <Button type="button" variant="outline" className={outlineActionButton}>
                                    <Upload className="size-4" />
                                    Importar Excel
                                </Button>
                            }
                        />
                        <Button asChild variant="outline" className={outlineActionButton}>
                            <a href={route('gente.colaboradores.exportar')}>
                                <Download className="size-4" />
                                Exportar Excel
                            </a>
                        </Button>
                        <Button asChild variant="outline" className={outlineActionButton}>
                            <Link href={route('gente.colaboradores.configuracion')}>
                                <Settings className="size-4" />
                                Configuración
                            </Link>
                        </Button>
                        <Button asChild className={primaryActionButton}>
                            <Link href={route('gente.colaboradores.create')}>
                                <Plus className="size-4" />
                                Nuevo colaborador
                            </Link>
                        </Button>
                    </div>
                )}
            </div>

            {(total !== undefined || activos !== undefined || inactivos !== undefined || operativos !== undefined || administrativos !== undefined) && (
                <div className="border-t border-slate-200 px-5 py-3 dark:border-slate-800">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-wrap items-center">
                            {[
                                { label: 'Total', value: total },
                                { label: 'Activos', value: activos },
                                { label: 'Inactivos', value: inactivos },
                                { label: 'Operativos', value: operativos },
                                { label: 'Administrativos', value: administrativos },
                            ].map((stat, index) => (
                                <div
                                    key={stat.label}
                                    className={`min-w-[96px] px-4 first:pl-0 ${index < 4 ? 'border-r border-slate-200 dark:border-slate-800' : ''}`}
                                >
                                    <p className="text-xl font-bold leading-none text-slate-950 dark:text-slate-100">{stat.value ?? 0}</p>
                                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{stat.label}</p>
                                </div>
                            ))}
                        </div>

                        {viewMode && onViewModeChange && (
                            <div className="flex shrink-0 items-center gap-2">
                                {borradoresCount > 0 && onToggleBorradores && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className={`${outlineActionButton} ${borradoresActive ? 'bg-transparent' : ''}`}
                                        onClick={onToggleBorradores}
                                    >
                                        Borradores ({borradoresCount})
                                    </Button>
                                )}
                                <div className="flex items-center rounded-md border border-slate-200 p-1 dark:border-slate-800">
                                <Button
                                    type="button"
                                    variant={viewMode === 'lista' ? 'default' : 'ghost'}
                                    size="sm"
                                    className={viewMode === 'lista' ? primaryActionButton : 'text-[#1e5f74] hover:bg-[#1e5f74]/5'}
                                    onClick={() => onViewModeChange('lista')}
                                >
                                    <List className="size-4" />
                                    Lista
                                </Button>
                                <Button
                                    type="button"
                                    variant={viewMode === 'fotografias' ? 'default' : 'ghost'}
                                    size="sm"
                                    className={viewMode === 'fotografias' ? primaryActionButton : 'text-[#1e5f74] hover:bg-[#1e5f74]/5'}
                                    onClick={() => onViewModeChange('fotografias')}
                                >
                                    <Grid2X2 className="size-4" />
                                    Fotos
                                </Button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </Card>
    );
}
