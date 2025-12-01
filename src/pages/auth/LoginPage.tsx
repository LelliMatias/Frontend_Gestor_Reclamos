import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { Input, Button, Card, CardBody, CardHeader } from "@nextui-org/react";
import { toast } from "sonner"; // Para alertas bonitas
import type { LoginAuthDto } from "../../types/auth.types";
import { authService } from "../../services/auth.service";

// Iconos para los inputs (Opcional, se ve mejor)
import { FaEnvelope, FaLock } from "react-icons/fa";
import { AiFillEye, AiFillEyeInvisible } from "react-icons/ai";

export default function LoginPage() {
    const navigate = useNavigate();
    const [isVisible, setIsVisible] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    // Configuración del formulario
    const { register, handleSubmit, formState: { errors } } = useForm<LoginAuthDto>();

    const toggleVisibility = () => setIsVisible(!isVisible);

    const onSubmit = async (data: LoginAuthDto) => {
        setIsLoading(true);
        try {
            await authService.login(data);
            toast.success("¡Bienvenido a ResolvIT!");
            navigate("/dashboard"); // Redirigir al dashboard (lo crearemos luego)
        } catch (error: any) {
            console.error(error);
            // Mensaje de error amigable
            const msg = error.response?.status === 401
                ? "Credenciales incorrectas"
                : "Error de conexión con el servidor";
            toast.error(msg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-dark to-brand-navy p-4">
            {/* Círculos decorativos de fondo (Estilo moderno) */}
            <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-brand-teal/20 rounded-full blur-[100px]" />
            <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-brand-primary/20 rounded-full blur-[100px]" />

            <Card className="w-full max-w-md shadow-2xl bg-white/95 backdrop-blur-md">
                <CardHeader className="flex flex-col gap-3 items-center justify-center pt-10 pb-4">
                    {/* Logo de la empresa */}
                    <div className="bg-brand-dark p-3 rounded-xl shadow-lg mb-2">
                        {/* Ajusta el width según necesites */}
                        <img src="/logo-resolvit.png" alt="ResolvIT Logo" className="w-40 object-contain" />
                    </div>
                    <p className="text-gray-500 text-sm font-medium">Gestión Inteligente de Reclamos</p>
                </CardHeader>

                <CardBody className="px-8 pb-10">
                    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">

                        {/* Input Email */}
                        <Input
                            {...register("email", {
                                required: "El email es requerido",
                                pattern: {
                                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                    message: "Email inválido"
                                }
                            })}
                            startContent={<FaEnvelope className="text-default-400 pointer-events-none" />}
                            label="Correo Electrónico"
                            placeholder="admin@empresa.com"
                            variant="bordered"
                            color={errors.email ? "danger" : "primary"}
                            errorMessage={errors.email?.message}
                            isInvalid={!!errors.email}
                        />

                        {/* Input Password */}
                        <Input
                            {...register("password", { required: "La contraseña es requerida" })}
                            startContent={<FaLock className="text-default-400 pointer-events-none" />}
                            endContent={
                                <button className="focus:outline-none" type="button" onClick={toggleVisibility}>
                                    {isVisible ? (
                                        <AiFillEyeInvisible className="text-2xl text-default-400 pointer-events-none" />
                                    ) : (
                                        <AiFillEye className="text-2xl text-default-400 pointer-events-none" />
                                    )}
                                </button>
                            }
                            label="Contraseña"
                            placeholder="Ingrese su contraseña"
                            type={isVisible ? "text" : "password"}
                            variant="bordered"
                            color={errors.password ? "danger" : "primary"}
                            errorMessage={errors.password?.message}
                            isInvalid={!!errors.password}
                        />

                        {/* Botón de Login */}
                        <Button
                            type="submit"
                            color="primary"
                            size="lg"
                            className="mt-2 font-semibold shadow-lg shadow-brand-navy/40 bg-brand-navy text-white hover:bg-brand-navy/90"
                            isLoading={isLoading}
                        >
                            {isLoading ? "Iniciando sesión..." : "Ingresar al Sistema"}
                        </Button>

                    </form>
                </CardBody>
            </Card>
        </div>
    );
}