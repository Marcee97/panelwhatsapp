import './App.css'
import { ItemConversacion } from './components/ItemConversacion';
import { ListaConversaciones } from './components/ListaConversaciones'
import { ContextoProvider } from "./context/Contexto";

export const App = () => {

  console.log("APP SE ESTÁ EJECUTANDO");
 

    return (
        <ContextoProvider>
         <main className="contenedor-principal">
    <div className="panel-conversaciones">
        <ListaConversaciones />
    </div>

    <div className="panel-chat">
        <ItemConversacion />
    </div>
</main>
        </ContextoProvider>
    );
}