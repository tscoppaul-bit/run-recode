'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { AUTH_USERS } from '@/lib/auth';
import { Lock, User as UserIcon, LogIn } from 'lucide-react';

export default function LoginPage() {
    const [selectedRole, setSelectedRole] = useState<string>('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!selectedRole) {
            setError('역할을 선택해 주세요.');
            return;
        }

        const success = login(selectedRole, password);
        if (!success) {
            setError('비밀번호가 올바르지 않습니다.');
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-md">
            <div className="w-full max-w-md p-8 rounded-3xl bg-card border border-border shadow-2xl animate-in fade-in zoom-in duration-300">
                <div className="flex flex-col items-center mb-8">
                    <div className="w-16 h-16 rounded-2xl purple-gradient flex items-center justify-center text-white font-black text-2xl shadow-xl shadow-primary/20 mb-4">
                        R
                    </div>
                    <h1 className="text-2xl font-bold font-outfit tracking-tight">RUN_RECODE</h1>
                    <p className="text-muted-foreground mt-1">대회 업무 기록 시스템 로그인</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <UserIcon size={16} />
                            사용자 역할
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            {Object.keys(AUTH_USERS).map((role) => (
                                <button
                                    key={role}
                                    type="button"
                                    onClick={() => setSelectedRole(role)}
                                    className={`py-3 px-4 rounded-xl border transition-all text-sm font-medium ${selectedRole === role
                                            ? 'bg-primary/10 border-primary text-primary'
                                            : 'bg-secondary/50 border-transparent hover:bg-secondary text-muted-foreground'
                                        }`}
                                >
                                    {role}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <Lock size={16} />
                            비밀번호
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••"
                            className="w-full px-4 py-3 rounded-xl bg-secondary/50 border-transparent focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                        />
                    </div>

                    {error && (
                        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm text-center">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="w-full py-4 rounded-xl bg-primary text-primary-foreground font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity shadow-lg shadow-primary/20"
                    >
                        <LogIn size={20} />
                        로그인
                    </button>
                </form>
            </div>
        </div>
    );
}
