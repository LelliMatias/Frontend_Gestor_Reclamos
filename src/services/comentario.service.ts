import api from '../config/api';
import type { ComentarioInterno, CreateComentarioDto } from '../types/comentario.types';

export const comentarioService = {
    getByReclamo: async (idReclamo: string) => {
        const { data } = await api.get<ComentarioInterno[]>(`/comentario-interno/reclamo/${idReclamo}`);
        return data;
    },

    create: async (comentario: CreateComentarioDto) => {
        const { data } = await api.post<ComentarioInterno>('/comentario-interno', comentario);
        return data;
    }
};