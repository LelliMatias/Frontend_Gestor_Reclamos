import { useEffect, useState } from "react";
import { Card, CardBody, CardHeader, Spinner } from "@nextui-org/react";
import {
    Chart as ChartJS,
    ArcElement, Tooltip, Legend, CategoryScale, LinearScale,
    BarElement, Title, PointElement, LineElement, RadialLinearScale
} from 'chart.js';
import { Doughnut, Bar, Line, PolarArea } from 'react-chartjs-2';
import { reporteService } from "../../services/reporte.service";
import type { DashboardData, ReporteFilters } from "../../types/reporte.types";
import { toast } from "sonner";
import { FaChartPie, FaTasks, FaExclamationCircle, FaLayerGroup } from "react-icons/fa";
import DashboardFilters from "./DashboardFilters";

// Registro extendido de componentes
ChartJS.register(
    ArcElement, Tooltip, Legend, CategoryScale, LinearScale,
    BarElement, Title, PointElement, LineElement, RadialLinearScale
);

export default function DashboardPage() {
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);

    const loadDashboard = async (filters: ReporteFilters = {}) => {
        setLoading(true);
        try {
            const result = await reporteService.getDashboard(filters);
            setData(result);
        } catch (error) {
            toast.error("Error cargando indicadores");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadDashboard(); }, []);

    if (!data && loading) return <div className="flex justify-center p-10"><Spinner size="lg" /></div>;
    if (!data) return <div>No hay datos</div>;

    // --- Configuraciones de Gráficos Nuevos ---

    // 1. Línea de Tendencia (Evolución diaria)
    const lineChartData = {
        labels: data.tendencia.map(t => t._id), // Fechas
        datasets: [{
            label: 'Reclamos por Día',
            data: data.tendencia.map(t => t.count),
            borderColor: '#00b8a9',
            backgroundColor: 'rgba(0, 184, 169, 0.2)',
            tension: 0.3,
            fill: true,
        }]
    };

    // 2. Top Clientes (Barras Horizontales)
    const topClientesData = {
        labels: data.top_clientes.map(c => c._id),
        datasets: [{
            label: 'Reclamos',
            data: data.top_clientes.map(c => c.count),
            backgroundColor: '#003b6f',
            borderRadius: 4,
        }]
    };

    // 3. Prioridades (Polar Area)
    const prioridadData = {
        labels: data.por_prioridad.map(p => p._id),
        datasets: [{
            data: data.por_prioridad.map(p => p.count),
            backgroundColor: [
                'rgba(255, 99, 132, 0.7)', // Rojo (Urgente)
                'rgba(255, 206, 86, 0.7)', // Amarillo (Alta)
                'rgba(54, 162, 235, 0.7)', // Azul (Media)
                'rgba(75, 192, 192, 0.7)', // Verde (Baja)
            ],
            borderWidth: 1,
        }]
    };

    // Mantenemos los anteriores (Estado y Tipo)
    const estadoData = {
        labels: data.por_estado.map(e => e._id),
        datasets: [{
            data: data.por_estado.map(e => e.count),
            backgroundColor: ['#006fee', '#f5a524', '#17c964', '#f31260', '#00b8a9', '#7828c8'],
        }]
    };

    return (
        <div className="flex flex-col gap-6 pb-10 animate-in fade-in">

            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-2xl font-bold text-brand-navy">Panel de Control</h1>
                    <p className="text-gray-500">Análisis en tiempo real</p>
                </div>
            </div>

            {/* Filtros */}
            <DashboardFilters onFilter={loadDashboard} isLoading={loading} />

            {/* KPIs Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <KpiCard title="Total Filtrado" value={data.total_reclamos} icon={FaLayerGroup} color="bg-brand-primary" />
                <KpiCard title="Casos Abiertos" value={data.por_estado.filter(e => e._id !== 'CERRADO').reduce((a, b) => a + b.count, 0)} icon={FaTasks} color="bg-brand-teal" />
                <KpiCard title="Prioridad Urgente" value={data.por_prioridad.find(p => p._id === 'URGENTE')?.count || 0} icon={FaExclamationCircle} color="bg-danger" />
                <KpiCard title="Áreas Activas" value={data.por_area.length} icon={FaChartPie} color="bg-orange-500" />
            </div>

            {/* Gráficos - Primera Fila */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Tendencia (Ocupa 2 columnas) */}
                <Card className="lg:col-span-2 shadow-md">
                    <CardHeader className="px-6 pt-6"><h4 className="font-bold text-brand-navy">Tendencia de Reclamos</h4></CardHeader>
                    <CardBody className="px-6 pb-6 h-[300px]">
                        <Line data={lineChartData} options={{ maintainAspectRatio: false, responsive: true }} />
                    </CardBody>
                </Card>

                {/* Estados (Dona) */}
                <Card className="shadow-md">
                    <CardHeader className="px-6 pt-6"><h4 className="font-bold text-brand-navy">Estado Actual</h4></CardHeader>
                    <CardBody className="flex justify-center items-center h-[300px] p-4">
                        <Doughnut data={estadoData} options={{ maintainAspectRatio: false }} />
                    </CardBody>
                </Card>
            </div>

            {/* Gráficos - Segunda Fila */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                {/* Top Clientes */}
                <Card className="shadow-md">
                    <CardHeader className="px-6 pt-6"><h4 className="font-bold text-brand-navy">Top 5 Clientes</h4></CardHeader>
                    <CardBody className="h-[250px] p-4">
                        <Bar
                            data={topClientesData}
                            options={{
                                indexAxis: 'y',
                                maintainAspectRatio: false,
                                plugins: { legend: { display: false } }
                            }}
                        />
                    </CardBody>
                </Card>

                {/* Distribución Prioridad */}
                <Card className="shadow-md">
                    <CardHeader className="px-6 pt-6"><h4 className="font-bold text-brand-navy">Distribución de Prioridad</h4></CardHeader>
                    <CardBody className="h-[250px] p-4 flex justify-center">
                        <PolarArea data={prioridadData} options={{ maintainAspectRatio: false }} />
                    </CardBody>
                </Card>

                {/* Distribución por Tipo */}
                <Card className="shadow-md">
                    <CardHeader className="px-6 pt-6"><h4 className="font-bold text-brand-navy">Tipos de Incidencia</h4></CardHeader>
                    <CardBody className="h-[250px] p-4">
                        <Bar
                            data={{
                                labels: data.por_tipo.map(t => t._id),
                                datasets: [{ label: 'Tipos', data: data.por_tipo.map(t => t.count), backgroundColor: '#00b8a9' }]
                            }}
                            options={{ maintainAspectRatio: false }}
                        />
                    </CardBody>
                </Card>
            </div>
        </div>
    );
}

const KpiCard = ({ title, value, icon: Icon, color }: any) => (
    <Card className="shadow-sm border-none">
        <CardBody className="flex flex-row items-center gap-4 p-4">
            <div className={`p-3 rounded-lg text-white shadow-lg ${color}`}>
                <Icon className="text-2xl" />
            </div>
            <div>
                <p className="text-sm text-gray-500 font-medium">{title}</p>
                <h4 className="text-2xl font-bold text-gray-800">{value}</h4>
            </div>
        </CardBody>
    </Card>
);