import { useEffect, useState } from "react";
import { Button, Textarea, Avatar, ScrollShadow } from "@nextui-org/react";
import { FaPaperPlane } from "react-icons/fa";
import type { ComentarioInterno } from "../../../types/comentario.types";
import { comentarioService } from "../../../services/comentario.service";
import { useAuthStore } from "../../../store/authStore";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { toast } from "sonner";

interface Props {
    idReclamo: string;
}

export default function ComentariosSection({ idReclamo }: Props) {
    const { user } = useAuthStore();
    const [comentarios, setComentarios] = useState<ComentarioInterno[]>([]);
    const [nuevoTexto, setNuevoTexto] = useState("");
    const [enviando, setEnviando] = useState(false);

    const cargarComentarios = async () => {
        try {
            const data = await comentarioService.getByReclamo(idReclamo);
            setComentarios(data); // El servicio ya los devuelve ordenados por fecha descendente o ascendente según tu backend
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        cargarComentarios();
        // Opcional: Podrías poner un setInterval aquí para polling simple
    }, [idReclamo]);

    const handleEnviar = async () => {
        if (!nuevoTexto.trim()) return;
        setEnviando(true);
        try {
            await comentarioService.create({
                texto: nuevoTexto,
                id_reclamo: idReclamo,
                id_usuario_autor: user?.sub || ""
            });
            setNuevoTexto("");
            await cargarComentarios();
            toast.success("Comentario agregado");
        } catch (error) {
            toast.error("Error al enviar comentario");
        } finally {
            setEnviando(false);
        }
    };

    return (
        <div className="flex flex-col h-full">
            <h3 className="text-lg font-bold text-brand-navy mb-4 px-1">Bitácora Interna</h3>

            {/* Lista de Mensajes */}
            <ScrollShadow className="flex-1 flex flex-col gap-4 p-2 max-h-[500px] overflow-y-auto mb-4">
                {comentarios.length === 0 ? (
                    <div className="text-center text-gray-400 py-10">No hay comentarios internos aún.</div>
                ) : (
                    comentarios.map((c) => (
                        <div key={c._id} className={`flex gap-3 ${c.id_usuario_autor._id === user?.sub ? 'flex-row-reverse' : ''}`}>
                            <Avatar name={c.id_usuario_autor.nombre} size="sm" />
                            <div className={`p-3 rounded-xl max-w-[80%] text-sm ${c.id_usuario_autor._id === user?.sub
                                ? 'bg-brand-primary text-white rounded-tr-none'
                                : 'bg-gray-100 text-gray-800 rounded-tl-none'
                                }`}>
                                <p>{c.texto}</p>
                                <span className={`text-[10px] block mt-1 text-right ${c.id_usuario_autor._id === user?.sub ? 'text-blue-100' : 'text-gray-400'}`}>
                                    {formatDistanceToNow(new Date(c.fechaHora), { addSuffix: true, locale: es })}
                                </span>
                            </div>
                        </div>
                    ))
                )}
            </ScrollShadow>

            {/* Input */}
            <div className="flex gap-2 items-end">
                <Textarea
                    placeholder="Escribe una nota interna..."
                    minRows={1}
                    maxRows={3}
                    value={nuevoTexto}
                    onValueChange={setNuevoTexto}
                    variant="bordered"
                    className="flex-1"
                />
                <Button
                    isIconOnly
                    color="primary"
                    className="bg-brand-navy mb-0.5"
                    isLoading={enviando}
                    onPress={handleEnviar}
                >
                    <FaPaperPlane />
                </Button>
            </div>
        </div>
    );
}