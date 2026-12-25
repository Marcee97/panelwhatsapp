import "../styles/avatar.css";

const iniciales = (nombre = "") =>
  nombre
    .split(/\s+/)
    .map((palabra) => palabra.match(/\p{L}/u)?.[0]) // ignora emojis y símbolos
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

const colorDe = (numero = "") => {
  const suma = [...String(numero)].reduce((h, c) => h * 31 + c.charCodeAt(0), 0);
  return `hsl(${suma % 360}, 55%, 40%)`;
};

export const Avatar = ({ nombre, numero }) => (
  <span className="avatar" style={{ background: colorDe(numero) }} aria-hidden="true">
    {iniciales(nombre ?? "") || "👤"}
  </span>
);