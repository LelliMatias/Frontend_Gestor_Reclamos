import { Button, Input, Select, SelectItem } from "@nextui-org/react";
import { useForm } from "react-hook-form";
import { FaFilter, FaEraser } from "react-icons/fa";
import type { ReporteFilters } from "../../types/reporte.types";

interface Props {
    onFilter: (filters: ReporteFilters) => void;
    isLoading?: boolean;
}

export default function DashboardFilters({ onFilter, isLoading }: Props) {
    const { register, handleSubmit, reset } = useForm<ReporteFilters>();

    const onSubmit = (data: ReporteFilters) => {
        // Limpiamos campos vacíos para no enviar strings vacíos a la API
        const cleanData = Object.fromEntries(Object.entries(data).filter(([_, v]) => v !== '')) as ReporteFilters;
        onFilter(cleanData);
    };

    const handleClear = () => {
        reset();
        onFilter({});
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4 items-end mb-6">

            <Input
                type="date"
                label="Desde"
                variant="bordered"
                className="w-full md:w-40"
                {...register("fecha_inicio")}
            />

            <Input
                type="date"
                label="Hasta"
                variant="bordered"
                className="w-full md:w-40"
                {...register("fecha_fin")}
            />

            {/* Aquí podrías agregar Select de Clientes o Proyectos si cargas esos datos */}

            <div className="flex gap-2 w-full md:w-auto">
                <Button
                    type="submit"
                    color="primary"
                    isLoading={isLoading}
                    startContent={<FaFilter />}
                    className="bg-brand-navy flex-1 md:flex-none"
                >
                    Filtrar
                </Button>
                <Button
                    type="button"
                    variant="flat"
                    onPress={handleClear}
                    isIconOnly
                    className="text-gray-500"
                >
                    <FaEraser />
                </Button>
            </div>
        </form>
    );
}