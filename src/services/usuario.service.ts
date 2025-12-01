// src/services/usuario.service.ts
import api from '../config/api';
import type { Usuario, CreateUsuarioDto } from '../types/usuario.types';

export const usuarioService = {
    getAll: async () => {
        const { data } = await api.get<Usuario[]>('/usuario');
        return data;
    },

    create: async (usuario: CreateUsuarioDto) => {
        const { data } = await api.post<Usuario>('/usuario', usuario);
        return data;
    },

    update: async (id: string, usuario: Partial<CreateUsuarioDto>) => {
        const { data } = await api.patch<Usuario>(`/usuario/${id}`, usuario);
        return data;
    },

    delete: async (id: string) => {
        const { data } = await api.delete<Usuario>(`/usuario/${id}`);
        return data;
    }
};