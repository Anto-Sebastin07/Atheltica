'use client';

import { useEffect, useState } from 'react';
import { userService, announcementService } from '@/services/index';
import { useAuth } from '@/context/AuthContext';
import { Users, Megaphone, Calendar } from 'lucide-react';
import Link from 'next/link';
import { safeTimeAgo } from '@/lib/dateUtils';

export default function RightPanel() {
    const { user } = useAuth();
    const [announcements, setAnnouncements] = useState<any[]>([]);
    const [suggestedUsers, setSuggestedUsers] = useState<any[]>([]);
    const [announcementsLoading, setAnnouncementsLoading] = useState(true);

    useEffect(() => {
        // Load announcements
        announcementService.getAnnouncements()
            .then((data) => {
                // Get upcoming events only (where event_date is in the future)
                const upcoming = data
                    .filter((a: any) => {
                        if (!a.event_date) return false;
                        const eventDate = new Date(a.event_date);
                        return !isNaN(eventDate.getTime()) && eventDate > new Date();
                    })
                    .sort((a: any, b: any) => {
                        const dateA = new Date(a.event_date);
                        const dateB = new Date(b.event_date);
                        const timeA = isNaN(dateA.getTime()) ? Infinity : dateA.getTime();
                        const timeB = isNaN(dateB.getTime()) ? Infinity : dateB.getTime();
                        return timeA - timeB;
                    })
                    .slice(0, 3);
                setAnnouncements(upcoming);
            })
            .catch(() => setAnnouncements([]))
            .finally(() => setAnnouncementsLoading(false));

        // Load suggested users
        if (user) {
            userService.getAllUsers(0, 5)
                .then((users) => {
                    setSuggestedUsers(users.filter((u: any) => u.user_id !== user?.user_id).slice(0, 3));
                })
                .catch(() => setSuggestedUsers([]));
        }
    }, [user]);

    return (
        <aside className="w-60 flex-shrink-0 py-4 pl-2 h-[calc(100vh-64px)] sticky top-16 overflow-y-auto flex flex-col gap-4">
            {/* Upcoming Tournaments */}
            <div className="glass-card p-4">
                <h3 className="text-white text-xs font-semibold uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Calendar size={12} className="text-brand-400" /> Upcoming Tournaments
                </h3>
                {announcementsLoading ? (
                    <p className="text-slate-500 text-xs">Loading...</p>
                ) : announcements.length > 0 ? (
                    <div className="space-y-3">
                        {announcements.map((ann) => (
                            <Link key={ann.id} href={`/announcements`}>
                                <div className="p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer border border-slate-200">
                                    <p className="text-white text-xs font-semibold line-clamp-2">{ann.title}</p>
                                    <p className="text-slate-400 text-[10px] mt-1">
                                        {safeTimeAgo(ann.event_date)}
                                    </p>
                                    {ann.location && (
                                        <p className="text-slate-500 text-[10px] mt-1">📍 {ann.location}</p>
                                    )}
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <p className="text-slate-500 text-xs">No upcoming tournaments</p>
                )}
                <Link href="/announcements" className="text-brand-400 hover:text-brand-300 text-xs mt-3 block underline">
                    View all announcements →
                </Link>
            </div>

            {/* Latest Announcements */}
            <div className="glass-card p-4">
                <h3 className="text-white text-xs font-semibold uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Megaphone size={12} className="text-accent-400" /> Latest Announcements
                </h3>
                {announcementsLoading ? (
                    <p className="text-slate-500 text-xs">Loading...</p>
                ) : announcements.length > 0 ? (
                    <div className="space-y-3">
                        {announcements.slice(0, 2).map((ann) => (
                            <Link key={ann.id} href={`/announcements`}>
                                <div className="p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer border border-slate-200">
                                    <div className="flex items-start gap-2">
                                        <span className="px-2 py-0.5 bg-accent-500/20 text-accent-400 text-[9px] font-semibold rounded whitespace-nowrap mt-0.5">
                                            {ann.announcement_type || 'News'}
                                        </span>
                                    </div>
                                    <p className="text-white text-xs font-semibold line-clamp-2 mt-1">{ann.title}</p>
                                    <p className="text-slate-400 text-[10px] mt-1">{ann.sport}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <p className="text-slate-500 text-xs">No announcements yet</p>
                )}
            </div>

            {/* People You May Know */}
            <div className="glass-card p-4">
                <h3 className="text-white text-xs font-semibold uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Users size={12} className="text-brand-400" /> People You May Know
                </h3>
                <div className="space-y-3">
                    {suggestedUsers.length > 0 ? suggestedUsers.map((u) => (
                        <div key={u.user_id} className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg gradient-brand flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                                {u.name.charAt(0)}
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-white text-xs font-medium truncate">{u.name}</p>
                                <p className="text-slate-400 text-xs capitalize truncate">{u.role}</p>
                            </div>
                        </div>
                    )) : (
                        <p className="text-slate-500 text-xs">More users coming soon</p>
                    )}
                </div>
            </div>
        </aside>
    );
}
