export interface Cliente {
    _id: string;
    razon_social: string;
    contacto: string;
    cuit: string;
    email: string;
    createdAt: string;
    id_historial_estado?: string | { _id: string; estado: any };
}

export interface CreateClienteDto {
    razon_social: string;
    contacto: string;
    cuit: string;
    email: string;
    id_historial_estado: string;
}