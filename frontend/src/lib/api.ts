import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const api = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' },
});

// Attach auth token automatically
api.interceptors.request.use((config) => {
    if (typeof window !== 'undefined') {
        const token = localStorage.getItem('athletica_token');
        if (token) config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle 401 globally — but not on auth routes (login/register)
api.interceptors.response.use(
    (res) => res,
    (error) => {
        const url = error.config?.url || '';
        const isAuthRoute = url.includes('/auth/');
        if (error.response?.status === 401 && !isAuthRoute && typeof window !== 'undefined') {
            localStorage.removeItem('athletica_token');
            localStorage.removeItem('athletica_user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;
