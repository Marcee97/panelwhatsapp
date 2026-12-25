import { Fragment, useContext, useEffect, useRef, useState } from "react";
import { Contexto } from "../context/Contexto.jsx";
import "../styles/itemconversacion.css";
import { Avatar } from "./Avatar.jsx";
const NOMBRES = {
  ia: "IA",
  empleado: "Vos",
  cliente: "Cliente",
};
const MOTIVO_TEXTO = {
  imagen: "una foto",
  video: "un video",
  audio: "un audio",
};
function formatearHora(fecha) {
  const d = new Date(fecha);
  if (!fecha || isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function claveDia(fecha) {
  const d = new Date(fecha);
  if (!fecha || isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-CA");
}

function etiquetaDia(fecha) {
  const d = new Date(fecha);
  const hoy = new Date();
  const ayer = new Date();
  ayer.setDate(hoy.getDate() - 1);

  if (claveDia(d) === claveDia(hoy)) return "Hoy";
  if (claveDia(d) === claveDia(ayer)) return "Ayer";
  return d.toLocaleDateString("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function textoDeError(err) {
  if (err.message === "VIDEO_PESADO")
    return "El video pesa más de 16 MB incluso comprimido. Grabá uno más corto.";
  if (err.message === "FOTO_PESADA") return "La foto pesa más de 5 MB.";

  const detalle = err.response?.data?.error;
  if (typeof detalle === "string") return detalle;
  return detalle?.message ?? err.message ?? "No se pudo enviar.";
}

export const ItemConversacion = () => {
  const {
    conversaciones,
    setChatSeleccionado,
    marcarAtendida,
    chatSeleccionado,
    mensajes,
    enviarMensaje,
    enviarMedia,
    enviarAudio,
  } = useContext(Contexto);

  const mensajesRef = useRef(null);
  const fotoRef = useRef(null);
  const videoRef = useRef(null);
  const galeriaRef = useRef(null);

  const [texto, setTexto] = useState("");
  const [error, setError] = useState("");
  const [adjunto, setAdjunto] = useState(null);
  const [vistaPrevia, setVistaPrevia] = useState("");
  const [progreso, setProgreso] = useState(0);
  const [enviando, setEnviando] = useState(false);
const [grabando, setGrabando] = useState(false);
const [segundos, setSegundos] = useState(0);
const grabadorRef = useRef(null);
const trozosRef = useRef([]);
const descartarRef = useRef(false);

useEffect(() => {
  if (!grabando) return;
  setSegundos(0);
  const t = setInterval(() => setSegundos((s) => s + 1), 1000);
  return () => clearInterval(t);
}, [grabando]);

const empezarGrabacion = async () => {
  try {
    setError("");
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const grabador = new MediaRecorder(stream);
    trozosRef.current = [];
    descartarRef.current = false;

    grabador.ondataavailable = (e) => {
      if (e.data.size > 0) trozosRef.current.push(e.data);
    };
    grabador.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      if (descartarRef.current) return;

      const blob = new Blob(trozosRef.current, { type: grabador.mimeType });
      try {
        setEnviando(true);
        await enviarAudio(blob);
      } catch (err) {
        console.error("Error al enviar audio:", err);
        setError(textoDeError(err));
      } finally {
        setEnviando(false);
      }
    };

    grabador.start();
    grabadorRef.current = grabador;
    setGrabando(true);
  } catch {
    setError("No se pudo acceder al micrófono. Revisá el permiso del navegador.");
  }
};

const terminarGrabacion = (descartar) => {
  descartarRef.current = descartar;
  grabadorRef.current?.stop();
  setGrabando(false);
};
  const conversacionActual = conversaciones.find(
    (c) => c.conversacion_id === chatSeleccionado?.conversacion_id,
  );
  useEffect(() => {
    const contenedor = mensajesRef.current;
    if (contenedor) {
      contenedor.scrollTop = contenedor.scrollHeight;
    }
  }, [mensajes, chatSeleccionado]);

  // vista previa del archivo elegido
  useEffect(() => {
    if (!adjunto) {
      setVistaPrevia("");
      return;
    }
    const url = URL.createObjectURL(adjunto);
    setVistaPrevia(url);
    return () => URL.revokeObjectURL(url);
  }, [adjunto]);

  // al cambiar de chat se descarta el adjunto pendiente
  useEffect(() => {
    setAdjunto(null);
    setError("");
     if (grabadorRef.current?.state === "recording") terminarGrabacion(true);
  }, [chatSeleccionado?.conversacion_id]);

  const elegirArchivo = (e) => {
    const archivo = e.target.files?.[0];
    if (archivo) {
      setAdjunto(archivo);
      setError("");
    }
    e.target.value = ""; // permite volver a elegir el mismo archivo
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (enviando) return;

    // con archivo adjunto: el texto es el pie de foto
    if (adjunto) {
      try {
        setError("");
        setEnviando(true);
        setProgreso(0);
        await enviarMedia(adjunto, texto.trim(), setProgreso);
        setAdjunto(null);
        setTexto("");
      } catch (err) {
        console.error("Error al enviar archivo:", err);
        setError(textoDeError(err));
      } finally {
        setEnviando(false);
      }
      return;
    }

    if (!texto.trim()) return;

    try {
      setError("");
      await enviarMensaje(texto);
      setTexto("");
    } catch (err) {
      console.error(
        "Error al enviar:",
        err.response?.status,
        err.response?.data ?? err,
      );
      setError(textoDeError(err));
    }
  };

  if (!chatSeleccionado) {
    return (
      <section className="chat-window chat-window-empty">
        <p>Seleccioná una conversación para comenzar.</p>
      </section>
    );
  }

  return (
    <section className="chat-window">
      <header className="chat-header">
        <button
          type="button"
          className="chat-back"
          onClick={() => setChatSeleccionado(null)}
          title="Volver"
        >
          ←
        </button>
        <Avatar nombre={chatSeleccionado.nombre} numero={chatSeleccionado.numero} />
<h2>{chatSeleccionado.nombre || chatSeleccionado.numero}</h2>
<p className="chat-header__numero">{chatSeleccionado.numero}</p>
      </header>
      {conversacionActual?.requiere_atencion && (
        <div className="chat-alert">
          <span>
            ⚠ El cliente envió{" "}
            {MOTIVO_TEXTO[conversacionActual.motivo_atencion] ?? "un archivo"}.
            La IA está pausada.
          </span>
          <button
            type="button"
            onClick={() => marcarAtendida(chatSeleccionado.conversacion_id)}
          >
            Marcar como atendido
          </button>
        </div>
      )}
      <div className="chat-messages" ref={mensajesRef}>
        {mensajes.map((mensaje, i) => {
          const nuevoDia =
            i === 0 ||
            claveDia(mensaje.fecha) !== claveDia(mensajes[i - 1].fecha);

          return (
            <Fragment key={mensaje.id}>
              {nuevoDia && (
                <div className="chat-day">
                  <span>{etiquetaDia(mensaje.fecha)}</span>
                </div>
              )}

              <div className={`message message-${mensaje.remitente}`}>
                <p className="message-sender">
                  {NOMBRES[mensaje.remitente] ?? "Cliente"}
                </p>

                {mensaje.media_url && mensaje.tipo === "image" && (
                  <img
                    className="message-media"
                    src={mensaje.media_url}
                    alt="Foto"
                  />
                )}
                {mensaje.media_url && mensaje.tipo === "video" && (
                  <video
                    className="message-media"
                    src={mensaje.media_url}
                    controls
                    preload="metadata"
                  />
                )}
                {mensaje.media_url && mensaje.tipo === "audio" && (
                  <audio
                    className="message-audio"
                    src={mensaje.media_url}
                    controls
                    preload="metadata"
                  />
                )}
                {mensaje.direccion === "entrante" &&
                  !mensaje.media_url &&
                  ["image", "video", "audio"].includes(mensaje.tipo) && (
                    <p className="message-pending">
                      {mensaje.error_detalle
                        ? "⚠ No se pudo cargar el archivo"
                        : "⏳ Cargando archivo…"}
                    </p>
                  )}
                {mensaje.contenido && (
                  <p className="message-content">{mensaje.contenido}</p>
                )}

                <span className="message-time">
                  {formatearHora(mensaje.fecha)}
                </span>
              </div>
            </Fragment>
          );
        })}
      </div>

      {error && <p className="chat-error">{error}</p>}

      {adjunto && (
        <div className="chat-preview">
          {adjunto.type.startsWith("video/") ? (
            <video src={vistaPrevia} controls preload="metadata" />
          ) : (
            <img src={vistaPrevia} alt="Vista previa" />
          )}

          {enviando ? (
            <div className="chat-progress-box">
              <div className="chat-progress">
                <div style={{ width: `${progreso}%` }} />
              </div>
              <span>
                {progreso < 100
                  ? `Subiendo ${progreso}%`
                  : "Procesando y enviando…"}
              </span>
            </div>
          ) : (
            <button
              type="button"
              className="chat-preview-cancel"
              onClick={() => setAdjunto(null)}
              title="Quitar"
            >
              ✕
            </button>
          )}
        </div>
      )}

      <form className="chat-input" onSubmit={handleSubmit}>
        <button
          type="button"
          className="chat-attach"
          title="Sacar foto"
          disabled={enviando}
          onClick={() => fotoRef.current?.click()}
        >
          📷
        </button>
        <button
          type="button"
          className="chat-attach"
          title="Grabar video"
          disabled={enviando}
          onClick={() => videoRef.current?.click()}
        >
          🎥
        </button>
        <button
          type="button"
          className="chat-attach"
          title="Elegir de la galería"
          disabled={enviando}
          onClick={() => galeriaRef.current?.click()}
        >
          📎
        </button>

        <input
          type="text"
          placeholder={
            adjunto ? "Agregá un texto (opcional)" : "Escribí un mensaje"
          }
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          disabled={enviando}
        />
        {grabando ? (
  <>
    <button type="button" className="chat-attach" title="Descartar"
      onClick={() => terminarGrabacion(true)}>🗑</button>
    <span className="chat-rec">● {segundos}s</span>
    <button type="button" className="chat-attach" title="Enviar audio"
      onClick={() => terminarGrabacion(false)}>⏹</button>
  </>
) : (
  <button type="button" className="chat-attach" title="Grabar audio"
    disabled={enviando || !!adjunto} onClick={empezarGrabacion}>🎤</button>
)}
        <button
          type="submit"
          disabled={enviando || (!adjunto && !texto.trim())}
        >
          {enviando ? "Enviando…" : "Enviar"}
        </button>

        <input
          ref={fotoRef}
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          onChange={elegirArchivo}
        />
        <input
          ref={videoRef}
          type="file"
          accept="video/*"
          capture="environment"
          hidden
          onChange={elegirArchivo}
        />
        <input
          ref={galeriaRef}
          type="file"
          accept="image/*,video/*"
          hidden
          onChange={elegirArchivo}
        />
      </form>
    </section>
  );
};
