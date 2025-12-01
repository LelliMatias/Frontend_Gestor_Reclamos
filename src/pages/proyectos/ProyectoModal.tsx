import { useEffect, useState } from "react";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, Input, Select, SelectItem } from "@nextui-org/react";
import { useForm } from "react-hook-form";
import { proyectoService } from "../../services/proyecto.service";
import { clienteService } from "../../services/cliente.service"; // Reutilizamos el de clientes
import type { CreateProyectoDto, Proyecto, TipoProyecto } from "../../types/proyecto.types";
import type { Cliente } from "../../types/cliente.types";
import { toast } from "sonner";

interface Props {
    isOpen: boolean;
    onOpenChange: () => void;
    proyecto?: Proyecto | null;
    onSuccess: () => void;
}

export default function ProyectoModal({ isOpen, onOpenChange, proyecto, onSuccess }: Props) {
    const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm<CreateProyectoDto>();

    // Estados para los Selects
    const [clientes, setClientes] = useState<Cliente[]>([]);
    const [tipos, setTipos] = useState<TipoProyecto[]>([]);

    // Cargar datos auxiliares al abrir
    useEffect(() => {
        if (isOpen) {
            const fetchData = async () => {
                const [clientesData, tiposData] = await Promise.all([
                    clienteService.getAll(),
                    proyectoService.getTipos()
                ]);
                setClientes(clientesData);
                setTipos(tiposData);
            };
            fetchData();
        }
    }, [isOpen]);

    // Cargar datos del proyecto si es edición
    useEffect(() => {
        if (proyecto) {
            setValue("nombre", proyecto.nombre);
            // HeroUI Select espera strings para las keys
            setValue("id_cliente", proyecto.id_cliente._id);
            setValue("id_tipoProyecto", proyecto.id_tipoProyecto._id);
        } else {
            reset();
        }
    }, [proyecto, isOpen, reset, setValue]);

    const onSubmit = async (data: CreateProyectoDto) => {
        try {
            if (proyecto) {
                await proyectoService.update(proyecto._id, data);
                toast.success("Proyecto actualizado");
            } else {
                await proyectoService.create(data);
                toast.success("Proyecto creado");
            }
            onSuccess();
        } catch (error) {
            console.error(error);
            toast.error("Error al guardar el proyecto");
        }
    };

    return (
        <Modal isOpen={isOpen} onOpenChange={onOpenChange} placement="top-center" backdrop="blur">
            <ModalContent>
                {(onClose) => (
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <ModalHeader className="flex flex-col gap-1 text-brand-navy">
                            {proyecto ? "Editar Proyecto" : "Nuevo Proyecto"}
                        </ModalHeader>
                        <ModalBody>
                            <Input
                                label="Nombre del Proyecto"
                                placeholder="Ej: Migración Cloud 2024"
                                variant="bordered"
                                {...register("nombre", { required: "Requerido" })}
                                isInvalid={!!errors.nombre}
                                errorMessage={errors.nombre?.message}
                            />

                            {/* Selector de Cliente */}
                            <Select
                                items={clientes}
                                label="Cliente"
                                placeholder="Selecciona un cliente"
                                variant="bordered"
                                {...register("id_cliente", { required: "Seleccione un cliente" })}
                                isInvalid={!!errors.id_cliente}
                                errorMessage={errors.id_cliente?.message}
                                // Manejo manual del valor por defecto en edición si es necesario, 
                                // pero register suele manejarlo si coincide el 'key'
                                defaultSelectedKeys={proyecto ? [proyecto.id_cliente._id] : []}
                            >
                                {(cliente) => <SelectItem key={cliente._id}>{cliente.razon_social}</SelectItem>}
                            </Select>

                            {/* Selector de Tipo */}
                            <Select
                                items={tipos}
                                label="Tipo de Proyecto"
                                placeholder="Selecciona el tipo"
                                variant="bordered"
                                {...register("id_tipoProyecto", { required: "Seleccione un tipo" })}
                                isInvalid={!!errors.id_tipoProyecto}
                                errorMessage={errors.id_tipoProyecto?.message}
                                defaultSelectedKeys={proyecto ? [proyecto.id_tipoProyecto._id] : []}
                            >
                                {(tipo) => <SelectItem key={tipo._id}>{tipo.nombre}</SelectItem>}
                            </Select>

                        </ModalBody>
                        <ModalFooter>
                            <Button color="danger" variant="flat" onPress={onClose}>
                                Cancelar
                            </Button>
                            <Button color="primary" type="submit" isLoading={isSubmitting} className="bg-brand-navy">
                                Guardar
                            </Button>
                        </ModalFooter>
                    </form>
                )}
            </ModalContent>
        </Modal>
    );
}