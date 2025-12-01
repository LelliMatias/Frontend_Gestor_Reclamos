import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { RolUsuario } from '../../types/usuario.types';

interface Props {
    allowedRoles: RolUsuario[];
}

export const RoleRoute = ({ allowedRoles }: Props) => {
    const user = useAuthStore(state => state.user);

    if (!user) return <Navigate to="/login" replace />;

    // Verificamos si el rol del usuario está en la lista de permitidos
    // (Casteamos a any/string para comparar fácil si hay diferencias de tipo)
    if (!allowedRoles.includes(user.rol as RolUsuario)) {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
};