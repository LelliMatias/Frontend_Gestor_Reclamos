import api from '../config/api';
import type { Proyecto, CreateProyectoDto, TipoProyecto } from '../types/proyecto.types';

export const proyectoService = {
    getAll: async () => {
        const { data } = await api.get<Proyecto[]>('/proyecto');
        return data;
    },

    create: async (proyecto: CreateProyectoDto) => {
        const { data } = await api.post<Proyecto>('/proyecto', proyecto);
        return data;
    },

    update: async (id: string, proyecto: Partial<CreateProyectoDto>) => {
        const { data } = await api.patch<Proyecto>(`/proyecto/${id}`, proyecto);
        return data;
    },

    delete: async (id: string) => {
        const { data } = await api.delete<Proyecto>(`/proyecto/${id}`);
        return data;
    },

    // Método auxiliar para obtener los tipos para el Select
    getTipos: async () => {
        const { data } = await api.get<TipoProyecto[]>('/tipo-proyecto');
        return data;
    }
};