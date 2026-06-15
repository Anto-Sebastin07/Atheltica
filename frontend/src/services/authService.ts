import api from '@/lib/api';

export interface LoginData { email: string; password: string; }
export interface RegisterData { name: string; email: string; password: string; role: string; location?: string; }

export const authService = {
    async login(data: LoginData) {
        const params = new URLSearchParams();
        params.append('username', data.email);
        params.append('password', data.password);
        const res = await api.post('/auth/login', params, {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        });
        return res.data;
    },

    async register(data: RegisterData) {
        const res = await api.post('/auth/register', data, {
            headers: { 'Content-Type': 'application/json' },
        });
        return res.data;
    },

    async getMe() {
        const res = await api.get('/users/me');
        return res.data;
    },

    logout() {
        localStorage.removeItem('athletica_token');
        localStorage.removeItem('athletica_user');
    }
};
