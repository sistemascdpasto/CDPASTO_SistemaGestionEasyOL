import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { type DocumentInfo } from '@/pages/seguridad/colaboradores/colaborador-form-fields';
import { type LabelValueOption } from '../catalogos';
import { errorDeArchivo } from '../utils';
import { SimpleFileField } from './simple-file-field';

interface LicenciaConduccionCategoriasProps {
    seleccionadas: string[];
    onToggle: (categoria: string) => void;
    archivos: Record<string, File[]>;
    onArchivoChange: (categoria: string, files: File[]) => void;
    existingDocumentos?: Record<string, DocumentInfo[]>;
    errors?: Record<string, string | undefined>;
    disabled?: boolean;
    categorias: LabelValueOption[];
}

/**
 * Grilla de las categorías de licencia de conducción (4.3): cada categoría
 * marcada revela su propio campo de archivo independiente.
 */
export function LicenciaConduccionCategorias({
    seleccionadas,
    onToggle,
    archivos,
    onArchivoChange,
    existingDocumentos,
    errors = {},
    disabled,
    categorias,
}: LicenciaConduccionCategoriasProps) {
    return (
        <div className="grid gap-3">
            {categorias.map((categoria) => {
                const activa = seleccionadas.includes(categoria.value);
                const campo = `documento_licencia_${categoria.value.toLowerCase()}`;

                return (
                    <div key={categoria.value} className="rounded-lg border border-border p-3">
                        <div className="flex items-center gap-2">
                            <Checkbox
                                id={`licencia-${categoria.value}`}
                                checked={activa}
                                onCheckedChange={() => onToggle(categoria.value)}
                                disabled={disabled}
                            />
                            <Label htmlFor={`licencia-${categoria.value}`} className="font-normal">
                                {categoria.label}
                            </Label>
                        </div>
                        {activa && (
                            <div className="mt-2 pl-6">
                                <SimpleFileField
                                    files={archivos[categoria.value] ?? []}
                                    existing={existingDocumentos?.[campo]}
                                    onChange={(files) => onArchivoChange(categoria.value, files)}
                                    error={errorDeArchivo(errors, campo)}
                                    disabled={disabled}
                                />
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
