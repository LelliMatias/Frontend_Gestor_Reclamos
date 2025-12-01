import api from '../config/api';
import type { Cliente, CreateClienteDto } from '../types/cliente.types';

export const clienteService = {
    getAll: async () => {
        const { data } = await api.get<Cliente[]>('/cliente');
        return data;
    },

    getById: async (id: string) => {
        const { data } = await api.get<Cliente>(`/cliente/${id}`);
        return data;
    },

    create: async (cliente: CreateClienteDto) => {
        const { data } = await api.post<Cliente>('/cliente', cliente);
        return data;
    },

    update: async (id: string, cliente: Partial<CreateClienteDto>) => {
        const { data } = await api.patch<Cliente>(`/cliente/${id}`, cliente);
        return data;
    },

    delete: async (id: string) => {
        const { data } = await api.delete<Cliente>(`/cliente/${id}`);
        return data;
    }
};