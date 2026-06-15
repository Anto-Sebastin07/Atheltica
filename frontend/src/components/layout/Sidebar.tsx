'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
    Home, User, Trophy,
    Users, Briefcase, Megaphone, BarChart3, Scale, Star
} from 'lucide-react';
import clsx from 'clsx';

const navItems = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/profile', label: 'My Profile', icon: User },
    { href: '/connections', label: 'Connections', icon: Users },
    { href: '/jobs', label: 'Opportunities', icon: Briefcase },
    { href: '/announcements', label: 'Announcements', icon: Megaphone },
    { href: '/achievements', label: 'Achievements', icon: Trophy },
    { href: '/analytics', label: 'Analytics', icon: BarChart3 },
    { href: '/compare', label: 'Compare Athletes', icon: Scale },
    { href: '/scouts', label: 'Talent Scouts', icon: Star },
];

export default function Sidebar() {
    const pathname = usePathname();
    const { user } = useAuth();

    return (
        <aside className="w-56 flex-shrink-0 flex flex-col gap-1 py-4 pr-2 h-[calc(100vh-64px)] sticky top-16 overflow-y-auto">
            {/* User mini card */}
            {user && (
                <div className="glass-card p-3 mb-3 flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl gradient-brand flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                        {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                        <p className="text-white text-xs font-semibold truncate">{user.name}</p>
                        <p className="text-slate-400 text-xs capitalize truncate">{user.role}</p>
                    </div>
                </div>
            )}

            {navItems.map(({ href, label, icon: Icon }) => {
                const isActive = pathname === href;
                return (
                    <Link key={href} href={href}>
                        <div className={clsx(isActive ? 'nav-item-active' : 'nav-item')}>
                            <Icon size={16} className={isActive ? 'text-brand-500' : ''} />
                            <span>{label}</span>
                            {isActive && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-500" />}
                        </div>
                    </Link>
                );
            })}
        </aside>
    );
}
