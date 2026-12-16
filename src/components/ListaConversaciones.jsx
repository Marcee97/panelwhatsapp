import { useContext } from "react";
import { Contexto } from "../context/Contexto.jsx";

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

  return (
    <aside className="conversation-list">
      <header className="conversation-list-header">
        <h2>Conversaciones</h2>
      </header>

      <div className="conversation-list-items">
        {conversaciones.length === 0 && (
          <p className="conversation-list-empty">
            Todavía no hay conversaciones.
          </p>
        )}

        {conversaciones.map((conversacion) => {
          const activa =
            chatSeleccionado?.conversacion_id === conversacion.conversacion_id;

          return (
            <div
              key={conversacion.conversacion_id}
              role="button"
              tabIndex={0}
              className={`conversation-item ${
                activa ? "conversation-item-active" : ""
              }`}
              onClick={() => seleccionarChat(conversacion)}
              onKeyDown={(e) => {
                if (e.key === "Enter") seleccionarChat(conversacion);
              }}
            >
              <span className="conversation-avatar">👤</span>
              <span className="conversation-number">{conversacion.numero}</span>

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
        })}
      </div>
    </aside>
  );
};