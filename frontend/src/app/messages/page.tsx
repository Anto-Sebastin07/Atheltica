'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/layout/Sidebar';
import { messageService, connectionService } from '@/services/index';
import { MessageSquare, Send, Loader2, Plus, X, Users } from 'lucide-react';
import { safeTimeAgo } from '@/lib/dateUtils';
import clsx from 'clsx';

export default function MessagesPage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();

    const [conversations, setConversations] = useState<any[]>([]);
    const [selected, setSelected] = useState<any>(null);
    const [thread, setThread] = useState<any[]>([]);
    const [message, setMessage] = useState('');
    const [sending, setSending] = useState(false);

    // New chat modal
    const [showNewChat, setShowNewChat] = useState(false);
    const [myConnections, setMyConnections] = useState<any[]>([]);
    const [loadingConnections, setLoadingConnections] = useState(false);

    const bottomRef = useRef<HTMLDivElement>(null);
    const threadIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const convIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    useEffect(() => {
        if (!isLoading && !user) router.push('/login');
    }, [user, isLoading]);

    // ── Load conversations + poll every 5 s ───────────────────────────────
    const loadConversations = useCallback(() => {
        messageService.getConversations().then(setConversations).catch(() => { });
    }, []);

    useEffect(() => {
        if (!user) return;
        loadConversations();
        convIntervalRef.current = setInterval(loadConversations, 5000);
        return () => {
            if (convIntervalRef.current) clearInterval(convIntervalRef.current);
        };
    }, [user, loadConversations]);

    // ── Load thread + poll every 3 s ──────────────────────────────────────
    const loadThread = useCallback(() => {
        if (!selected) return;
        messageService.getThread(selected.partner_id).then(setThread).catch(() => { });
    }, [selected]);

    useEffect(() => {
        if (!selected) return;
        setThread([]);
        loadThread();
        if (threadIntervalRef.current) clearInterval(threadIntervalRef.current);
        threadIntervalRef.current = setInterval(loadThread, 3000);
        return () => {
            if (threadIntervalRef.current) clearInterval(threadIntervalRef.current);
        };
    }, [selected]);

    // Scroll to bottom when thread grows
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [thread]);

    // ── Send message ──────────────────────────────────────────────────────
    const send = async () => {
        if (!message.trim() || !selected) return;
        setSending(true);
        try {
            const msg = await messageService.send(selected.partner_id, message);
            setThread(prev => [...prev, msg]);
            setMessage('');
            loadConversations();
        } catch (e: any) {
            alert(e?.response?.data?.detail || 'Could not send message');
        } finally {
            setSending(false);
        }
    };

    // ── New Chat modal ────────────────────────────────────────────────────
    const openNewChat = async () => {
        setShowNewChat(true);
        setLoadingConnections(true);
        try {
            const conns = await connectionService.getMyConnections();
            setMyConnections(conns);
        } catch {
            setMyConnections([]);
        } finally {
            setLoadingConnections(false);
        }
    };

    const startChat = (conn: any) => {
        const partner = conn.user;
        setSelected({
            partner_id: partner.user_id,
            partner_name: partner.name,
            partner_photo: partner.profile_photo,
        });
        setShowNewChat(false);
    };

    return (
        <div className="min-h-screen bg-surface-900">
            <Navbar />
            <div className="flex max-w-7xl mx-auto px-4 pt-20 gap-4">
                <Sidebar />
                <main className="flex-1 min-w-0 py-4">
                    <div className="glass-card flex h-[calc(100vh-120px)] overflow-hidden relative">

                        {/* ── Sidebar: conversation list ─────────────────── */}
                        <div className="w-72 border-r border-white/5 flex flex-col flex-shrink-0">
                            <div className="p-4 border-b border-white/5 flex items-center justify-between">
                                <h2 className="text-white font-semibold flex items-center gap-2">
                                    <MessageSquare size={16} className="text-brand-400" /> Messages
                                </h2>
                                <button
                                    onClick={openNewChat}
                                    title="New conversation"
                                    className="w-7 h-7 rounded-lg gradient-brand flex items-center justify-center hover:opacity-80 transition-opacity"
                                >
                                    <Plus size={13} className="text-white" />
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto">
                                {conversations.length === 0 ? (
                                    <div className="p-6 text-center">
                                        <MessageSquare size={28} className="mx-auto text-slate-600 mb-2" />
                                        <p className="text-slate-500 text-sm">No conversations yet</p>
                                        <button onClick={openNewChat} className="btn-primary mt-3 text-xs px-3 py-1.5">
                                            Start a chat
                                        </button>
                                    </div>
                                ) : (
                                    conversations.map((conv) => (
                                        <div
                                            key={conv.partner_id}
                                            onClick={() => setSelected(conv)}
                                            className={clsx(
                                                'flex items-center gap-3 p-3.5 cursor-pointer border-b border-white/5 transition-colors',
                                                selected?.partner_id === conv.partner_id
                                                    ? 'bg-brand-500/10 border-l-2 border-l-brand-500'
                                                    : 'hover:bg-surface-600'
                                            )}
                                        >
                                            <div className="w-9 h-9 rounded-xl gradient-brand flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                                                {conv.partner_name.charAt(0)}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center justify-between">
                                                    <p className="text-white text-sm font-medium truncate">{conv.partner_name}</p>
                                                    {conv.unread_count > 0 && (
                                                        <span className="badge bg-brand-500 text-white text-xs px-1.5 ml-1">{conv.unread_count}</span>
                                                    )}
                                                </div>
                                                <p className="text-slate-400 text-xs truncate">{conv.last_message}</p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* ── Chat thread ───────────────────────────────── */}
                        {selected ? (
                            <div className="flex-1 flex flex-col min-w-0">
                                <div className="p-4 border-b border-white/5 flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-xl gradient-brand flex items-center justify-center text-white font-bold text-sm">
                                        {selected.partner_name.charAt(0)}
                                    </div>
                                    <p className="text-white font-semibold text-sm">{selected.partner_name}</p>
                                </div>

                                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                    {thread.map((msg) => {
                                        const isMine = String(msg.sender_id) === String(user?.user_id);
                                        return (
                                            <div key={msg.message_id} className={clsx('flex', isMine ? 'justify-end' : 'justify-start')}>
                                                <div className={clsx(
                                                    'max-w-xs px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed',
                                                    isMine
                                                        ? 'gradient-brand text-white rounded-br-sm'
                                                        : 'bg-surface-600 text-slate-200 rounded-bl-sm'
                                                )}>
                                                    {msg.content}
                                                    <p className={clsx('text-xs mt-1', isMine ? 'text-brand-100/60' : 'text-slate-500')}>
                                                        {safeTimeAgo(msg.timestamp)}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                    <div ref={bottomRef} />
                                </div>

                                <div className="p-4 border-t border-white/5 flex gap-2">
                                    <input
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        placeholder="Type a message..."
                                        className="input-field flex-1 text-sm"
                                        onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && send()}
                                    />
                                    <button
                                        onClick={send}
                                        disabled={!message.trim() || sending}
                                        className="btn-primary px-3 flex items-center gap-1.5 disabled:opacity-50"
                                    >
                                        {sending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="flex-1 flex items-center justify-center text-center">
                                <div>
                                    <MessageSquare size={40} className="mx-auto text-slate-600 mb-3" />
                                    <p className="text-slate-400 text-sm">Select a conversation or start a new one</p>
                                    <button onClick={openNewChat} className="btn-primary mt-4 text-xs px-4 py-2">
                                        <Plus size={12} className="inline mr-1.5" /> New Chat
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* ── New Chat Modal ────────────────────────────── */}
                        {showNewChat && (
                            <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-10">
                                <div className="glass-card w-80 max-h-96 flex flex-col shadow-2xl">
                                    <div className="p-4 border-b border-white/5 flex items-center justify-between">
                                        <h3 className="text-white font-semibold text-sm flex items-center gap-2">
                                            <Users size={15} className="text-brand-400" /> Start a New Chat
                                        </h3>
                                        <button onClick={() => setShowNewChat(false)} className="text-slate-500 hover:text-white transition-colors">
                                            <X size={16} />
                                        </button>
                                    </div>
                                    <div className="flex-1 overflow-y-auto p-2">
                                        {loadingConnections ? (
                                            <div className="flex justify-center py-8">
                                                <Loader2 size={20} className="animate-spin text-brand-400" />
                                            </div>
                                        ) : myConnections.length === 0 ? (
                                            <div className="text-center py-8">
                                                <p className="text-slate-500 text-sm">No connections yet.</p>
                                                <p className="text-slate-600 text-xs mt-1">Connect with people first!</p>
                                            </div>
                                        ) : (
                                            myConnections.map(conn => {
                                                const u = conn.user;
                                                return (
                                                    <button
                                                        key={conn.connection_id}
                                                        onClick={() => startChat(conn)}
                                                        className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-surface-600 transition-colors text-left"
                                                    >
                                                        <div className="w-9 h-9 rounded-xl gradient-brand flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                                                            {u?.name?.charAt(0) ?? '?'}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="text-white text-sm font-medium truncate">{u?.name}</p>
                                                            <p className="text-slate-400 text-xs capitalize">{u?.role}</p>
                                                        </div>
                                                    </button>
                                                );
                                            })
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
}
