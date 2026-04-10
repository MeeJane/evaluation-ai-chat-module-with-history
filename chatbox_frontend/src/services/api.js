import axios from "axios";

const BASE_URL =
    window.location.hostname === "localhost"
        ? "http://127.0.0.1:8000/api/"   // ✅ FIXED PORT
        : "https://jafawais0330.pythonanywhere.com/api/";

const api = axios.create({
    baseURL: BASE_URL,
    withCredentials: true,              // ✅ VERY IMPORTANT
});

export default api;