import axios from "axios";

const api = axios.create({
    baseURL: "https://apiwhatsapp-pmjx.onrender.com",
});

export default api;