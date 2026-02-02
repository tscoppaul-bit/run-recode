'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, AUTH_USERS, DEFAULT_PASSWORD } from '@/lib/auth';

interface AuthContextType {
    user: User | null;
    login: (roleName: string, password: string) => boolean;
    logout: () => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const savedUser = localStorage.getItem('run_recode_user');
        if (savedUser) {
            try {
                setUser(JSON.parse(savedUser));
            } catch (e) {
                console.error('Failed to parse saved user', e);
            }
        }
        setIsLoading(false);
    }, []);

    const login = (roleName: string, password: string) => {
        if (password === DEFAULT_PASSWORD && AUTH_USERS[roleName]) {
            const userData = AUTH_USERS[roleName];
            setUser(userData);
            localStorage.setItem('run_recode_user', JSON.stringify(userData));
            return true;
        }
        return false;
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('run_recode_user');
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
