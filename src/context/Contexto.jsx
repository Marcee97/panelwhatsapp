import { subirArchivo } from "../services/CloudinaryService.js";

import { createContext, useState, useEffect } from "react";
import {
  obtenerConversaciones,
  obtenerMensajesConversacion,
  enviarMensajeConversacion,
  cambiarIAConversacion,
  enviarMediaConversacion,
} from "../services/conversationService.js";
export const Contexto = createContext();

export const ContextoProvider = ({ children }) => {
  const [conversaciones, setConversaciones] = useState([]);
  const [chatSeleccionado, setChatSeleccionado] = useState(null);
  const [mensajes, setMensajes] = useState([]);

  const cargarConversaciones = async () => {
    try {
      const data = await obtenerConversaciones();
      setConversaciones(data.conversaciones);
    } catch (error) {
      console.error("Error al cargar conversaciones:", error);
    }
  };

  const cargarMensajes = async (conversacion_id) => {
    try {
      const data = await obtenerMensajesConversacion(conversacion_id);
  console.log("Mensajes cargados:", data.mensajes);
      setMensajes(data.mensajes);

    } catch (error) {
      console.error("Error al cargar mensajes de la conversación:", error);
    }
  };

  useEffect(() => {
    cargarConversaciones();
  }, []);

const enviarMensaje = async (contenido) => {
  if (!chatSeleccionado) return;

  const id = chatSeleccionado.conversacion_id;
  await enviarMensajeConversacion(id, contenido);
  await cargarMensajes(id);

  setConversaciones((prev) =>
    prev.map((c) =>
      c.conversacion_id === id ? { ...c, ia_activa: false } : c
    )
  );
};

const enviarMedia = async (archivo, caption, onProgreso) => {
  if (!chatSeleccionado) return;

  const id = chatSeleccionado.conversacion_id;
  const { tipo, url, bytes } = await subirArchivo(archivo, onProgreso);

  // límites de WhatsApp una vez comprimido
  if (tipo === "video" && bytes > 16 * 1024 * 1024) throw new Error("VIDEO_PESADO");
  if (tipo === "image" && bytes > 5 * 1024 * 1024) throw new Error("FOTO_PESADA");

  await enviarMediaConversacion(id, tipo, url, caption);
  await cargarMensajes(id);

  setConversaciones((prev) =>
    prev.map((c) =>
      c.conversacion_id === id ? { ...c, ia_activa: false } : c
    )
  );
};
const cambiarIA = async (conversacion_id, iaActiva) => {
  // se actualiza al instante en pantalla
  setConversaciones((prev) =>
    prev.map((c) =>
      c.conversacion_id === conversacion_id ? { ...c, ia_activa: iaActiva } : c
    )
  );

  try {
    await cambiarIAConversacion(conversacion_id, iaActiva);
  } catch (error) {
    console.error("Error al cambiar la IA:", error);
    // si falló, vuelve al valor anterior
    setConversaciones((prev) =>
      prev.map((c) =>
        c.conversacion_id === conversacion_id ? { ...c, ia_activa: !iaActiva } : c
      )
    );
  }
};
console.log("conversaciones en contexto", conversaciones)
  return (
    <Contexto.Provider
      value={{
        conversaciones,
        setConversaciones,
        cargarConversaciones,
        chatSeleccionado,
        setChatSeleccionado,
        mensajes,
        setMensajes,
        cargarMensajes,
        enviarMensaje,
        cambiarIA,
        enviarMedia,
      }}
    >
      {children}
    </Contexto.Provider>
  );
};
