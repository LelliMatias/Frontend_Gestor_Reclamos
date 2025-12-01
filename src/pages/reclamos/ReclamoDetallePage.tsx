import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    Card, CardBody, Button, Chip, Select, SelectItem, Textarea,
    Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, useDisclosure,
    Popover, PopoverTrigger, PopoverContent
} from "@nextui-org/react";
import { reclamoService } from "../../services/reclamo.service";
import { historialService } from "../../services/historial.service";
import { areaService, type Area } from "../../services/area.service"; // Importar servicio de áreas
import { type Reclamo, EstadoReclamo } from "../../types/reclamo.types";
import type { HistorialReclamo } from "../../types/historial.types";
import { toast } from "sonner";
import { FaArrowLeft, FaSave, FaCheckCircle, FaExchangeAlt, FaFile } from "react-icons/fa";

import ReclamoTimeline from "./components/ReclamoTimeline";
import ComentariosSection from "./components/ComentariosSection";

export default function ReclamoDetallePage() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [reclamo, setReclamo] = useState<Reclamo | null>(null);
    const [historial, setHistorial] = useState<HistorialReclamo[]>([]);
    const [areas, setAreas] = useState<Area[]>([]); // Lista de áreas para HU09 y HU10
    const [loading, setLoading] = useState(true);

    const [estadoSeleccionado, setEstadoSeleccionado] = useState<string>("");
    const [nuevaAreaId, setNuevaAreaId] = useState<string>(""); // Para reasignación
    const [isPopoverOpen, setIsPopoverOpen] = useState(false); // Control manual del popover

    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const [resumenResolucion, setResumenResolucion] = useState("");
    const [resolviendo, setResolviendo] = useState(false);

    const cargarDatos = async () => {
        if (!id) return;
        setLoading(true);
        try {
            const [recData, histData, areasData] = await Promise.all([
                reclamoService.getById(id),
                historialService.getByReclamo(id),
                areaService.getAll() // Cargamos áreas
            ]);
            setReclamo(recData);
            setHistorial(histData);
            setAreas(areasData);
            setEstadoSeleccionado(recData.id_estado_reclamo);
            setResumenResolucion(recData.resumen_resolucion || "");
            setNuevaAreaId(recData.id_area._id); // Inicializar con área actual
        } catch (error) {
            toast.error("Error cargando datos");
            navigate("/reclamos");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { cargarDatos(); }, [id]);

    // HU10: Reasignar Área
    const handleReasignarArea = async () => {
        if (!id || !nuevaAreaId || nuevaAreaId === reclamo?.id_area._id) return;
        try {
            await reclamoService.update(id, { id_area: nuevaAreaId });
            toast.success("Área reasignada correctamente");
            setIsPopoverOpen(false); // Cerrar popover
            cargarDatos(); // Recargar para ver cambios en historial y cabecera
        } catch (e) {
            toast.error("Error al reasignar área");
        }
    };

    const handleGuardarEstado = async () => {
        if (!reclamo || !id) return;
        if ((estadoSeleccionado === 'CERRADO' || estadoSeleccionado === 'RESUELTO') && !reclamo.resumen_resolucion) {
            onOpen();
            return;
        }
        try {
            await reclamoService.update(id, { id_estado_reclamo: estadoSeleccionado as EstadoReclamo });
            toast.success("Estado actualizado");
            cargarDatos();
        } catch (e) { toast.error("Error al actualizar estado"); }
    };

    const handleConfirmarResolucion = async () => {
        if (!id) return;
        setResolviendo(true);
        try {
            await reclamoService.update(id, {
                id_estado_reclamo: estadoSeleccionado as EstadoReclamo,
                resumen_resolucion: resumenResolucion
            });
            toast.success("Reclamo resuelto");
            onOpenChange();
            cargarDatos();
        } catch (e) { toast.error("Error"); } finally { setResolviendo(false); }
    };

    if (loading || !reclamo) return <div className="p-8">Cargando...</div>;

    const nombreCliente = reclamo.id_proyecto?.id_cliente?.razon_social || 'Cliente Desconocido';

    return (
        <div className="flex flex-col gap-6 animate-in fade-in pb-10">
            <div className="flex items-center gap-4">
                <Button isIconOnly variant="light" onPress={() => navigate("/reclamos")}><FaArrowLeft /></Button>
                <div>
                    <h1 className="text-2xl font-bold text-brand-navy flex items-center gap-3">
                        Reclamo #{reclamo._id.slice(-6).toUpperCase()}
                        <Chip color={reclamo.id_prioridad === 'URGENTE' ? 'danger' : 'default'} size="sm">{reclamo.id_prioridad}</Chip>
                    </h1>
                    <p className="text-gray-500 text-sm font-medium">{nombreCliente} - {reclamo.id_proyecto?.nombre}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Columna Izquierda */}
                <div className="lg:col-span-2 flex flex-col gap-6">
                    <Card className="shadow-sm border border-gray-100">
                        <CardBody className="p-6">
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-lg font-bold text-brand-navy">Detalles del Incidente</h3>

                                {/* HU10: Botón Reasignar Área */}
                                <Popover placement="bottom" isOpen={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
                                    <PopoverTrigger>
                                        <Button size="sm" variant="flat" color="primary" startContent={<FaExchangeAlt />}>
                                            Reasignar Área
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="p-4 w-64">
                                        <div className="flex flex-col gap-3 w-full">
                                            <p className="font-bold text-sm">Seleccionar nueva área</p>
                                            <Select
                                                size="sm"
                                                label="Área"
                                                selectedKeys={[nuevaAreaId]}
                                                onChange={(e) => setNuevaAreaId(e.target.value)}
                                            >
                                                {areas.map(a => <SelectItem key={a._id}>{a.nombre}</SelectItem>)}
                                            </Select>
                                            <Button size="sm" color="primary" onPress={handleReasignarArea}>Confirmar</Button>
                                        </div>
                                    </PopoverContent>
                                </Popover>
                            </div>

                            <p className="text-gray-700 whitespace-pre-wrap mb-6 bg-gray-50 p-4 rounded-lg border border-gray-200">
                                {reclamo.descripcion_detallada}
                            </p>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                <div><span className="block text-gray-400 text-xs uppercase font-bold">Tipo</span><span className="font-medium text-brand-navy">{reclamo.id_tipo_reclamo}</span></div>
                                <div><span className="block text-gray-400 text-xs uppercase font-bold">Área Actual</span><span className="font-medium text-brand-teal">{reclamo.id_area?.nombre}</span></div>
                                <div><span className="block text-gray-400 text-xs uppercase font-bold">Criticidad</span><span className="font-medium">{reclamo.id_criticidad}</span></div>
                                <div><span className="block text-gray-400 text-xs uppercase font-bold">Asignado A</span><span className="font-medium">{reclamo.id_usuario_asignado?.nombre || "Sin asignar"}</span></div>
                            </div>

                            {reclamo.resumen_resolucion && (
                                <div className="mt-6 bg-green-50 border border-green-200 p-4 rounded-lg">
                                    <h4 className="font-bold text-green-800 flex items-center gap-2 mb-1"><FaCheckCircle /> Resolución</h4>
                                    <p className="text-green-900 text-sm">{reclamo.resumen_resolucion}</p>
                                </div>
                            )}

                            {reclamo.evidencias && reclamo.evidencias.length > 0 && (
                                <div className="mt-6 pt-4 border-t border-gray-100">
                                    <h4 className="font-bold text-sm text-brand-navy mb-2">Evidencia Adjunta</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {reclamo.evidencias.map((ev, i) => (
                                            <a key={i} href={`http://localhost:3000/${ev.url}`} target="_blank" rel="noreferrer" className="text-xs bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded-lg text-brand-primary flex items-center gap-2">
                                                <FaFile /> {ev.nombre_archivo}
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </CardBody>
                    </Card>

                    <Card className="shadow-sm border border-gray-100 flex-1">
                        <CardBody className="p-6 min-h-[400px]">
                            <ComentariosSection idReclamo={reclamo._id} />
                        </CardBody>
                    </Card>
                </div>

                {/* Columna Derecha */}
                <div className="flex flex-col gap-6">
                    <Card className="shadow-md bg-brand-navy text-white border-none">
                        <CardBody className="p-6 flex flex-col gap-4">
                            <h3 className="font-bold text-lg">Gestión del Estado</h3>
                            <div className="bg-white/10 p-3 rounded-lg">
                                <span className="text-xs text-gray-300 uppercase font-bold">Estado Actual</span>
                                <p className="font-bold text-xl">{reclamo.id_estado_reclamo}</p>
                            </div>
                            <Select
                                label="Cambiar Estado"
                                selectedKeys={[estadoSeleccionado]}
                                onChange={(e) => setEstadoSeleccionado(e.target.value)}
                                className="text-black"
                            >
                                {Object.values(EstadoReclamo).map((e) => (<SelectItem key={e} value={e} className="text-black">{e}</SelectItem>))}
                            </Select>
                            <Button fullWidth className="bg-brand-teal text-white font-semibold" startContent={<FaSave />} onPress={handleGuardarEstado} isDisabled={estadoSeleccionado === reclamo.id_estado_reclamo}>
                                Actualizar Estado
                            </Button>
                        </CardBody>
                    </Card>

                    <Card className="shadow-sm border border-gray-100 flex-1">
                        <CardBody className="p-6">
                            <h3 className="font-bold text-brand-navy mb-4 text-lg">Historial</h3>
                            {/* HU09: Pasamos las áreas para traducir */}
                            <ReclamoTimeline historial={historial} areas={areas} />
                        </CardBody>
                    </Card>
                </div>
            </div>

            {/* Modal Resolución */}
            <Modal isOpen={isOpen} onOpenChange={onOpenChange} backdrop="blur">
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader>Resolución</ModalHeader>
                            <ModalBody>
                                <p className="text-sm text-gray-500">Resumen obligatorio para cerrar el caso.</p>
                                <Textarea label="Resumen" minRows={4} value={resumenResolucion} onValueChange={setResumenResolucion} />
                            </ModalBody>
                            <ModalFooter>
                                <Button variant="light" onPress={onClose}>Cancelar</Button>
                                <Button color="success" className="text-white" onPress={handleConfirmarResolucion} isLoading={resolviendo} isDisabled={!resumenResolucion.trim()}>Confirmar</Button>
                            </ModalFooter>
                        </>
                    )}
                </ModalContent>
            </Modal>
        </div>
    );
}