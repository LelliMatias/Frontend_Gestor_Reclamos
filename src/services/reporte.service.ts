import api from '../config/api';
import type { DashboardData, ReporteFilters } from '../types/reporte.types';
import type { Reclamo } from '../types/reclamo.types';

export const reporteService = {
    getDashboard: async (params?: ReporteFilters) => {
        const { data } = await api.get<DashboardData>('/reportes/dashboard', { params });
        return data;
    },

    // HU16: Obtener listado filtrado
    getReporteFiltrado: async (params?: ReporteFilters) => {
        const { data } = await api.get<Reclamo[]>('/reportes/filtrar', { params });
        return data;
    },

    // HU17: Exportar a CSV
    exportarReporte: async (params?: ReporteFilters) => {
        const response = await api.get('/reportes/exportar', {
            params,
            responseType: 'blob'
        });

        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `reporte_reclamos_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        link.remove();
    }
};