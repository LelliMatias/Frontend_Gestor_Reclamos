import { useEffect, useState } from "react";
import {
    Table, TableHeader, TableColumn, TableBody, TableRow, TableCell,
    Button, Select, SelectItem, Input, Chip, Card, CardBody
} from "@nextui-org/react";
import { useForm, Controller } from "react-hook-form";
import { FaFileDownload, FaFilter, FaSearch, FaEraser } from "react-icons/fa";
import { reporteService } from "../../services/reporte.service";
import { areaService, type Area } from "../../services/area.service";
import { type Reclamo, EstadoReclamo, PrioridadReclamo, TipoReclamo } from "../../types/reclamo.types";
import type { ReporteFilters } from "../../types/reporte.types";
import { toast } from "sonner";

const columns = [
    { name: "FECHA", uid: "createdAt" },
    { name: "ASUNTO", uid: "descripcion" },
    { name: "CLIENTE / PROYECTO", uid: "contexto" },
    { name: "ÁREA", uid: "area" },
    { name: "TIPO", uid: "tipo" },
    { name: "PRIORIDAD", uid: "prioridad" },
    { name: "ESTADO", uid: "estado" },
];

export default function ReportesPage() {
    const [reclamos, setReclamos] = useState<Reclamo[]>([]);
    const [areas, setAreas] = useState<Area[]>([]);
    const [loading, setLoading] = useState(false);

    // Hook form
    const { register, handleSubmit, reset, watch, control } = useForm<ReporteFilters>();

    // Cargar áreas
    useEffect(() => {
        areaService.getAll().then(setAreas).catch(console.error);
    }, []);

    const buscarDatos = async (filtros: ReporteFilters) => {
        setLoading(true);
        try {
            const filtrosLimpios = Object.fromEntries(
                Object.entries(filtros).filter(([_, v]) => v !== '')
            );

            const data = await reporteService.getReporteFiltrado(filtrosLimpios);
            setReclamos(data);
            if (data.length === 0) toast.info("No se encontraron resultados");
        } catch (error) {
            toast.error("Error al generar el reporte");
        } finally {
            setLoading(false);
        }
    };

    // Carga inicial
    useEffect(() => {
        buscarDatos({});
    }, []);

    const handleExportar = async () => {
        try {
            const filtros = watch();
            const filtrosLimpios = Object.fromEntries(Object.entries(filtros).filter(([_, v]) => v !== ''));

            await reporteService.exportarReporte(filtrosLimpios);
            toast.success("Reporte descargado correctamente");
        } catch (error) {
            toast.error("Error al exportar");
        }
    };

    return (
        <div className="flex flex-col gap-6 animate-in fade-in">
            <div className="flex flex-col gap-2">
                <h1 className="text-2xl font-bold text-brand-navy flex items-center gap-2">
                    <FaSearch className="text-brand-teal" /> Reportes Avanzados
                </h1>
                <p className="text-gray-500">Genera listados personalizados y expórtalos.</p>
            </div>

            {/* Filtros */}
            <Card className="shadow-sm border border-gray-100 bg-white">
                <CardBody>
                    <form onSubmit={handleSubmit(buscarDatos)} className="flex flex-col gap-4">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

                            <Input type="date" label="Desde" variant="bordered" {...register("fecha_inicio")} />
                            <Input type="date" label="Hasta" variant="bordered" {...register("fecha_fin")} />

                            <Controller
                                name="id_estado_reclamo"
                                control={control}
                                render={({ field }) => (
                                    <Select
                                        label="Estado"
                                        variant="bordered"
                                        placeholder="Todos"
                                        selectedKeys={field.value ? [field.value] : []}
                                        onChange={(e) => field.onChange(e.target.value)}
                                    >
                                        {Object.values(EstadoReclamo).map((e) => (
                                            <SelectItem key={e} value={e}>{e}</SelectItem>
                                        ))}
                                    </Select>
                                )}
                            />

                            <Controller
                                name="id_prioridad"
                                control={control}
                                render={({ field }) => (
                                    <Select
                                        label="Prioridad"
                                        variant="bordered"
                                        placeholder="Todas"
                                        selectedKeys={field.value ? [field.value] : []}
                                        onChange={(e) => field.onChange(e.target.value)}
                                    >
                                        {Object.values(PrioridadReclamo).map((p) => (
                                            <SelectItem key={p} value={p}>{p}</SelectItem>
                                        ))}
                                    </Select>
                                )}
                            />

                            <Controller
                                name="id_tipo_reclamo"
                                control={control}
                                render={({ field }) => (
                                    <Select
                                        label="Tipo"
                                        variant="bordered"
                                        placeholder="Todos"
                                        selectedKeys={field.value ? [field.value] : []}
                                        onChange={(e) => field.onChange(e.target.value)}
                                    >
                                        {Object.values(TipoReclamo).map((t) => (
                                            <SelectItem key={t} value={t}>{t}</SelectItem>
                                        ))}
                                    </Select>
                                )}
                            />

                            <Controller
                                name="id_area"
                                control={control}
                                render={({ field }) => (
                                    <Select
                                        label="Área"
                                        variant="bordered"
                                        placeholder="Todas"
                                        selectedKeys={field.value ? [field.value] : []}
                                        onChange={(e) => field.onChange(e.target.value)}
                                    >
                                        {areas.map((a) => (
                                            <SelectItem key={a._id} value={a._id}>{a.nombre}</SelectItem>
                                        ))}
                                    </Select>
                                )}
                            />
                        </div>

                        <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
                            <Button
                                type="button"
                                variant="flat"
                                onPress={() => { reset(); buscarDatos({}); }}
                                startContent={<FaEraser />}
                            >
                                Limpiar
                            </Button>
                            <Button
                                type="submit"
                                color="primary"
                                className="bg-brand-navy"
                                isLoading={loading}
                                startContent={<FaFilter />}
                            >
                                Generar Reporte
                            </Button>
                            <Button
                                type="button"
                                color="success"
                                className="text-white bg-green-600"
                                isDisabled={reclamos.length === 0}
                                onPress={handleExportar}
                                startContent={<FaFileDownload />}
                            >
                                Exportar CSV
                            </Button>
                        </div>
                    </form>
                </CardBody>
            </Card>

            {/* Tabla */}
            <Table aria-label="Tabla reporte" classNames={{ wrapper: "shadow-sm border border-gray-100" }}>
                <TableHeader columns={columns}>
                    {(column) => <TableColumn key={column.uid}>{column.name}</TableColumn>}
                </TableHeader>
                <TableBody items={reclamos} emptyContent="No hay datos">
                    {(item) => (
                        <TableRow key={item._id}>
                            <TableCell>{new Date(item.createdAt).toLocaleDateString()}</TableCell>
                            <TableCell>
                                <div className="max-w-xs truncate" title={item.descripcion_detallada}>
                                    {item.descripcion_detallada}
                                </div>
                            </TableCell>
                            <TableCell>
                                <div className="flex flex-col">
                                    <span className="font-bold text-xs">{item.id_proyecto?.id_cliente?.razon_social || 'S/C'}</span>
                                    <span className="text-tiny text-gray-500">{item.id_proyecto?.nombre}</span>
                                </div>
                            </TableCell>
                            <TableCell>{item.id_area?.nombre}</TableCell>
                            <TableCell><Chip size="sm" variant="flat">{item.id_tipo_reclamo}</Chip></TableCell>
                            <TableCell>
                                <Chip size="sm" color={item.id_prioridad === 'URGENTE' ? 'danger' : 'default'} variant="dot" className="border-none">
                                    {item.id_prioridad}
                                </Chip>
                            </TableCell>
                            <TableCell>
                                <Chip size="sm" color="primary" className="text-white">
                                    {item.id_estado_reclamo}
                                </Chip>
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    );
}