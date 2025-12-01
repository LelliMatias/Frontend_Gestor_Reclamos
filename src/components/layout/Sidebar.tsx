import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import {
    FaChartPie,
    FaClipboardList,
    FaBuilding,
    FaProjectDiagram,
    FaUsers,
    FaFileAlt
} from 'react-icons/fa';
import { clsx } from 'clsx';

export default function Sidebar() {
    const { pathname } = useLocation();
    const user = useAuthStore(state => state.user);

    const menuItems = [
        { name: 'Dashboard', path: '/dashboard', icon: FaChartPie },
        { name: 'Reclamos', path: '/reclamos', icon: FaClipboardList },
        { name: 'Clientes', path: '/clientes', icon: FaBuilding },
        { name: 'Proyectos', path: '/proyectos', icon: FaProjectDiagram },
        { name: 'Reportes', path: '/reportes', icon: FaFileAlt },
    ];

    // Solo mostramos Usuarios si es ADMIN
    if (user?.rol === 'ADMIN') {
        menuItems.push({ name: 'Usuarios', path: '/usuarios', icon: FaUsers });
    }

    return (
        <aside className="w-64 bg-brand-dark text-white flex flex-col h-screen fixed left-0 top-0 shadow-xl z-50">
            {/* Logo Area */}
            <div className="h-20 flex items-center justify-center border-b border-white/10 bg-brand-navy/30">
                <img src="/logo-resolvit.png" alt="ResolvIT" className="w-32 object-contain" />
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-6 px-3 flex flex-col gap-2 overflow-y-auto">
                {menuItems.map((item) => {
                    const isActive = pathname.startsWith(item.path);
                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={clsx(
                                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group font-medium",
                                isActive
                                    ? "bg-brand-primary text-white shadow-lg shadow-brand-primary/20"
                                    : "text-gray-300 hover:bg-white/10 hover:text-white"
                            )}
                        >
                            <Icon className={clsx("text-lg", isActive ? "text-white" : "text-brand-teal group-hover:text-white")} />
                            <span>{item.name}</span>
                        </Link>
                    );
                })}
            </nav>

            {/* Footer del Sidebar (Versión App) */}
            <div className="p-4 text-xs text-center text-gray-500 border-t border-white/5">
                ResolvIT v1.0
            </div>
        </aside>
    );
}