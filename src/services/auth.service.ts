import api from '../config/api';
import type { LoginAuthDto } from '../types/auth.types';
import { useAuthStore } from '../store/authStore';

export const authService = {
    login: async (credentials: LoginAuthDto) => {
        const { data } = await api.post('/auth/login', credentials);
        if (data.access_token && data.user) {
            useAuthStore.getState().setLogin(data.access_token, data.user);
        }
        return data;
    }
};