import axios from 'axios'

const api = axios.create({
    baseURL: 'http://localhost:4000/api/',
    withCredentials: true,
})

// Adiciona o token a todas as requests
api.interceptors.request.use(config => {
    const access = sessionStorage.getItem('access');
    if (access) {
        config.headers['Authorization'] = `Bearer ${access}`;
    }
    return config;
});

// Interceptor para refresh token automático
api.interceptors.response.use(
    response => response,
    async error => {
        const originalRequest = error.config;

        // 🔹 não tenta refresh se já for login ou refresh
        if (
            originalRequest.url.includes("/auth/login") ||
            originalRequest.url.includes("/auth/token/refresh")
        ) {
            return Promise.reject(error);
        }

        // 🔹 só tenta refresh se for 401
        if (error.response?.status !== 401 || originalRequest._retry) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        try {
            const res = await api.post("/auth/token/refresh", {});
            const newAccess = res.data.access;
            sessionStorage.setItem("access", newAccess);
            originalRequest.headers["Authorization"] = `Bearer ${newAccess}`;
            return api(originalRequest);
        } catch (err) {
            sessionStorage.clear();
            window.location.href = "/login";
            return Promise.reject(err);
        }
    }
);


export default api