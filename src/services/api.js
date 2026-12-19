import axios from "axios";

export const API_URL = "https://apiwhatsapp-pmjx.onrender.com";

const api = axios.create({
    baseURL: API_URL,
});

export default api;