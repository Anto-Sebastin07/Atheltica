'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService } from '@/services/authService';

interface User {
    user_id: string;
    name: string;
    email: string;
    role: string;
    location?: string;
    profile_photo?: string;
    banner_image?: string;
    bio?: string;
    club?: string;
    website?: string;
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (data: any) => Promise<void>;
    logout: () => void;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const storedToken = localStorage.getItem('athletica_token');
        if (storedToken) {
            setToken(storedToken);
            authService.getMe()
                .then(setUser)
                .catch(() => logout())
                .finally(() => setIsLoading(false));
        } else {
            setIsLoading(false);
        }
    }, []);

    const login = async (email: string, password: string) => {
        const data = await authService.login({ email, password });
        localStorage.setItem('athletica_token', data.access_token);
        setToken(data.access_token);
        const me = await authService.getMe();
        setUser(me);
        localStorage.setItem('athletica_user', JSON.stringify(me));
    };

    const register = async (registerData: any) => {
        await authService.register(registerData);
    };

    const logout = () => {
        authService.logout();
        setUser(null);
        setToken(null);
        if (typeof window !== 'undefined') window.location.href = '/login';
    };

    const refreshUser = async () => {
        const me = await authService.getMe();
        setUser(me);
    };

    return (
        <AuthContext.Provider value={{ user, token, isLoading, login, register, logout, refreshUser }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
}
