export interface HistorialReclamo {
    _id: string;
    accion: string;
    fechaHora: string;
    id_reclamo: string;
    id_usuario_accion: {
        _id: string;
        nombre: string;
        email: string;
    };
}