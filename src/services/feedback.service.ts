import api from '../config/api';

export interface CreateFeedbackDto {
    id_reclamo: string;
    calificacion: number;
    comentario: string;
}

export const feedbackService = {
    enviar: async (data: CreateFeedbackDto) => {
        // Nota: Este endpoint debe ser público en el backend (sin AuthGuard)
        const response = await api.post('/feedback-cliente', data);
        return response.data;
    }
};