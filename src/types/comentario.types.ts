export interface ComentarioInterno {
    _id: string;
    texto: string;
    fechaHora: string;
    id_usuario_autor: {
        _id: string;
        nombre: string;
        email: string;
    };
}

export interface CreateComentarioDto {
    texto: string;
    id_reclamo: string;
    id_usuario_autor: string;
}