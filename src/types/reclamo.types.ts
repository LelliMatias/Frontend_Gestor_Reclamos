import type { Cliente } from "./cliente.types";
import type { Proyecto } from "./proyecto.types";

// 1. Definimos el objeto de valores reales (JavaScript)
export const TipoReclamo = {
    ERROR: 'ERROR',
    MEJORA: 'MEJORA',
    NUEVA_FUNCIONALIDAD: 'NUEVA_FUNCIONALIDAD'
} as const;

// 2. Extraemos el TIPO de esos valores (TypeScript)
export type TipoReclamo = typeof TipoReclamo[keyof typeof TipoReclamo];


export const PrioridadReclamo = {
    BAJA: 'BAJA',
    MEDIA: 'MEDIA',
    ALTA: 'ALTA',
    URGENTE: 'URGENTE'
} as const;

export type PrioridadReclamo = typeof PrioridadReclamo[keyof typeof PrioridadReclamo];


export const CriticidadReclamo = {
    MENOR: 'MENOR',
    MAYOR: 'MAYOR',
    BLOQUEANTE: 'BLOQUEANTE'
} as const;

export type CriticidadReclamo = typeof CriticidadReclamo[keyof typeof CriticidadReclamo];


export const EstadoReclamo = {
    NUEVO: 'NUEVO',
    ASIGNADO: 'ASIGNADO',
    EN_PROCESO: 'EN_PROCESO',
    RESUELTO: 'RESUELTO',
    CERRADO: 'CERRADO',
    CANCELADO: 'CANCELADO'
} as const;

export type EstadoReclamo = typeof EstadoReclamo[keyof typeof EstadoReclamo];

export interface Evidencia {
    nombre_archivo: string;
    url: string;
    mimetype: string;
}

export interface Reclamo {
    resumen_resolucion: any;
    _id: string;
    descripcion_detallada: string;
    id_proyecto: Proyecto; // Poblado
    id_cliente?: Cliente; // Ojo: A veces viene dentro del proyecto, pero el form lo necesita separado
    id_area: { _id: string; nombre: string }; // Poblado
    id_usuario_asignado?: { _id: string; nombre: string };
    id_tipo_reclamo: TipoReclamo;
    id_prioridad: PrioridadReclamo;
    id_criticidad: CriticidadReclamo;
    id_estado_reclamo: EstadoReclamo;
    evidencias: Evidencia[];
    createdAt: string;
}

export interface CreateReclamoDto {
    descripcion_detallada: string;
    id_proyecto: string;
    id_area: string;
    id_usuario_creador: string; // Lo sacamos del AuthStore
    id_tipo_reclamo: TipoReclamo;
    id_prioridad: PrioridadReclamo;
    id_criticidad: CriticidadReclamo;
    evidencias?: Evidencia[];
}