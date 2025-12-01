import type { Cliente } from "./cliente.types";

export interface TipoProyecto {
    _id: string;
    nombre: string;
    descripcion?: string;
}

export interface Proyecto {
    _id: string;
    nombre: string;
    id_cliente: Cliente; // El backend devuelve el objeto poblado
    id_tipoProyecto: TipoProyecto; // El backend devuelve el objeto poblado
    createdAt: string;
}

export interface CreateProyectoDto {
    nombre: string;
    id_cliente: string;      // Enviamos solo el ID
    id_tipoProyecto: string; // Enviamos solo el ID
}