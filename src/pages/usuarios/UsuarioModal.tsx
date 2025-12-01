// src/pages/usuarios/UsuarioModal.tsx
import { useEffect, useState } from "react";
import {
    Modal, ModalContent, ModalHeader, ModalBody, ModalFooter,
    Button, Input, Select, SelectItem
} from "@nextui-org/react";
import { useForm, Controller } from "react-hook-form"; // Importamos Controller
import { usuarioService } from "../../services/usuario.service";
import { areaService, type Area } from "../../services/area.service";
import { type Usuario, type CreateUsuarioDto, RolUsuario } from "../../types/usuario.types";
import { toast } from "sonner";

interface Props {
    isOpen: boolean;
    onOpenChange: () => void;
    usuario?: Usuario | null;
    onSuccess: () => void;
}

export default function UsuarioModal({ isOpen, onOpenChange, usuario, onSuccess }: Props) {
    const { register, handleSubmit, reset, setValue, control, formState: { errors, isSubmitting } } = useForm<CreateUsuarioDto>();
    const [areas, setAreas] = useState<Area[]>([]);

    // Cargar áreas al abrir el modal
    useEffect(() => {
        if (isOpen) {
            areaService.getAll().then(setAreas).catch(() => toast.error("Error cargando áreas"));
        }
    }, [isOpen]);

    // Rellenar formulario si es edición
    useEffect(() => {
        if (usuario) {
            setValue("nombre", usuario.nombre);
            setValue("email", usuario.email);
            setValue("rol", usuario.rol);
            if (usuario.id_area) setValue("id_area", usuario.id_area._id);
        } else {
            reset();
        }
    }, [usuario, isOpen, reset, setValue]);

    const onSubmit = async (data: CreateUsuarioDto) => {
        try {
            if (usuario) {
                // En edición, si la password está vacía, no la enviamos
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                const { password, ...rest } = data;
                const payload = data.password ? data : rest;

                await usuarioService.update(usuario._id, payload);
                toast.success("Usuario actualizado");
            } else {
                await usuarioService.create(data);
                toast.success("Usuario creado");
            }
            onSuccess();
        } catch (error) {
            console.error(error);
            toast.error("Error al guardar usuario");
        }
    };

    return (
        <Modal isOpen={isOpen} onOpenChange={onOpenChange} placement="top-center" backdrop="blur">
            <ModalContent>
                {(onClose) => (
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <ModalHeader className="flex flex-col gap-1 text-brand-navy">
                            {usuario ? "Editar Usuario" : "Nuevo Usuario"}
                        </ModalHeader>
                        <ModalBody>
                            <Input
                                label="Nombre Completo"
                                placeholder="Ej: Juan Perez"
                                variant="bordered"
                                {...register("nombre", { required: "Requerido" })}
                                isInvalid={!!errors.nombre}
                                errorMessage={errors.nombre?.message}
                            />

                            <Input
                                label="Email"
                                placeholder="juan@empresa.com"
                                variant="bordered"
                                {...register("email", {
                                    required: "Requerido",
                                    pattern: { value: /^\S+@\S+$/i, message: "Email inválido" }
                                })}
                                isInvalid={!!errors.email}
                                errorMessage={errors.email?.message}
                            />

                            {!usuario && (
                                <Input
                                    label="Contraseña"
                                    placeholder="********"
                                    type="password"
                                    variant="bordered"
                                    {...register("password", { required: "Requerido para nuevos usuarios", minLength: { value: 6, message: "Mínimo 6 caracteres" } })}
                                    isInvalid={!!errors.password}
                                    errorMessage={errors.password?.message}
                                />
                            )}

                            <div className="flex gap-2">
                                {/* Selector de Rol con Controller */}
                                <Controller
                                    name="rol"
                                    control={control}
                                    rules={{ required: "El rol es requerido" }}
                                    render={({ field }) => (
                                        <Select
                                            label="Rol"
                                            variant="bordered"
                                            placeholder="Selecciona rol"
                                            selectedKeys={field.value ? [field.value] : []}
                                            onChange={(e) => field.onChange(e.target.value)}
                                            isInvalid={!!errors.rol}
                                            errorMessage={errors.rol?.message}
                                        >
                                            {Object.values(RolUsuario).map((rol) => (
                                                <SelectItem key={rol} value={rol}>{rol}</SelectItem>
                                            ))}
                                        </Select>
                                    )}
                                />

                                {/* Selector de Área con Controller */}
                                <Controller
                                    name="id_area"
                                    control={control}
                                    rules={{ required: "El área es requerida" }}
                                    render={({ field }) => (
                                        <Select
                                            label="Área"
                                            variant="bordered"
                                            placeholder="Selecciona área"
                                            selectedKeys={field.value ? [field.value] : []}
                                            onChange={(e) => field.onChange(e.target.value)}
                                            isInvalid={!!errors.id_area}
                                            errorMessage={errors.id_area?.message}
                                        >
                                            {areas.map((area) => (
                                                <SelectItem key={area._id} value={area._id}>{area.nombre}</SelectItem>
                                            ))}
                                        </Select>
                                    )}
                                />
                            </div>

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