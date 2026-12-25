import { useContext } from "react";
import { Contexto } from "../context/Contexto.jsx";
import "../styles/conversationList.css";
import { Avatar } from "./Avatar.jsx";
const MOTIVOS = {
  imagen: "📷 Envió una foto",
  video: "🎥 Envió un video",
};

export const ListaConversaciones = () => {
  const {
    conversaciones,
    chatSeleccionado,
    setChatSeleccionado,
    cargarMensajes,
    cambiarIA,
  } = useContext(Contexto);

  const seleccionarChat = (conversacion) => {
    setChatSeleccionado(conversacion);
    cargarMensajes(conversacion.conversacion_id);
  };

  const requierenAtencion = conversaciones.filter((c) => c.requiere_atencion);
  const resto = conversaciones.filter((c) => !c.requiere_atencion);

  const renderConversacion = (conversacion) => {
    const activa =
      chatSeleccionado?.conversacion_id === conversacion.conversacion_id;

    return (
      <div
        key={conversacion.conversacion_id}
        role="button"
        tabIndex={0}
        className={`conversation-item ${
          activa ? "conversation-item-active" : ""
        } ${conversacion.requiere_atencion ? "conversation-item-alert" : ""}`}
        onClick={() => seleccionarChat(conversacion)}
        onKeyDown={(e) => {
          if (e.key === "Enter") seleccionarChat(conversacion);
        }}
      >
   

        
    <Avatar nombre={conversacion.nombre} numero={conversacion.numero} />


        <div className="conversation-info">
          <div className="conversation-header">
          <span className="conversation-number">{conversacion.numero}</span>
          <span className="conversation-name">({conversacion.nombre})</span>
          </div>

          <span className="conversation-ultimo-mensaje">{conversacion.ultimo_mensaje}</span>
        
          {conversacion.requiere_atencion && (
            <span className="conversation-reason">
              {MOTIVOS[conversacion.motivo_atencion] ?? "Requiere atención"}
            </span>
          )}
        </div>

        <label
          className="ia-switch"
          title={conversacion.ia_activa ? "IA activada" : "IA desactivada"}
          onClick={(e) => e.stopPropagation()}
        >
          <input
            type="checkbox"
            checked={!!conversacion.ia_activa}
            onChange={(e) =>
              cambiarIA(conversacion.conversacion_id, e.target.checked)
            }
          />
          <span className="ia-switch-slider" />
          <span className="ia-switch-label">IA</span>
        </label>
      </div>
    );
  };

  return (
    <aside className="conversation-list">
      <header className="conversation-list-header">
        <h2 className="conversation-list--title">Conversaciones</h2>
      </header>

      <div className="conversation-list-items">
        {conversaciones.length === 0 && (
          <p className="conversation-list-empty">
            Todavía no hay conversaciones.
          </p>
        )}

        {requierenAtencion.length > 0 && (
          <>
            <h3 className="conversation-group conversation-group-alert">
              ⚠ Requieren atención ({requierenAtencion.length})
            </h3>
            {requierenAtencion.map(renderConversacion)}

            {resto.length > 0 && (
              <h3 className="conversation-group">Otras conversaciones</h3>
            )}
          </>
        )}

        {resto.map(renderConversacion)}
      </div>
    </aside>
  );
};