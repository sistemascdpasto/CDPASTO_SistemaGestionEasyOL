import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ImportarColaboradoresDialog } from '@/pages/gente/colaboradores/importar-dialog';
import { Link } from '@inertiajs/react';
import { Download, Plus, Settings, Upload, Users } from 'lucide-react';
import { type ReactNode } from 'react';

type ColaboradorPageHeaderProps = {
    title: string;
    description?: string;
    operativos: number;
    administrativos: number;
    canManage?: boolean;
    extraActions?: ReactNode;
};

const blueActionButton =
    'border-0 bg-[linear-gradient(90deg,#1a3a5c_0%,#1e5f74_55%,#2a9d8f_100%)] text-white shadow-sm hover:brightness-110';

export function ColaboradorPageHeader({
    title,
    description,
    operativos,
    administrativos,
    canManage = true,
    extraActions,
}: ColaboradorPageHeaderProps) {
    return (
        <Card className="overflow-hidden border-slate-200/80 bg-white p-0 shadow-sm dark:border-slate-800 dark:bg-slate-950">
            <div className="flex flex-col gap-4 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#1a3a5c_0%,#1e5f74_55%,#2a9d8f_100%)] text-white shadow-md shadow-slate-300/60 dark:shadow-none">
                        <Users className="size-6" />
                    </div>
                    <div className="min-w-0">
                        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{title}</h2>
                        {description && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>}
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                            <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 font-semibold text-sky-700 dark:border-sky-900/50 dark:bg-sky-950/30 dark:text-sky-300">
                                Operativos: {operativos}
                            </span>
                            <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 font-semibold text-blue-700 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-300">
                                Administrativos: {administrativos}
                            </span>
                        </div>
                    </div>
                </div>

                {(canManage || extraActions) && (
                    <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-end">
                        {extraActions}
                        {canManage && (
                            <>
                                <Button asChild className={blueActionButton}>
                                    <Link href={route('gente.colaboradores.create')}>
                                        <Plus className="size-4" />
                                        Nuevo colaborador
                                    </Link>
                                </Button>
                                <Button asChild variant="outline" className={blueActionButton}>
                                    <Link href={route('gente.colaboradores.configuracion')}>
                                        <Settings className="size-4" />
                                        Configuración
                                    </Link>
                                </Button>
                                <ImportarColaboradoresDialog
                                    trigger={
                                        <Button type="button" className={blueActionButton}>
                                            <Upload className="size-4" />
                                            Importar Excel
                                        </Button>
                                    }
                                />
                                <Button asChild className={blueActionButton}>
                                    <a href={route('gente.colaboradores.exportar')}>
                                        <Download className="size-4" />
                                        Exportar Excel
                                    </a>
                                </Button>
                            </>
                        )}
                    </div>
                )}
            </div>
        </Card>
    );
}
