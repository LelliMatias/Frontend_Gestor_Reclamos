import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardBody, CardHeader, Button, Textarea } from "@nextui-org/react";
import { FaStar } from "react-icons/fa";
import { toast } from "sonner";
import { feedbackService } from "../../services/feedback.service";
import { reclamoService } from "../../services/reclamo.service"; // Para validar que el reclamo existe
import type { Reclamo } from "../../types/reclamo.types";

export default function FeedbackPage() {
    const { idReclamo } = useParams();
    const navigate = useNavigate();

    const [reclamo, setReclamo] = useState<Reclamo | null>(null);
    const [calificacion, setCalificacion] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [comentario, setComentario] = useState("");
    const [loading, setLoading] = useState(true);
    const [enviando, setEnviando] = useState(false);
    const [enviado, setEnviado] = useState(false);

    // 1. Validar que el reclamo existe al entrar
    useEffect(() => {
        const verificarReclamo = async () => {
            if (!idReclamo) return;
            try {
                // Nota: Esto requiere que el endpoint GET /reclamos/:id sea público o maneje tokens temporales.
                // Para el MVP, asumiremos que es público o fallará si aplicaste GlobalGuard.
                const data = await reclamoService.getById(idReclamo);
                if (data.id_estado_reclamo !== 'CERRADO' && data.id_estado_reclamo !== 'RESUELTO') {
                    toast.error("Este reclamo aún está en curso y no se puede calificar.");
                    return;
                }
                setReclamo(data);
            } catch (error) {
                console.error(error);
                toast.error("El enlace no es válido o el reclamo no existe");
            } finally {
                setLoading(false);
            }
        };
        verificarReclamo();
    }, [idReclamo]);

    const handleSubmit = async () => {
        if (calificacion === 0) return toast.error("Por favor selecciona una calificación");
        if (!idReclamo) return;

        setEnviando(true);
        try {
            await feedbackService.enviar({
                id_reclamo: idReclamo,
                calificacion,
                comentario
            });
            setEnviado(true);
            toast.success("¡Gracias por tu opinión!");
        } catch (error) {
            toast.error("Ocurrió un error al enviar el feedback");
        } finally {
            setEnviando(false);
        }
    };

    if (loading) return <div className="h-screen flex items-center justify-center">Cargando...</div>;

    if (!reclamo && !loading) {
        return (
            <div className="h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
                <h1 className="text-2xl font-bold text-gray-400 mb-2">Enlace Inválido</h1>
                <p className="text-gray-500">No pudimos encontrar el reclamo solicitado.</p>
                <Button className="mt-4" variant="light" onPress={() => navigate('/login')}>Ir al inicio</Button>
            </div>
        );
    }

    if (enviado) {
        return (
            <div className="h-screen flex flex-col items-center justify-center bg-brand-navy p-4 text-white text-center">
                <div className="bg-white/10 p-6 rounded-full mb-6 animate-bounce">
                    <FaStar className="text-5xl text-yellow-400" />
                </div>
                <h1 className="text-3xl font-bold mb-2">¡Gracias por tu Feedback!</h1>
                <p className="text-gray-300 max-w-md">
                    Tu opinión nos ayuda a mejorar continuamente nuestros servicios. Ya puedes cerrar esta pestaña.
                </p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="absolute top-0 left-0 w-full h-64 bg-brand-navy z-0" />

            <Card className="w-full max-w-lg z-10 shadow-2xl">
                <CardHeader className="flex flex-col items-center pb-0 pt-8 px-8 text-center">
                    <img src="/logo-resolvit.png" alt="ResolvIT" className="h-12 mb-4 invert brightness-0 opacity-80" style={{ filter: 'invert(0)' }} /> {/* Ajusta el logo si es necesario */}
                    <h2 className="text-xl font-bold text-brand-navy">Encuesta de Satisfacción</h2>
                    <p className="text-sm text-gray-500 mt-2">
                        Sobre el reclamo: <span className="font-medium text-brand-teal">#{reclamo?._id.slice(-6).toUpperCase()}</span>
                    </p>
                    <p className="text-xs text-gray-400 mt-1">{reclamo?.descripcion_detallada}</p>
                </CardHeader>

                <CardBody className="flex flex-col gap-8 p-8">

                    {/* Selector de Estrellas */}
                    <div className="flex flex-col items-center gap-3">
                        <p className="font-medium text-gray-700">¿Cómo calificarías nuestra atención?</p>
                        <div className="flex gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    className="focus:outline-none transition-transform hover:scale-110"
                                    onMouseEnter={() => setHoverRating(star)}
                                    onMouseLeave={() => setHoverRating(0)}
                                    onClick={() => setCalificacion(star)}
                                >
                                    <FaStar
                                        className={`text-4xl transition-colors ${star <= (hoverRating || calificacion) ? "text-yellow-400" : "text-gray-200"
                                            }`}
                                    />
                                </button>
                            ))}
                        </div>
                        <p className="text-sm text-brand-primary font-medium h-5">
                            {calificacion === 1 && "Muy Mala"}
                            {calificacion === 2 && "Mala"}
                            {calificacion === 3 && "Regular"}
                            {calificacion === 4 && "Buena"}
                            {calificacion === 5 && "Excelente"}
                        </p>
                    </div>

                    {/* Comentario */}
                    <Textarea
                        label="Comentario (Opcional)"
                        placeholder="¿Algo más que quieras decirnos?"
                        variant="bordered"
                        value={comentario}
                        onValueChange={setComentario}
                        minRows={3}
                    />

                    <Button
                        color="primary"
                        size="lg"
                        className="bg-brand-navy font-semibold shadow-lg"
                        isLoading={enviando}
                        onPress={handleSubmit}
                        isDisabled={calificacion === 0}
                    >
                        Enviar Calificación
                    </Button>

                </CardBody>
            </Card>
        </div>
    );
}