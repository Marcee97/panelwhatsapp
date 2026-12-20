import { subirArchivo, subirAudio } from "../services/CloudinaryService.js";

import { io } from "socket.io-client";
import { API_URL } from "../services/api.js";
import { createContext, useState, useEffect, useRef } from "react";
import {
  obtenerConversaciones,
  obtenerMensajesConversacion,
  enviarMensajeConversacion,
  cambiarIAConversacion,
  enviarMediaConversacion,
  marcarAtendidaConversacion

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
// siempre apunta al chat abierto, para que el socket no use un valor viejo
const chatIdRef = useRef(null);

useEffect(() => {
  chatIdRef.current = chatSeleccionado?.conversacion_id ?? null;
}, [chatSeleccionado]);

useEffect(() => {
  const socket = io(API_URL);

  const refrescar = (datos) => {
    cargarConversaciones();

    const abierto = chatIdRef.current;
    if (abierto && (!datos?.conversacionId || datos.conversacionId === abierto)) {
      cargarMensajes(abierto);
    }
  };

  socket.on("panel:actualizar", refrescar);

  // al conectar y al reconectar: ponerse al día con lo que se perdió
  socket.on("connect", () => refrescar());

  // al volver a la pestaña (celu desbloqueado, cambio de app)
  const alVolver = () => {
    if (document.visibilityState === "visible") refrescar();
  };
  document.addEventListener("visibilitychange", alVolver);

  return () => {
    document.removeEventListener("visibilitychange", alVolver);
    socket.disconnect();
  };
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
const enviarAudio = async (blob) => {
  if (!chatSeleccionado) return;

  const id = chatSeleccionado.conversacion_id;
  const url = await subirAudio(blob);

  await enviarMediaConversacion(id, "audio", url, "");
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
const marcarAtendida = async (conversacion_id) => {
  // se actualiza al instante en pantalla
  setConversaciones((prev) =>
    prev.map((c) =>
      c.conversacion_id === conversacion_id
        ? { ...c, requiere_atencion: false, motivo_atencion: null }
        : c
    )
  );

  try {
    await marcarAtendidaConversacion(conversacion_id);
  } catch (error) {
    console.error("Error al marcar como atendida:", error);
    cargarConversaciones(); // si falló, se vuelve a pedir el estado real
  }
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
        marcarAtendida,
        enviarAudio,
      }}
    >
      {children}
    </Contexto.Provider>
  );
};
