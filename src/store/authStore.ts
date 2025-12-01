// src/store/authStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
    email: string;
    rol: string;
    nombre: string;
    sub: string; // ID del usuario
}

interface AuthState {
    token: string | null;
    user: User | null;
    isAuthenticated: boolean;
    setLogin: (token: string, user: User) => void;
    logout: () => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            token: null,
            user: null,
            isAuthenticated: false,

            setLogin: (token, user) => set({
                token,
                user,
                isAuthenticated: true
            }),

            logout: () => set({
                token: null,
                user: null,
                isAuthenticated: false
            }),
        }),
        {
            name: 'auth-storage', // Nombre clave para localStorage
        }
    )
);