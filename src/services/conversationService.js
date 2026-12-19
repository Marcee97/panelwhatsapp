import api from "./api";

export const obtenerConversaciones = async () => {
    const respuesta = await api.get("/messages/conversations");

    return respuesta.data;
};

export const obtenerMensajesConversacion = async (id) => {
    const respuesta = await api.get(`/messages/conversations/${id}`);

    return respuesta.data;
};
export const enviarMensajeConversacion = async (conversacionId, mensaje) => {
    const respuesta = await api.post("/messages/send", {
        conversacion_id: conversacionId,
        mensaje,
    });

    return respuesta.data;
};
export const cambiarIAConversacion = async (id, iaActiva) => {
    const respuesta = await api.patch(`/messages/conversations/${id}/ia`, {
        ia_activa: iaActiva,
    });

    return respuesta.data;
};

export const enviarMediaConversacion = async (conversacionId, tipo, url, caption) => {
    const respuesta = await api.post("/messages/send-media", {
        conversacion_id: conversacionId,
        tipo,
        url,
        caption,
    });

    return respuesta.data;
};

export const marcarAtendidaConversacion = async (id) => {
    const respuesta = await api.patch(`/messages/conversations/${id}/atendida`);
    return respuesta.data;
};