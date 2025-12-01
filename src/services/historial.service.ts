import api from '../config/api';
import type { HistorialReclamo } from '../types/historial.types';

export const historialService = {
    getByReclamo: async (idReclamo: string) => {
        const { data } = await api.get<HistorialReclamo[]>(`/historial-reclamo/reclamo/${idReclamo}`);
        return data;
    }
};