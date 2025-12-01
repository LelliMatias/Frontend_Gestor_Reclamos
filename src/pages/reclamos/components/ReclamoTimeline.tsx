import type { HistorialReclamo } from "../../../types/historial.types";
import { Card, CardBody, Avatar } from "@nextui-org/react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import type { Area } from "../../../services/area.service";

interface Props {
    historial: HistorialReclamo[];
    areas: Area[]; // Recibimos las áreas para traducir
}

export default function ReclamoTimeline({ historial, areas }: Props) {
    if (!historial || historial.length === 0) return <p className="text-gray-400 text-sm">No hay historial.</p>;

    // Función para embellecer el texto del historial
    const formatAccion = (texto: string) => {
        // Si el texto contiene un ID de mongo (24 caracteres hex), intentamos buscarlo en áreas
        const idMatch = texto.match(/[a-f\d]{24}/i);
        if (idMatch) {
            const idEncontrado = idMatch[0];
            const areaEncontrada = areas.find(a => a._id === idEncontrado);
            if (areaEncontrada) {
                return texto.replace(idEncontrado, areaEncontrada.nombre);
            }
        }
        return texto;
    };

    return (
        <div className="flex flex-col gap-4 pl-4 border-l-2 border-gray-200">
            {historial.map((item) => (
                <div key={item._id} className="relative pl-6">
                    <div className="absolute -left-[21px] top-0 bg-white border-2 border-brand-teal rounded-full p-1">
                        <div className="w-2 h-2 bg-brand-teal rounded-full" />
                    </div>

                    <Card className="bg-gray-50 border border-gray-100 shadow-none">
                        <CardBody className="py-3 px-4">
                            <div className="flex justify-between items-start mb-1">
                                <span className="text-xs text-gray-400 font-medium uppercase">
                                    {format(new Date(item.fechaHora), "dd MMM yyyy, HH:mm", { locale: es })}
                                </span>
                            </div>
                            {/* Usamos la función formateadora */}
                            <p className="text-sm text-gray-700 font-medium mb-2">{formatAccion(item.accion)}</p>

                            <div className="flex items-center gap-2">
                                <Avatar name={item.id_usuario_accion?.nombre} size="sm" />
                                <span className="text-xs text-gray-500">
                                    {item.id_usuario_accion?.nombre || 'Sistema'}
                                </span>
                            </div>
                        </CardBody>
                    </Card>
                </div>
            ))}
        </div>
    );
}