import { useEffect, useState } from "react";
import {
    Table, TableHeader, TableColumn, TableBody, TableRow, TableCell,
    Button, Input, User, Chip, Tooltip, useDisclosure
} from "@nextui-org/react";
import { FaPlus, FaSearch, FaEdit, FaTrash, FaBuilding } from "react-icons/fa";
import { clienteService } from "../../services/cliente.service";
import type { Cliente } from "../../types/cliente.types";
import { toast } from "sonner";
import ClienteModal from "./ClienteModal";

const columns = [
    { name: "CLIENTE", uid: "razon_social" },
    { name: "CUIT", uid: "cuit" },
    { name: "CONTACTO", uid: "contacto" },
    { name: "ESTADO", uid: "status" }, // Placeholder visual
    { name: "ACCIONES", uid: "actions" },
];

export default function ClientesPage() {
    const [clientes, setClientes] = useState<Cliente[]>([]);
    const [filterValue, setFilterValue] = useState("");
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const [selectedCliente, setSelectedCliente] = useState<Cliente | null>(null);

    useEffect(() => {
        cargarClientes();
    }, []);

    const cargarClientes = async () => {
        try {
            const data = await clienteService.getAll();
            setClientes(data);
        } catch (error) {
            toast.error("Error al cargar clientes");
        }
    };

    const handleEdit = (cliente: Cliente) => {
        setSelectedCliente(cliente);
        onOpen();
    };

    const handleDelete = async (id: string) => {
        if (!confirm("¿Estás seguro de eliminar este cliente?")) return;
        try {
            await clienteService.delete(id);
            toast.success("Cliente eliminado");
            cargarClientes();
        } catch (error) {
            toast.error("No se pudo eliminar el cliente");
        }
    };

    const handleCreate = () => {
        setSelectedCliente(null);
        onOpen();
    };

    const handleSaveSuccess = () => {
        cargarClientes();
        onOpenChange(); // Cerrar modal
    };

    // Filtrado simple en el cliente
    const filteredItems = clientes.filter((item) =>
        item.razon_social.toLowerCase().includes(filterValue.toLowerCase())
    );

    const renderCell = (item: Cliente, columnKey: React.Key) => {
        switch (columnKey) {
            case "razon_social":
                return (
                    <User
                        avatarProps={{ radius: "lg", src: "" }} // Podríamos poner logo de empresa si tuvieramos
                        description={item.email}
                        name={item.razon_social}
                    >
                        {item.email}
                    </User>
                );
            case "cuit":
                return (
                    <div className="flex flex-col">
                        <p className="text-bold text-sm capitalize">{item.cuit}</p>
                    </div>
                );
            case "contacto":
                return (
                    <div className="flex flex-col">
                        <p className="text-bold text-sm capitalize text-default-400">{item.contacto}</p>
                    </div>
                );
            case "status":
                return (
                    <Chip className="capitalize" color="success" size="sm" variant="flat">
                        Activo
                    </Chip>
                );
            case "actions":
                return (
                    <div className="relative flex items-center gap-2">
                        <Tooltip content="Editar usuario">
                            <span className="text-lg text-default-400 cursor-pointer active:opacity-50" onClick={() => handleEdit(item)}>
                                <FaEdit />
                            </span>
                        </Tooltip>
                        <Tooltip color="danger" content="Eliminar usuario">
                            <span className="text-lg text-danger cursor-pointer active:opacity-50" onClick={() => handleDelete(item._id)}>
                                <FaTrash />
                            </span>
                        </Tooltip>
                    </div>
                );
            default:
                return <div>{String(item[columnKey as keyof Cliente])}</div>;
        }
    };

    return (
        <div className="flex flex-col gap-4">
            <div className="flex justify-between items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="flex items-center gap-2 w-full sm:max-w-md">
                    <FaBuilding className="text-brand-navy text-xl mr-2" />
                    <h1 className="text-xl font-bold text-brand-navy">Clientes</h1>
                    <div className="h-6 w-px bg-gray-300 mx-2"></div>
                    <Input
                        isClearable
                        className="w-full"
                        placeholder="Buscar por nombre..."
                        startContent={<FaSearch className="text-default-300" />}
                        value={filterValue}
                        onClear={() => setFilterValue("")}
                        onValueChange={setFilterValue}
                        size="sm"
                        variant="faded"
                    />
                </div>
                <Button
                    onPress={handleCreate}
                    color="primary"
                    endContent={<FaPlus />}
                    className="bg-brand-teal font-semibold shadow-md shadow-brand-teal/20"
                >
                    Nuevo Cliente
                </Button>
            </div>

            <Table aria-label="Tabla de clientes" selectionMode="none" classNames={{ wrapper: "shadow-sm border border-gray-100" }}>
                <TableHeader columns={columns}>
                    {(column) => (
                        <TableColumn key={column.uid} align={column.uid === "actions" ? "center" : "start"}>
                            {column.name}
                        </TableColumn>
                    )}
                </TableHeader>
                <TableBody items={filteredItems} emptyContent={"No se encontraron clientes"}>
                    {(item) => (
                        <TableRow key={item._id}>
                            {(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}
                        </TableRow>
                    )}
                </TableBody>
            </Table>

            <ClienteModal
                isOpen={isOpen}
                onOpenChange={onOpenChange}
                cliente={selectedCliente}
                onSuccess={handleSaveSuccess}
            />
        </div>
    );
}