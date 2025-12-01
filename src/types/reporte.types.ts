export interface DashboardData {
    total_reclamos: number;
    por_estado: Array<{ _id: string; count: number }>;
    por_tipo: Array<{ _id: string; count: number }>;
    por_area: Array<{ _id: string; count: number }>;
    por_prioridad: Array<{ _id: string; count: number }>;
    top_clientes: Array<{ _id: string; count: number }>;
    tendencia: Array<{ _id: string; count: number }>;
}

export interface ReporteFilters {
    id_area?: string;
    id_proyecto?: string;
    id_estado_reclamo?: string;
    fecha_inicio?: string;
    fecha_fin?: string;
    id_prioridad?: string;
    id_tipo_reclamo?: string;
}