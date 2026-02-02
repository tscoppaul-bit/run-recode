'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, FileText, ClipboardList, Users, Settings, LogOut } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function Sidebar() {
    const pathname = usePathname();
    const { user, logout } = useAuth();

    const navItems = [
        { href: '/', icon: LayoutDashboard, label: 'Dashboard' },
        { href: '/decisions', icon: FileText, label: 'Decisions' },
        { href: '/meetings', icon: ClipboardList, label: 'Meetings' },
        { href: '/team', icon: Users, label: 'Team' },
    ];

    return (
        <aside className="fixed left-0 top-0 h-full w-20 flex flex-col items-center py-8 bg-card border-r border-border gap-8 z-50 shadow-sm">
            <Link href="/" className="w-12 h-12 rounded-2xl purple-gradient flex items-center justify-center text-white font-black text-xl shadow-lg shadow-primary/20 hover:scale-[1.05] transition-transform">
                R
            </Link>
            <nav className="flex-1 flex flex-col gap-6">
                {navItems.map((item) => {
                    const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`p-3 rounded-xl transition-all ${isActive ? 'bg-secondary text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}
                            title={item.label}
                        >
                            <item.icon size={24} />
                        </Link>
                    );
                })}
            </nav>
            <div className="flex flex-col items-center gap-4 pb-4">
                <div className="flex flex-col items-center">
                    <span className="text-[10px] font-bold text-primary mb-1">{user?.role}</span>
                    <button className="p-3 rounded-xl text-muted-foreground hover:bg-muted transition-all" title="Settings">
                        <Settings size={24} />
                    </button>
                </div>
                <button
                    onClick={logout}
                    className="p-3 rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all"
                    title="Logout"
                >
                    <LogOut size={24} />
                </button>
            </div>
        </aside>
    );
}
