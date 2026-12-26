export type LabelValueOption = { value: string; label: string };
export type OrganizationalCenter = { id: number; nombre: string; activo: boolean };
export type OrganizationalArea = { id: number; centro_id: number; nombre: string; activo: boolean };
export type OrganizationalPosition = { id: number; area_id: number; nombre: string; activo: boolean };

export type WizardCatalogos = {
    tiposDocumento: string[];
    epsOpciones: string[];
    afpOpciones: string[];
    arlOpciones: string[];
    cargos: string[];
    centros: string[];
    centrosTrabajo: string[];
    tiposContrato: string[];
    motivosRetiro: string[];
    licenciaCategorias: LabelValueOption[];
    areas: string[];
    estratos: string[];
    sexoOpciones: LabelValueOption[];
    estadoFiltroOpciones: LabelValueOption[];
    vencimientoContratoOpciones: LabelValueOption[];
    tiposPadrino: LabelValueOption[];
    estadosCiviles: string[];
    centrosOrganizacionales: OrganizationalCenter[];
    areasOrganizacionales: OrganizationalArea[];
    cargosOrganizacionales: OrganizationalPosition[];
};
