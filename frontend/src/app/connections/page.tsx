'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/layout/Sidebar';
import RightPanel from '@/components/layout/RightPanel';
import { connectionService, userService } from '@/services/index';
import { Users, UserPlus, UserCheck, Loader2, Search, Bell, Check, X, MessageSquare } from 'lucide-react';
import Link from 'next/link';

type Tab = 'network' | 'pending' | 'discover';

export default function ConnectionsPage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();

    const [tab, setTab] = useState<Tab>('network');
    const [myConnections, setMyConnections] = useState<any[]>([]);
    const [pending, setPending] = useState<any[]>([]);
    const [allUsers, setAllUsers] = useState<any[]>([]);
    const [search, setSearch] = useState('');
    const [acting, setActing] = useState<string | null>(null); // connection_id or user_id being acted on

    useEffect(() => {
        if (!isLoading && !user) router.push('/login');
    }, [user, isLoading]);

    const loadMyConnections = useCallback(() => {
        connectionService.getMyConnections().then(setMyConnections).catch(() => { });
    }, []);

    const loadPending = useCallback(() => {
        connectionService.getPending().then(setPending).catch(() => { });
    }, []);

    useEffect(() => {
        if (!user) return;
        loadMyConnections();
        loadPending();
        userService.getAllUsers(0, 100).then((users) =>
            setAllUsers(users.filter((u: any) => u.user_id !== user.user_id))
        ).catch(() => { });
    }, [user]);

    // ── Action handlers ──────────────────────────────────────────────────────

    const sendRequest = async (userId: string) => {
        setActing(userId);
        try {
            await connectionService.requestById(userId);
            // Optimistically disable the button by treating as pending
            setAllUsers(prev => prev.map(u => u.user_id === userId ? { ...u, _requested: true } : u));
        } catch (e: any) {
            alert(e?.response?.data?.detail || 'Could not send request');
        } finally {
            setActing(null);
        }
    };

    const acceptRequest = async (connectionId: string) => {
        setActing(connectionId);
        try {
            await connectionService.accept(connectionId);
            loadPending();
            loadMyConnections();
        } catch (e: any) {
            alert(e?.response?.data?.detail || 'Could not accept request');
        } finally {
            setActing(null);
        }
    };

    const rejectRequest = async (connectionId: string) => {
        setActing(connectionId);
        try {
            await connectionService.reject(connectionId);
            loadPending();
        } catch (e: any) {
            alert(e?.response?.data?.detail || 'Could not reject request');
        } finally {
            setActing(null);
        }
    };

    // ── Derived data ─────────────────────────────────────────────────────────

    const connectedUserIds = new Set(myConnections.map(c => c.user?.user_id));
    // also mark anyone we already sent a request to as requested
    const filteredUsers = allUsers.filter(u =>
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.role.toLowerCase().includes(search.toLowerCase())
    );

    const tabs: { id: Tab; label: string; count?: number }[] = [
        { id: 'network', label: 'My Connections', count: myConnections.length },
        { id: 'pending', label: 'Pending', count: pending.length },
        { id: 'discover', label: 'Discover' },
    ];

    return (
        <div className="min-h-screen bg-surface-900">
            <Navbar />
            <div className="flex max-w-7xl mx-auto px-4 pt-20 gap-4">
                <Sidebar />
                <main className="flex-1 min-w-0 py-4 space-y-4 animate-fade-in">
                    <div className="glass-card p-5">
                        {/* Header */}
                        <div className="flex items-center gap-2 mb-4">
                            <Users size={18} className="text-brand-400" />
                            <h1 className="text-white font-bold text-lg">My Network</h1>
                        </div>

                        {/* Tabs */}
                        <div className="flex gap-2 mb-5 flex-wrap">
                            {tabs.map(t => (
                                <button
                                    key={t.id}
                                    onClick={() => setTab(t.id)}
                                    className={`flex items-center gap-1.5 text-xs px-4 py-1.5 rounded-lg font-medium transition-all ${tab === t.id
                                        ? 'gradient-brand text-white shadow'
                                        : 'bg-slate-100 text-slate-500 hover:text-slate-800'
                                        }`}
                                >
                                    {t.label}
                                    {t.count !== undefined && (
                                        <span className={`text-[10px] rounded-full px-1.5 py-0.5 font-bold ${tab === t.id ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'}`}>
                                            {t.count}
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>

                        {/* ── MY CONNECTIONS ─────────────────────────────── */}
                        {tab === 'network' && (
                            <>
                                {myConnections.length === 0 ? (
                                    <div className="text-center py-14">
                                        <Users size={36} className="mx-auto text-slate-600 mb-3" />
                                        <p className="text-slate-400 text-sm">No connections yet.</p>
                                        <button onClick={() => setTab('discover')} className="btn-primary mt-3 text-xs px-4 py-1.5">
                                            Discover People
                                        </button>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {myConnections.map((conn) => {
                                            const u = conn.user;
                                            return (
                                                <div key={conn.connection_id} className="glass-card-hover p-4 flex items-center gap-3">
                                                    <div className="w-11 h-11 rounded-xl gradient-brand flex items-center justify-center text-white font-bold flex-shrink-0 text-base">
                                                        {u?.profile_photo
                                                            ? <img src={u.profile_photo} alt={u.name} className="w-full h-full object-cover rounded-xl" />
                                                            : u?.name?.charAt(0) ?? '?'}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-white text-sm font-semibold truncate">{u?.name}</p>
                                                        <p className="text-slate-400 text-xs capitalize">{u?.role}</p>
                                                        {u?.location && <p className="text-slate-500 text-xs truncate">{u.location}</p>}
                                                    </div>
                                                    <div className="flex items-center gap-2 flex-shrink-0">
                                                        <span className="badge bg-green-500/15 text-green-400 text-xs flex items-center gap-1">
                                                            <UserCheck size={10} /> Connected
                                                        </span>
                                                        <Link href="/messages" className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-brand-50 flex items-center justify-center transition-colors">
                                                            <MessageSquare size={12} className="text-slate-400 hover:text-brand-400" />
                                                        </Link>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </>
                        )}

                        {/* ── PENDING REQUESTS ───────────────────────────── */}
                        {tab === 'pending' && (
                            <>
                                {pending.length === 0 ? (
                                    <div className="text-center py-14">
                                        <Bell size={36} className="mx-auto text-slate-600 mb-3" />
                                        <p className="text-slate-400 text-sm">No pending requests.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {pending.map((req) => (
                                            <div key={req.connection_id} className="glass-card-hover p-4 flex items-center gap-3">
                                                <div className="w-11 h-11 rounded-xl gradient-brand flex items-center justify-center text-white font-bold flex-shrink-0">
                                                    {String(req.user_id).charAt(0).toUpperCase()}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-white text-sm font-semibold">Connection Request</p>
                                                    <p className="text-slate-500 text-xs font-mono truncate">{req.user_id}</p>
                                                </div>
                                                <div className="flex gap-2 flex-shrink-0">
                                                    <button
                                                        onClick={() => acceptRequest(req.connection_id)}
                                                        disabled={acting === req.connection_id}
                                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-500/15 text-green-400 hover:bg-green-500/25 text-xs font-medium transition-colors disabled:opacity-50"
                                                    >
                                                        {acting === req.connection_id ? <Loader2 size={11} className="animate-spin" /> : <Check size={11} />}
                                                        Accept
                                                    </button>
                                                    <button
                                                        onClick={() => rejectRequest(req.connection_id)}
                                                        disabled={acting === req.connection_id}
                                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/15 text-red-400 hover:bg-red-500/25 text-xs font-medium transition-colors disabled:opacity-50"
                                                    >
                                                        {acting === req.connection_id ? <Loader2 size={11} className="animate-spin" /> : <X size={11} />}
                                                        Reject
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}

                        {/* ── DISCOVER ───────────────────────────────────── */}
                        {tab === 'discover' && (
                            <>
                                <div className="relative mb-4">
                                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                                    <input
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Search athletes, coaches..."
                                        className="input-field pl-9 text-sm"
                                    />
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {filteredUsers.map((u) => {
                                        const isConnected = connectedUserIds.has(u.user_id);
                                        const isRequested = u._requested;
                                        return (
                                            <div key={u.user_id} className="glass-card-hover p-4 flex items-center gap-3">
                                                <div className="w-11 h-11 rounded-xl gradient-brand flex items-center justify-center text-white font-bold flex-shrink-0">
                                                    {u.name.charAt(0)}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-white text-sm font-semibold truncate">{u.name}</p>
                                                    <p className="text-slate-400 text-xs capitalize">{u.role}</p>
                                                    {u.location && <p className="text-slate-500 text-xs">{u.location}</p>}
                                                </div>
                                                {isConnected ? (
                                                    <span className="badge bg-green-500/15 text-green-400 text-xs flex items-center gap-1 flex-shrink-0">
                                                        <UserCheck size={10} /> Connected
                                                    </span>
                                                ) : isRequested ? (
                                                    <span className="badge bg-brand-500/15 text-brand-400 text-xs flex-shrink-0">Sent</span>
                                                ) : (
                                                    <button
                                                        onClick={() => sendRequest(u.user_id)}
                                                        disabled={acting === u.user_id}
                                                        className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg gradient-brand text-white text-xs font-medium hover:opacity-80 transition-opacity disabled:opacity-50"
                                                    >
                                                        {acting === u.user_id
                                                            ? <Loader2 size={11} className="animate-spin" />
                                                            : <UserPlus size={11} />}
                                                        Connect
                                                    </button>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </>
                        )}
                    </div>
                </main>
                <RightPanel />
            </div>
        </div>
    );
}
