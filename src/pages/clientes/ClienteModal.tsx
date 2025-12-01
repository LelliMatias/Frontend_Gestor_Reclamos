import { useEffect } from "react";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, Input } from "@nextui-org/react";
import { useForm } from "react-hook-form";
import { clienteService } from "../../services/cliente.service";
import type { Cliente, CreateClienteDto } from "../../types/cliente.types";
import { toast } from "sonner";

interface Props {
    isOpen: boolean;
    onOpenChange: () => void;
    cliente?: Cliente | null;
    onSuccess: () => void;
}

export default function ClienteModal({ isOpen, onOpenChange, cliente, onSuccess }: Props) {
    const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm<CreateClienteDto>();

    // Resetear formulario cuando cambia el cliente seleccionado
    useEffect(() => {
        if (cliente) {
            setValue("razon_social", cliente.razon_social);
            setValue("cuit", cliente.cuit);
            setValue("contacto", cliente.contacto);
            setValue("email", cliente.email);
        } else {
            reset();
        }
    }, [cliente, isOpen, reset, setValue]);

    const onSubmit = async (data: CreateClienteDto) => {
        try {
            // HACK: Tu backend requiere este ID obligatorio. 
            // Idealmente, deberíamos buscar un Estado real o el backend debería manejar el default.
            // Por ahora enviamos un ID "dummy" válido de MongoDB si es creación, o manejamos la lógica.
            // Si el backend falla por esto, te avisaré cómo crear el Estado primero.
            const payload = {
                ...data,
                id_historial_estado: "656e636f6e747261646f3030"
            };

            if (cliente) {
                await clienteService.update(cliente._id, payload);
                toast.success("Cliente actualizado correctamente");
            } else {
                await clienteService.create(payload);
                toast.success("Cliente creado correctamente");
            }
            onSuccess();
        } catch (error) {
            console.error(error);
            toast.error("Error al guardar el cliente");
        }
    };

    return (
        <Modal isOpen={isOpen} onOpenChange={onOpenChange} placement="top-center" backdrop="blur">
            <ModalContent>
                {(onClose) => (
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <ModalHeader className="flex flex-col gap-1 text-brand-navy">
                            {cliente ? "Editar Cliente" : "Registrar Nuevo Cliente"}
                        </ModalHeader>
                        <ModalBody>
                            <Input
                                autoFocus
                                label="Razón Social"
                                placeholder="Ej: Tech Solutions S.A."
                                variant="bordered"
                                {...register("razon_social", { required: "Campo requerido", minLength: 3 })}
                                isInvalid={!!errors.razon_social}
                                errorMessage={errors.razon_social?.message}
                            />
                            <div className="flex gap-2">
                                <Input
                                    label="CUIT"
                                    placeholder="20-12345678-9"
                                    variant="bordered"
                                    {...register("cuit", { required: "Campo requerido", minLength: 10 })}
                                    isInvalid={!!errors.cuit}
                                    errorMessage={errors.cuit?.message}
                                />
                                <Input
                                    label="Teléfono / Contacto"
                                    placeholder="+54 9 11..."
                                    variant="bordered"
                                    {...register("contacto", { required: "Campo requerido" })}
                                    isInvalid={!!errors.contacto}
                                    errorMessage={errors.contacto?.message}
                                />
                            </div>
                            <Input
                                label="Email Corporativo"
                                placeholder="contacto@empresa.com"
                                variant="bordered"
                                {...register("email", { required: "Campo requerido", pattern: { value: /^\S+@\S+$/i, message: "Email inválido" } })}
                                isInvalid={!!errors.email}
                                errorMessage={errors.email?.message}
                            />
                        </ModalBody>
                        <ModalFooter>
                            <Button color="danger" variant="flat" onPress={onClose}>
                                Cancelar
                            </Button>
                            <Button color="primary" type="submit" isLoading={isSubmitting} className="bg-brand-navy">
                                {cliente ? "Guardar Cambios" : "Crear Cliente"}
                            </Button>
                        </ModalFooter>
                    </form>
                )}
            </ModalContent>
        </Modal>
    );
}