import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { ChevronLeft, ChevronRight, type LucideIcon } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';

type ReusableDataTableProps = {
    title: string;
    icon: LucideIcon;
    total: number;
    from?: number | null;
    to?: number | null;
    pageSize?: number;
    currentPage?: number;
    lastPage?: number;
    onPageChange?: (page: number) => void;
    onPageSizeChange?: (pageSize: number) => void;
    actions?: ReactNode;
    toolbar?: ReactNode;
    children: ReactNode;
};

const paletteActionButton =
    'border-0 bg-[linear-gradient(90deg,#1a3a5c_0%,#1e5f74_55%,#2a9d8f_100%)] text-white shadow-sm hover:brightness-110';

export function ReusableDataTable({
    title,
    icon: Icon,
    total,
    from,
    to,
    pageSize = 10,
    currentPage = 1,
    lastPage = 1,
    onPageChange,
    onPageSizeChange,
    actions,
    toolbar,
    children,
}: ReusableDataTableProps) {
    const [pageInput, setPageInput] = useState(String(currentPage));

    useEffect(() => {
        setPageInput(String(currentPage));
    }, [currentPage]);

    const goToPage = (page: number) => {
        if (!onPageChange) return;
        const nextPage = Math.min(Math.max(page, 1), Math.max(lastPage, 1));
        onPageChange(nextPage);
    };

    const rangeStart = from ?? (total === 0 ? 0 : 1);
    const rangeEnd = to ?? Math.min(total, pageSize);

    return (
        <Card className="overflow-hidden border-slate-200/80 p-0 shadow-sm dark:border-slate-800">
            <div className="flex flex-col gap-3 border-b border-[#1a3a5c] bg-[linear-gradient(90deg,#1a3a5c_0%,#1e5f74_55%,#2a9d8f_100%)] px-4 py-3 text-white sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2.5">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg text-white">
                        <Icon className="size-5" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-white">{title}</h3>
                        <p className="text-xs text-blue-100">{total} datos / {total} totales</p>
                    </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    {actions}
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-normal text-white">Mostrar</span>
                        <Select value={String(pageSize)} onValueChange={(value) => onPageSizeChange?.(Number(value))}>
                            <SelectTrigger className="h-9 w-[92px] bg-white font-bold text-slate-950">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {[10, 50, 100, 200].map((size) => (
                                    <SelectItem key={size} value={String(size)}>{size}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </div>

            {toolbar && (
                <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                    {toolbar}
                </div>
            )}

            <div className="[&_thead]:bg-blue-50 [&_thead_th]:border-b [&_thead_th]:border-blue-100 [&_thead_th]:font-bold [&_thead_th]:text-slate-950 dark:[&_thead]:bg-blue-950/30 dark:[&_thead_th]:border-blue-900/50 dark:[&_thead_th]:text-slate-100">
                {children}
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                    {total === 0 ? '0 registros' : `Mostrando ${rangeStart}-${rangeEnd} de ${total} registros`}
                </p>
                {lastPage > 1 && (
                    <div className="flex flex-wrap items-center gap-2">
                        <Button type="button" size="icon" disabled={currentPage <= 1} className={paletteActionButton} onClick={() => goToPage(currentPage - 1)}>
                            <ChevronLeft className="size-4" />
                        </Button>
                        <span className="text-xs text-slate-500 dark:text-slate-400">Página</span>
                        <Input
                            className="h-9 w-14 text-center"
                            type="number"
                            min={1}
                            max={lastPage}
                            value={pageInput}
                            onChange={(event) => setPageInput(event.target.value)}
                            onBlur={() => goToPage(Number(pageInput) || 1)}
                            onKeyDown={(event) => {
                                if (event.key === 'Enter') {
                                    event.preventDefault();
                                    goToPage(Number(pageInput) || 1);
                                }
                            }}
                        />
                        <span className="text-xs text-slate-500 dark:text-slate-400">de {lastPage}</span>
                        <Button type="button" size="icon" disabled={currentPage >= lastPage} className={paletteActionButton} onClick={() => goToPage(currentPage + 1)}>
                            <ChevronRight className="size-4" />
                        </Button>
                    </div>
                )}
            </div>
        </Card>
    );
}
