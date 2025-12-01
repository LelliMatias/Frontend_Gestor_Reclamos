import { useEffect, useState } from "react";
import {
    Table, TableHeader, TableColumn, TableBody, TableRow, TableCell,
    Button, Input, Chip, Tooltip, useDisclosure, User
} from "@nextui-org/react";
import { FaPlus, FaSearch, FaEdit, FaTrash, FaProjectDiagram } from "react-icons/fa";
import { proyectoService } from "../../services/proyecto.service";
import type { Proyecto } from "../../types/proyecto.types";
import { toast } from "sonner";
import ProyectoModal from "./ProyectoModal";

const columns = [
    { name: "PROYECTO", uid: "nombre" },
    { name: "CLIENTE", uid: "cliente" },
    { name: "TIPO", uid: "tipo" },
    { name: "FECHA ALTA", uid: "fecha" },
    { name: "ACCIONES", uid: "actions" },
];

export default function ProyectosPage() {
    const [proyectos, setProyectos] = useState<Proyecto[]>([]);
    const [filterValue, setFilterValue] = useState("");
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const [selectedItem, setSelectedItem] = useState<Proyecto | null>(null);

    useEffect(() => {
        cargarProyectos();
    }, []);

    const cargarProyectos = async () => {
        try {
            const data = await proyectoService.getAll();
            setProyectos(data);
        } catch (error) {
            toast.error("Error al cargar proyectos");
        }
    };

    const handleEdit = (proyecto: Proyecto) => {
        setSelectedItem(proyecto);
        onOpen();
    };

    const handleDelete = async (id: string) => {
        if (!confirm("¿Eliminar este proyecto?")) return;
        try {
            await proyectoService.delete(id);
            toast.success("Proyecto eliminado");
            cargarProyectos();
        } catch (error) {
            toast.error("No se pudo eliminar");
        }
    };

    const handleCreate = () => {
        setSelectedItem(null);
        onOpen();
    };

    const filteredItems = proyectos.filter((item) =>
        item.nombre.toLowerCase().includes(filterValue.toLowerCase()) ||
        item.id_cliente.razon_social.toLowerCase().includes(filterValue.toLowerCase())
    );

    const renderCell = (item: Proyecto, columnKey: React.Key) => {
        switch (columnKey) {
            case "nombre":
                return <span className="font-bold text-brand-navy">{item.nombre}</span>;
            case "cliente":
                return (
                    <User
                        name={item.id_cliente.razon_social}
                        description={item.id_cliente.email}
                        avatarProps={{ radius: "sm", size: "sm", className: "hidden" }} // Ocultamos avatar si no tenemos
                    />
                );
            case "tipo":
                return (
                    <Chip size="sm" variant="dot" color="primary" className="border-none">
                        {item.id_tipoProyecto.nombre}
                    </Chip>
                );
            case "fecha":
                return <span className="text-sm text-gray-500">{new Date(item.createdAt).toLocaleDateString()}</span>;
            case "actions":
                return (
                    <div className="flex gap-2">
                        <Tooltip content="Editar">
                            <span className="text-lg text-default-400 cursor-pointer active:opacity-50" onClick={() => handleEdit(item)}>
                                <FaEdit />
                            </span>
                        </Tooltip>
                        <Tooltip color="danger" content="Eliminar">
                            <span className="text-lg text-danger cursor-pointer active:opacity-50" onClick={() => handleDelete(item._id)}>
                                <FaTrash />
                            </span>
                        </Tooltip>
                    </div>
                );
            default:
                return <div>{String(item[columnKey as keyof Proyecto])}</div>;
        }
    };

    return (
        <div className="flex flex-col gap-4">
            {/* Header de la sección */}
            <div className="flex justify-between items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="flex items-center gap-2 w-full sm:max-w-md">
                    <FaProjectDiagram className="text-brand-navy text-xl mr-2" />
                    <h1 className="text-xl font-bold text-brand-navy">Proyectos</h1>
                    <div className="h-6 w-px bg-gray-300 mx-2"></div>
                    <Input
                        isClearable
                        className="w-full"
                        placeholder="Buscar proyecto o cliente..."
                        startContent={<FaSearch className="text-default-300" />}
                        value={filterValue}
                        onClear={() => setFilterValue("")}
                        onValueChange={setFilterValue}
                        size="sm"
                        variant="faded"
                    />
                </div>
                <Button onPress={handleCreate} color="primary" endContent={<FaPlus />} className="bg-brand-teal font-semibold">
                    Nuevo Proyecto
                </Button>
            </div>

            <Table aria-label="Tabla de proyectos">
                <TableHeader columns={columns}>
                    {(column) => (
                        <TableColumn key={column.uid} align={column.uid === "actions" ? "center" : "start"}>
                            {column.name}
                        </TableColumn>
                    )}
                </TableHeader>
                <TableBody items={filteredItems} emptyContent={"No hay proyectos registrados"}>
                    {(item) => (
                        <TableRow key={item._id}>
                            {(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}
                        </TableRow>
                    )}
                </TableBody>
            </Table>

            <ProyectoModal
                isOpen={isOpen}
                onOpenChange={onOpenChange}
                proyecto={selectedItem}
                onSuccess={() => { cargarProyectos(); onOpenChange(); }}
            />
        </div>
    );
}