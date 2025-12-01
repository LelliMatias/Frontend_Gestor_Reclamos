import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { Button, User, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from '@nextui-org/react';
import { useAuthStore } from '../../store/authStore';
import { FaSignOutAlt } from 'react-icons/fa';
import { ThemeSwitcher } from '../common/ThemeSwitcher';

export default function DashboardLayout() {
    const { user, logout } = useAuthStore();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="flex min-h-screen bg-slate-50 dark:bg-gray-900 dark:text-white transition-colors duration-300">            {/* 1. Sidebar Fijo */}
            <Sidebar />

            {/* 2. Contenido Principal */}
            <main className="flex-1 ml-64 flex flex-col min-w-0">

                {/* Header Superior */}
                <header className="h-20 bg-white dark:bg-gray-800 dark:border-b dark:border-gray-700 shadow-sm flex items-center justify-between px-8 sticky top-0 z-40 transition-colors duration-300">
                    <div>
                        <h2 className="text-xl font-bold text-brand-navy dark:text-white">
                            Sistema de Gestión
                        </h2>
                        <p className="text-sm text-gray-500">Bienvenido de nuevo</p>
                    </div>

                    <div className="flex items-center gap-4">
                        <ThemeSwitcher />
                        <Dropdown placement="bottom-end">
                            <DropdownTrigger>
                                <User
                                    as="button"
                                    avatarProps={{
                                        isBordered: true,
                                        color: "primary",
                                        // Puedes poner una imagen por defecto o iniciales
                                        src: ""
                                    }}
                                    className="transition-transform"
                                    description={user?.rol}
                                    name={user?.nombre}
                                />
                            </DropdownTrigger>
                            <DropdownMenu aria-label="User Actions" variant="flat">
                                <DropdownItem key="profile" className="h-14 gap-2">
                                    <p className="font-bold">Conectado como</p>
                                    <p className="font-bold text-brand-teal">{user?.email}</p>
                                </DropdownItem>
                                <DropdownItem key="logout" color="danger" onPress={handleLogout} startContent={<FaSignOutAlt />}>
                                    Cerrar Sesión
                                </DropdownItem>
                            </DropdownMenu>
                        </Dropdown>
                    </div>
                </header>

                {/* Aquí se renderizan las páginas hijas (Dashboard, Clientes, etc.) */}
                <div className="p-8 flex-1 overflow-x-hidden">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}