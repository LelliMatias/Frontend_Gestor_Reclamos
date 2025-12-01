// src/pages/usuarios/UsuariosPage.tsx
import { useEffect, useState } from "react";
import {
    Table, TableHeader, TableColumn, TableBody, TableRow, TableCell,
    Button, User, Chip, Tooltip, useDisclosure
} from "@nextui-org/react";
import { FaPlus, FaEdit, FaTrash, FaUsers } from "react-icons/fa";
import { usuarioService } from "../../services/usuario.service";
import type { Usuario } from "../../types/usuario.types";
import { toast } from "sonner";
import UsuarioModal from "./UsuarioModal";

const columns = [
    { name: "USUARIO", uid: "nombre" },
    { name: "ROL", uid: "rol" },
    { name: "ÁREA", uid: "area" },
    { name: "ESTADO", uid: "status" },
    { name: "ACCIONES", uid: "actions" },
];

export default function UsuariosPage() {
    const [usuarios, setUsuarios] = useState<Usuario[]>([]);
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const [selectedUser, setSelectedUser] = useState<Usuario | null>(null);

    const cargarUsuarios = async () => {
        try {
            const data = await usuarioService.getAll();
            setUsuarios(data);
        } catch (error) {
            toast.error("Error cargando usuarios");
        }
    };

    useEffect(() => { cargarUsuarios(); }, []);

    const handleEdit = (user: Usuario) => {
        setSelectedUser(user);
        onOpen();
    };

    const handleDelete = async (id: string) => {
        if (!confirm("¿Estás seguro de eliminar este usuario?")) return;
        try {
            await usuarioService.delete(id);
            toast.success("Usuario eliminado");
            cargarUsuarios();
        } catch (error) {
            toast.error("No se pudo eliminar");
        }
    };

    const handleCreate = () => {
        setSelectedUser(null);
        onOpen();
    };

    const renderCell = (user: Usuario, columnKey: React.Key) => {
        switch (columnKey) {
            case "nombre":
                return (
                    <User
                        avatarProps={{ radius: "lg", src: "" }}
                        description={user.email}
                        name={user.nombre}
                    >
                        {user.email}
                    </User>
                );
            case "rol":
                return (
                    <Chip className="capitalize" color={user.rol === 'ADMIN' ? "warning" : "primary"} size="sm" variant="flat">
                        {user.rol}
                    </Chip>
                );
            case "area":
                return (
                    <div className="flex flex-col">
                        <p className="text-bold text-sm capitalize">{user.id_area?.nombre || 'Sin Área'}</p>
                    </div>
                );
            case "status":
                return (
                    <Chip className="capitalize" color="success" size="sm" variant="dot">
                        Activo
                    </Chip>
                );
            case "actions":
                return (
                    <div className="relative flex items-center gap-2">
                        <Tooltip content="Editar">
                            <span className="text-lg text-default-400 cursor-pointer active:opacity-50" onClick={() => handleEdit(user)}>
                                <FaEdit />
                            </span>
                        </Tooltip>
                        <Tooltip color="danger" content="Eliminar">
                            <span className="text-lg text-danger cursor-pointer active:opacity-50" onClick={() => handleDelete(user._id)}>
                                <FaTrash />
                            </span>
                        </Tooltip>
                    </div>
                );
            default:
                return <div>{String(user[columnKey as keyof Usuario])}</div>;
        }
    };

    return (
        <div className="flex flex-col gap-4 animate-in fade-in">
            <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="flex items-center gap-2">
                    <FaUsers className="text-brand-navy text-xl" />
                    <h1 className="text-xl font-bold text-brand-navy">Gestión de Usuarios</h1>
                </div>
                <Button onPress={handleCreate} color="primary" endContent={<FaPlus />} className="bg-brand-teal font-semibold shadow-lg shadow-brand-teal/20">
                    Nuevo Usuario
                </Button>
            </div>

            <Table aria-label="Tabla de usuarios" classNames={{ wrapper: "shadow-sm border border-gray-100" }}>
                <TableHeader columns={columns}>
                    {(column) => (
                        <TableColumn key={column.uid} align={column.uid === "actions" ? "center" : "start"}>
                            {column.name}
                        </TableColumn>
                    )}
                </TableHeader>
                <TableBody items={usuarios}>
                    {(item) => (
                        <TableRow key={item._id}>
                            {(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}
                        </TableRow>
                    )}
                </TableBody>
            </Table>

            <UsuarioModal
                isOpen={isOpen}
                onOpenChange={onOpenChange}
                usuario={selectedUser}
                onSuccess={() => { cargarUsuarios(); onOpenChange(); }}
            />
        </div>
    );
}