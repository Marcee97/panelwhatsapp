import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import {App} from './App.jsx'
console.log("MAIN.JSX SE ESTÁ EJECUTANDO");
console.log("ROOT:", document.getElementById("root"));
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
