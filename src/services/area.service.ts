import api from '../config/api';

export interface Area {
    _id: string;
    nombre: string;
}

export const areaService = {
    getAll: async () => {
        const { data } = await api.get<Area[]>('/area');
        return data;
    }
};