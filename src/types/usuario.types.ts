
export const RolUsuario = {
    ADMIN: 'ADMIN',
    SOPORTE: 'SOPORTE',
    CLIENTE: 'CLIENTE',
} as const;

export type RolUsuario = typeof RolUsuario[keyof typeof RolUsuario];

export interface Usuario {
    _id: string;
    nombre: string;
    email: string;
    rol: RolUsuario;
    id_area?: { _id: string; nombre: string }; // El backend popula esto
    createdAt: string;
}

export interface CreateUsuarioDto {
    nombre: string;
    email: string;
    password?: string; // Opcional en edición
    rol: RolUsuario;
    id_area: string;
}