import api from '../config/api';
import type { Reclamo, CreateReclamoDto, Evidencia } from '../types/reclamo.types';

export const reclamoService = {
    // Obtener todos los reclamos (para la lista)
    getAll: async () => {
        const { data } = await api.get<Reclamo[]>('/reclamos');
        return data;
    },

    // Obtener UN reclamo por ID (para el detalle) - NUEVO
    getById: async (id: string) => {
        const { data } = await api.get<Reclamo>(`/reclamos/${id}`);
        return data;
    },

    // Crear un nuevo reclamo
    create: async (reclamo: CreateReclamoDto) => {
        const { data } = await api.post<Reclamo>('/reclamos', reclamo);
        return data;
    },

    // Actualizar un reclamo (Estado, Prioridad, Resumen) - NUEVO
    update: async (id: string, data: Partial<Reclamo> | any) => {
        // Usamos any/Partial porque a veces enviamos solo { id_estado_reclamo: ... }
        const response = await api.patch<Reclamo>(`/reclamos/${id}`, data);
        return response.data;
    },

    // Subir archivos (Evidencias)
    uploadFile: async (file: File): Promise<Evidencia> => {
        const formData = new FormData();
        formData.append('file', file);

        const { data } = await api.post('/uploads', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });

        // El backend devuelve { url, nombre_archivo, mimetype }
        return data;
    }
};