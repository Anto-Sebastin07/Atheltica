'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/layout/Sidebar';
import RightPanel from '@/components/layout/RightPanel';
import { Bell, UserCheck, Heart, MessageSquare, BarChart3, Dot } from 'lucide-react';
import { safeTimeAgo } from '@/lib/dateUtils';
import { connectionService } from '@/services/index';

type NotifType = 'connection' | 'like' | 'comment' | 'analytics' | 'message';

interface Notification {
    id: string;
    type: NotifType;
    text: string;
    subtext?: string;
    timestamp: Date;
    read: boolean;
}

const typeIcon: Record<NotifType, any> = {
    connection: UserCheck,
    like: Heart,
    comment: MessageSquare,
    analytics: BarChart3,
    message: MessageSquare,
};

const typeColor: Record<NotifType, string> = {
    connection: 'bg-green-500/20 text-green-400',
    like: 'bg-red-500/20 text-red-400',
    comment: 'bg-blue-500/20 text-blue-400',
    analytics: 'bg-brand-500/20 text-brand-400',
    message: 'bg-purple-500/20 text-purple-400',
};

export default function NotificationsPage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [pendingConnections, setPendingConnections] = useState<any[]>([]);

    useEffect(() => {
        if (!isLoading && !user) router.push('/login');
    }, [user, isLoading]);

    useEffect(() => {
        if (!user) return;
        connectionService.getPending().then((connections) => {
            setPendingConnections(connections);
            const connNotifs: Notification[] = connections.map((c: any) => ({
                id: c.connection_id,
                type: 'connection' as NotifType,
                text: 'New connection request received',
                subtext: 'Tap accept or decline below',
                timestamp: c.created_at ? new Date(c.created_at) : new Date(),
                read: false,
            }));
            setNotifications(connNotifs);
        }).catch(() => { });
    }, [user]);

    const handleConnection = async (conn: any, accepted: boolean) => {
        if (accepted) {
            await connectionService.accept(conn.connection_id);
        } else {
            await connectionService.reject(conn.connection_id);
        }
        setPendingConnections(pendingConnections.filter((c) => c.connection_id !== conn.connection_id));
        setNotifications(notifications.filter((n) => n.id !== conn.connection_id));
    };

    return (
        <div className="min-h-screen bg-surface-900">
            <Navbar />
            <div className="flex max-w-7xl mx-auto px-4 pt-20 gap-4">
                <Sidebar />
                <main className="flex-1 min-w-0 py-4">
                    <div className="glass-card p-5">
                        <div className="flex items-center gap-2.5 mb-5">
                            <Bell size={18} className="text-brand-400" />
                            <h1 className="text-white font-bold text-lg">Notifications</h1>
                            {notifications.filter(n => !n.read).length > 0 && (
                                <span className="badge bg-brand-500 text-white text-xs px-2">{notifications.filter(n => !n.read).length}</span>
                            )}
                        </div>

                        {/* Pending connections – actionable */}
                        {pendingConnections.length > 0 && (
                            <div className="space-y-3 mb-4">
                                <h2 className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Connection Requests</h2>
                                {pendingConnections.map((conn) => (
                                    <div key={conn.connection_id} className="glass-card-hover p-4 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center text-white font-bold overflow-hidden flex-shrink-0">
                                            {conn.sender_photo
                                                ? <img src={conn.sender_photo} alt={conn.sender_name} className="w-full h-full object-cover" />
                                                : (conn.sender_name?.charAt(0) ?? 'A')}
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-white text-sm font-medium">{conn.sender_name ?? 'Incoming connection request'}</p>
                                            {conn.sender_role && <p className="text-slate-400 text-xs">{conn.sender_role}</p>}
                                            <p className="text-slate-400 text-xs">{safeTimeAgo(conn.created_at)}</p>
                                        </div>
                                        <div className="flex gap-2">
                                            <button onClick={() => handleConnection(conn, true)} className="btn-primary text-xs px-3 py-1.5">Accept</button>
                                            <button onClick={() => handleConnection(conn, false)} className="btn-secondary text-xs px-3 py-1.5">Decline</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* General notifications */}
                        {notifications.filter((n) => n.type !== 'connection').length === 0 && pendingConnections.length === 0 ? (
                            <div className="text-center py-12">
                                <Bell size={32} className="mx-auto text-slate-600 mb-3" />
                                <p className="text-slate-400 text-sm">No notifications yet. Stay active!</p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {notifications.filter((n) => n.type !== 'connection').map((notif) => {
                                    const Icon = typeIcon[notif.type];
                                    return (
                                        <div key={notif.id} className={`glass-card-hover p-4 flex items-start gap-3 ${!notif.read ? 'border-l-2 border-brand-500' : ''}`}>
                                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${typeColor[notif.type]}`}>
                                                <Icon size={14} />
                                            </div>
                                            <div className="flex-1">
                                                <p className="text-white text-sm">{notif.text}</p>
                                                {notif.subtext && <p className="text-slate-400 text-xs">{notif.subtext}</p>}
                                                <p className="text-slate-500 text-xs mt-1">{safeTimeAgo(notif.timestamp)}</p>
                                            </div>
                                            {!notif.read && <Dot size={20} className="text-brand-400 flex-shrink-0" />}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </main>
                <RightPanel />
            </div>
        </div>
    );
}
