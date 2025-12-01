import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Table, TableHeader, TableColumn, TableBody, TableRow, TableCell,
    Button, Chip, useDisclosure, Input, Tabs, Tab
} from "@nextui-org/react";
import { FaPlus, FaClipboardList, FaSearch, FaArchive, FaInbox } from "react-icons/fa";
import { reclamoService } from "../../services/reclamo.service";
import { type Reclamo, PrioridadReclamo, EstadoReclamo } from "../../types/reclamo.types";
import { toast } from "sonner";
import ReclamoModal from "./ReclamoModal";

const columns = [
    { name: "ASUNTO / DESC", uid: "descripcion" },
    { name: "PROYECTO", uid: "proyecto" },
    { name: "ÁREA", uid: "area" },
    { name: "PRIORIDAD", uid: "prioridad" },
    { name: "ESTADO", uid: "estado" },
];

export default function ReclamosPage() {
    const [reclamos, setReclamos] = useState<Reclamo[]>([]);
    const [filterValue, setFilterValue] = useState("");
    const [selectedTab, setSelectedTab] = useState<string>("activos"); // Estado para las tabs
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const navigate = useNavigate();

    const cargarReclamos = async () => {
        try {
            const data = await reclamoService.getAll();
            setReclamos(data);
        } catch (error) {
            toast.error("Error al cargar reclamos");
        }
    };

    useEffect(() => { cargarReclamos(); }, []);

    const getPrioridadColor = (p: PrioridadReclamo) => {
        if (p === 'URGENTE') return 'danger';
        if (p === 'ALTA') return 'warning';
        return 'default';
    };

    // 1. Filtro por búsqueda de texto
    const reclamosFiltradosPorTexto = reclamos.filter((item) =>
        item.descripcion_detallada.toLowerCase().includes(filterValue.toLowerCase()) ||
        item.id_proyecto?.nombre.toLowerCase().includes(filterValue.toLowerCase())
    );

    // 2. Filtro por Tab (Activos vs Cerrados) - HU13
    const reclamosVisibles = reclamosFiltradosPorTexto.filter((item) => {
        const esCerrado = item.id_estado_reclamo === EstadoReclamo.CERRADO || item.id_estado_reclamo === EstadoReclamo.RESUELTO || item.id_estado_reclamo === EstadoReclamo.CANCELADO;
        return selectedTab === "activos" ? !esCerrado : esCerrado;
    });

    return (
        <div className="flex flex-col gap-4 animate-in fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="flex items-center gap-4 w-full sm:max-w-md">
                    <div className="flex items-center gap-2 min-w-fit">
                        <FaClipboardList className="text-brand-navy text-xl" />
                        <h1 className="text-xl font-bold text-brand-navy hidden sm:block">Reclamos</h1>
                    </div>
                    <Input
                        isClearable
                        className="w-full"
                        placeholder="Buscar..."
                        startContent={<FaSearch className="text-default-300" />}
                        value={filterValue}
                        onClear={() => setFilterValue("")}
                        onValueChange={setFilterValue}
                        size="sm"
                        variant="faded"
                    />
                </div>
                <Button onPress={onOpen} color="primary" endContent={<FaPlus />} className="bg-brand-teal font-semibold shadow-lg shadow-brand-teal/20">
                    Nuevo Reclamo
                </Button>
            </div>

            {/* Tabs de Navegación (HU13) */}
            <Tabs
                aria-label="Vistas de Reclamos"
                color="primary"
                variant="underlined"
                classNames={{ cursor: "bg-brand-navy", tabContent: "group-data-[selected=true]:text-brand-navy font-medium" }}
                selectedKey={selectedTab}
                onSelectionChange={(key) => setSelectedTab(key as string)}
            >
                <Tab
                    key="activos"
                    title={
                        <div className="flex items-center space-x-2">
                            <FaInbox />
                            <span>Pendientes ({reclamos.filter(r => r.id_estado_reclamo !== 'CERRADO' && r.id_estado_reclamo !== 'RESUELTO' && r.id_estado_reclamo !== 'CANCELADO').length})</span>
                        </div>
                    }
                />
                <Tab
                    key="cerrados"
                    title={
                        <div className="flex items-center space-x-2">
                            <FaArchive />
                            <span>Histórico / Cerrados</span>
                        </div>
                    }
                />
            </Tabs>

            {/* Tabla */}
            <Table
                aria-label="Tabla de reclamos"
                selectionMode="none"
                classNames={{
                    wrapper: "shadow-sm border border-gray-100",
                    th: "bg-gray-50 text-gray-500 font-medium",
                    tr: "hover:bg-gray-50 transition-colors cursor-pointer group",
                    td: "group-hover:text-brand-navy transition-colors"
                }}
            >
                <TableHeader columns={columns}>
                    {(column) => <TableColumn key={column.uid}>{column.name}</TableColumn>}
                </TableHeader>
                <TableBody items={reclamosVisibles} emptyContent="No hay reclamos en esta vista">
                    {(item) => (
                        <TableRow key={item._id} onClick={() => navigate(`/reclamos/${item._id}`)}>
                            <TableCell>
                                <span className="font-medium text-gray-700 text-sm truncate max-w-xs block" title={item.descripcion_detallada}>
                                    {item.descripcion_detallada}
                                </span>
                            </TableCell>
                            <TableCell className="text-gray-500 text-sm">{item.id_proyecto?.nombre || 'S/D'}</TableCell>
                            <TableCell className="text-brand-teal font-medium text-sm">{item.id_area?.nombre}</TableCell>
                            <TableCell>
                                <Chip size="sm" color={getPrioridadColor(item.id_prioridad)} variant="flat" className="capitalize">
                                    {item.id_prioridad.toLowerCase()}
                                </Chip>
                            </TableCell>
                            <TableCell>
                                <Chip size="sm" variant="dot" color="primary" className="border-none gap-1 text-gray-600">
                                    {item.id_estado_reclamo}
                                </Chip>
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>

            <ReclamoModal isOpen={isOpen} onOpenChange={onOpenChange} onSuccess={() => { cargarReclamos(); onOpenChange(); }} />
        </div>
    );
}