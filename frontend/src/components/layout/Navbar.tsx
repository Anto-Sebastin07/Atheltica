'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    Search, Zap, X, User, MessageSquare, Users, Briefcase,
    Users2, BarChart3, LogOut, ChevronDown
} from 'lucide-react';
import { searchService } from '@/services/index';

export default function Navbar() {
    const { user, logout } = useAuth();
    const router = useRouter();
    const [query, setQuery] = useState('');
    const [dropdown, setDropdown] = useState<any>(null);
    const [ddLoading, setDdLoading] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const profileRef = useRef<HTMLDivElement>(null);
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // ── Debounced live search ─────────────────────────────────────────────────
    const runSearch = useCallback(async (q: string) => {
        if (!q.trim() || q.length < 2) { setDropdown(null); return; }
        setDdLoading(true);
        try {
            const data = await searchService.search(q, 1);
            setDropdown(data);
        } catch {
            setDropdown(null);
        } finally {
            setDdLoading(false);
        }
    }, []);

    useEffect(() => {
        if (debounceRef.current) clearTimeout(debounceRef.current);
        if (!query.trim()) { setDropdown(null); return; }
        debounceRef.current = setTimeout(() => runSearch(query), 500);
        return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
    }, [query, runSearch]);

    // ── Click-outside closes search dropdown ──────────────────────────────────
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
                setDropdown(null);
            }
            if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
                setProfileOpen(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const goToSearch = () => {
        if (!query.trim()) return;
        setDropdown(null);
        router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    };

    const hasResults = dropdown && (
        dropdown.users?.length > 0 ||
        dropdown.jobs?.length > 0 ||
        dropdown.posts?.length > 0 ||
        dropdown.sports_profiles?.length > 0
    );

    const handleNavProfile = (href: string) => {
        setProfileOpen(false);
        router.push(href);
    };

    const handleLogout = () => {
        setProfileOpen(false);
        logout();
    };

    const profileMenuItems = [
        { label: 'My Profile', icon: User, href: '/profile' },
        { label: 'Messages', icon: MessageSquare, href: '/messages' },
        { label: 'Connections', icon: Users, href: '/connections' },
        { label: 'Opportunities', icon: Briefcase, href: '/jobs' },
        { label: 'Groups', icon: Users2, href: '/groups' },
        { label: 'Analytics', icon: BarChart3, href: '/analytics' },
    ];

    return (
        <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-surface-900/95 backdrop-blur-md border-b border-white/5 flex items-center px-6 gap-4">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 flex-shrink-0 mr-4">
                <div className="w-8 h-8 rounded-lg gradient-brand flex items-center justify-center">
                    <Zap size={16} className="text-white" fill="white" />
                </div>
                <span className="text-white font-black text-lg tracking-wide gradient-text">ATHLETICA</span>
            </Link>

            {/* Search with dropdown */}
            <div className="flex-1 max-w-md relative" ref={wrapperRef}>
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 z-10" />
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') goToSearch();
                        if (e.key === 'Escape') setDropdown(null);
                    }}
                    placeholder="Search athletes, teams, events..."
                    className="input-field pl-9 py-2 text-sm w-full"
                />
                {query && (
                    <button onClick={() => { setQuery(''); setDropdown(null); }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors">
                        <X size={13} />
                    </button>
                )}

                {/* Search results dropdown */}
                {(ddLoading || hasResults) && (
                    <div className="absolute top-full mt-1.5 left-0 right-0 glass-card rounded-xl shadow-2xl overflow-hidden z-50 border border-white/10">
                        {ddLoading && (
                            <div className="p-3 text-center text-slate-500 text-xs">Searching…</div>
                        )}

                        {!ddLoading && dropdown?.users?.length > 0 && (
                            <DropSection label="Athletes">
                                {dropdown.users.slice(0, 3).map((u: any) => (
                                    <DropItem key={u.user_id} onClick={goToSearch}
                                        title={u.name} sub={u.role + (u.location ? ` · ${u.location}` : '')} />
                                ))}
                            </DropSection>
                        )}

                        {!ddLoading && dropdown?.jobs?.length > 0 && (
                            <DropSection label="Jobs">
                                {dropdown.jobs.slice(0, 3).map((j: any) => (
                                    <DropItem key={j.job_id} onClick={goToSearch}
                                        title={j.role} sub={`${j.company_name}${j.location ? ` · ${j.location}` : ''}`} />
                                ))}
                            </DropSection>
                        )}

                        {!ddLoading && dropdown?.posts?.length > 0 && (
                            <DropSection label="Posts">
                                {dropdown.posts.slice(0, 2).map((p: any) => (
                                    <DropItem key={p.post_id} onClick={goToSearch}
                                        title={p.content.slice(0, 60) + (p.content.length > 60 ? '…' : '')} />
                                ))}
                            </DropSection>
                        )}

                        <button onClick={goToSearch}
                            className="w-full text-left p-2.5 text-brand-500 text-xs hover:bg-surface-600 transition-colors font-medium">
                            See all results for "{query}" →
                        </button>
                    </div>
                )}
            </div>

            {/* Right side — profile avatar + dropdown */}
            <div className="flex items-center gap-3 ml-auto">
                {user && (
                    <div className="relative" ref={profileRef}>
                        {/* Avatar button */}
                        <button
                            onClick={() => setProfileOpen(!profileOpen)}
                            className="flex items-center gap-2 group"
                            aria-label="Profile menu"
                        >
                            <div className="w-9 h-9 rounded-xl gradient-brand flex items-center justify-center text-white font-bold text-sm cursor-pointer group-hover:opacity-90 transition-opacity ring-2 ring-transparent group-hover:ring-brand-500/40">
                                {user.name.charAt(0).toUpperCase()}
                            </div>
                            <ChevronDown
                                size={13}
                                className={`text-slate-400 transition-transform duration-200 ${profileOpen ? 'rotate-180' : ''}`}
                            />
                        </button>

                        {/* Dropdown */}
                        {profileOpen && (
                            <div className="dropdown-menu">
                                {/* User info header */}
                                <div className="px-4 py-3 border-b border-white/8 mb-1">
                                    <p className="text-white text-sm font-semibold truncate">{user.name}</p>
                                    <p className="text-slate-400 text-xs capitalize truncate">{user.role}</p>
                                </div>

                                {profileMenuItems.map(({ label, icon: Icon, href }) => (
                                    <button
                                        key={href}
                                        onClick={() => handleNavProfile(href)}
                                        className="dropdown-item w-full"
                                    >
                                        <Icon size={15} className="text-slate-400 flex-shrink-0" />
                                        {label}
                                    </button>
                                ))}

                                <div className="border-t border-white/8 mt-1 pt-1">
                                    <button
                                        onClick={handleLogout}
                                        className="dropdown-item w-full text-red-400 hover:text-red-300 hover:bg-red-500/10"
                                    >
                                        <LogOut size={15} className="flex-shrink-0" />
                                        Sign Out
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </header>
    );
}

function DropSection({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="border-b border-white/5 last:border-0">
            <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-wider px-3 pt-2 pb-1">{label}</p>
            {children}
        </div>
    );
}

function DropItem({ title, sub, onClick }: { title: string; sub?: string; onClick: () => void }) {
    return (
        <button onClick={onClick}
            className="w-full text-left px-3 py-2 hover:bg-surface-600 transition-colors flex flex-col gap-0.5">
            <span className="text-white text-xs font-medium truncate">{title}</span>
            {sub && <span className="text-slate-500 text-[10px] truncate">{sub}</span>}
        </button>
    );
}
