import { useEffect, useState } from "react";
import {
    Modal, ModalContent, ModalHeader, ModalBody, ModalFooter,
    Button, Input, Select, SelectItem, Textarea
} from "@nextui-org/react";
import { useForm } from "react-hook-form";
import { reclamoService } from "../../services/reclamo.service";
import { clienteService } from "../../services/cliente.service";
import { proyectoService } from "../../services/proyecto.service";
import { areaService, type Area } from "../../services/area.service";
import { type CreateReclamoDto, TipoReclamo, PrioridadReclamo, CriticidadReclamo, type Evidencia } from "../../types/reclamo.types";
import type { Cliente } from "../../types/cliente.types";
import type { Proyecto } from "../../types/proyecto.types";
import { useAuthStore } from "../../store/authStore";
import { toast } from "sonner";
import { FaCloudUploadAlt, FaFile } from "react-icons/fa";

interface Props {
    isOpen: boolean;
    onOpenChange: () => void;
    onSuccess: () => void;
}

export default function ReclamoModal({ isOpen, onOpenChange, onSuccess }: Props) {
    const { user } = useAuthStore();
    const { register, handleSubmit, reset, watch, setValue, formState: { errors, isSubmitting } } = useForm<CreateReclamoDto>();

    // Estados para datos maestros
    const [clientes, setClientes] = useState<Cliente[]>([]);
    const [todosProyectos, setTodosProyectos] = useState<Proyecto[]>([]);
    const [areas, setAreas] = useState<Area[]>([]);

    // Estado para filtrado y archivos
    const [proyectosFiltrados, setProyectosFiltrados] = useState<Proyecto[]>([]);
    const [archivoSeleccionado, setArchivoSeleccionado] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);

    // Observamos el cliente seleccionado para filtrar proyectos
    const clienteIdSeleccionado = watch("id_cliente" as any); // "id_cliente" es un campo auxiliar en el form

    // 1. Cargar datos iniciales
    useEffect(() => {
        if (isOpen) {
            const loadData = async () => {
                try {
                    const [c, p, a] = await Promise.all([
                        clienteService.getAll(),
                        proyectoService.getAll(),
                        areaService.getAll()
                    ]);
                    setClientes(c);
                    setTodosProyectos(p);
                    setAreas(a);
                } catch (e) { toast.error("Error cargando datos"); }
            };
            loadData();
        } else {
            reset();
            setArchivoSeleccionado(null);
        }
    }, [isOpen]);

    // 2. Filtrar proyectos cuando cambia el cliente
    useEffect(() => {
        if (clienteIdSeleccionado) {
            const filtrados = todosProyectos.filter(p => p.id_cliente._id === clienteIdSeleccionado);
            setProyectosFiltrados(filtrados);
        } else {
            setProyectosFiltrados([]);
        }
    }, [clienteIdSeleccionado, todosProyectos]);

    // Manejo de archivo
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setArchivoSeleccionado(e.target.files[0]);
        }
    };

    const onSubmit = async (data: any) => {
        if (!user?.sub) return toast.error("Usuario no identificado");

        try {
            let evidencias: Evidencia[] = [];

            // Subir archivo si existe
            if (archivoSeleccionado) {
                setUploading(true);
                const evidencia = await reclamoService.uploadFile(archivoSeleccionado);
                evidencias.push(evidencia);
                setUploading(false);
            }

            // Armar payload final
            const payload: CreateReclamoDto = {
                descripcion_detallada: data.descripcion_detallada,
                id_proyecto: data.id_proyecto,
                id_area: data.id_area,
                id_usuario_creador: user.sub,
                id_tipo_reclamo: data.id_tipo_reclamo,
                id_prioridad: data.id_prioridad,
                id_criticidad: data.id_criticidad,
                evidencias: evidencias
            };

            await reclamoService.create(payload);
            toast.success("Reclamo registrado exitosamente");
            onSuccess();
        } catch (error) {
            setUploading(false);
            console.error(error);
            toast.error("Error al crear el reclamo");
        }
    };

    return (
        <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="2xl" scrollBehavior="inside">
            <ModalContent>
                {(onClose) => (
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <ModalHeader className="text-brand-navy">Nuevo Reclamo</ModalHeader>
                        <ModalBody className="gap-4">

                            {/* Fila 1: Cliente y Proyecto */}
                            <div className="flex gap-4">
                                <Select
                                    label="Cliente"
                                    placeholder="Selecciona cliente"
                                    variant="bordered"
                                    {...register("id_cliente" as any, { required: true })}
                                >
                                    {clientes.map(c => <SelectItem key={c._id}>{c.razon_social}</SelectItem>)}
                                </Select>

                                <Select
                                    label="Proyecto"
                                    placeholder="Selecciona proyecto"
                                    variant="bordered"
                                    isDisabled={!clienteIdSeleccionado}
                                    {...register("id_proyecto", { required: "Requerido" })}
                                >
                                    {proyectosFiltrados.map(p => <SelectItem key={p._id}>{p.nombre}</SelectItem>)}
                                </Select>
                            </div>

                            {/* Fila 2: Clasificación */}
                            <div className="flex gap-2">
                                <Select label="Tipo" variant="bordered" {...register("id_tipo_reclamo", { required: true })}>
                                    {Object.values(TipoReclamo).map(t => <SelectItem key={t}>{t}</SelectItem>)}
                                </Select>
                                <Select label="Prioridad" variant="bordered" {...register("id_prioridad", { required: true })}>
                                    {Object.values(PrioridadReclamo).map(p => <SelectItem key={p}>{p}</SelectItem>)}
                                </Select>
                                <Select label="Criticidad" variant="bordered" {...register("id_criticidad", { required: true })}>
                                    {Object.values(CriticidadReclamo).map(c => <SelectItem key={c}>{c}</SelectItem>)}
                                </Select>
                            </div>

                            {/* Área de Asignación */}
                            <Select
                                label="Asignar a Área"
                                placeholder="¿Quién debe atenderlo?"
                                variant="bordered"
                                {...register("id_area", { required: true })}
                            >
                                {areas.map(a => <SelectItem key={a._id}>{a.nombre}</SelectItem>)}
                            </Select>

                            {/* Descripción */}
                            <Textarea
                                label="Descripción Detallada"
                                placeholder="Describe el problema..."
                                variant="bordered"
                                minRows={3}
                                {...register("descripcion_detallada", { required: true })}
                            />

                            {/* Subida de Archivo (Input nativo estilizado) */}
                            <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 flex flex-col items-center justify-center bg-gray-50 hover:bg-gray-100 transition cursor-pointer relative">
                                <input
                                    type="file"
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                    onChange={handleFileChange}
                                    accept="image/*,.pdf,.doc,.docx"
                                />
                                {archivoSeleccionado ? (
                                    <div className="flex items-center gap-2 text-brand-teal font-medium">
                                        <FaFile /> {archivoSeleccionado.name}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center text-gray-400">
                                        <FaCloudUploadAlt className="text-3xl mb-1" />
                                        <span className="text-sm">Click para adjuntar evidencia (Opcional)</span>
                                    </div>
                                )}
                            </div>

                        </ModalBody>
                        <ModalFooter>
                            <Button color="danger" variant="light" onPress={onClose}>Cancelar</Button>
                            <Button color="primary" type="submit" isLoading={isSubmitting || uploading} className="bg-brand-navy">
                                Registrar Reclamo
                            </Button>
                        </ModalFooter>
                    </form>
                )}
            </ModalContent>
        </Modal>
    );
}