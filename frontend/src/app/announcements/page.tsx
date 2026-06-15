'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/layout/Sidebar';
import RightPanel from '@/components/layout/RightPanel';
import { Megaphone, MapPin, Calendar, Trophy, Loader2, ExternalLink } from 'lucide-react';
import { safeDateFormat } from '@/lib/dateUtils';

// Placeholder service for announcements
const announcementService = {
    async getAnnouncements(sport?: string) {
        // This will connect to the real API once backend endpoints are tested
        return [
            {
                announcement_id: '1',
                title: 'National Football Championship',
                sport: 'Football',
                location: 'National Stadium',
                event_date: new Date(2026, 3, 15),
                prize: 500000,
                registration_link: 'https://example.com/register',
                description: 'The most prestigious football championship in the nation.',
                announcement_type: 'championship',
            },
            {
                announcement_id: '2',
                title: 'State Swimming Trials',
                sport: 'Swimming',
                location: 'Olympic Pool Complex',
                event_date: new Date(2026, 2, 20),
                prize: 100000,
                registration_link: 'https://example.com/register',
                description: 'Qualify for the national swimming team.',
                announcement_type: 'tournament',
            },
            {
                announcement_id: '3',
                title: 'Cricket Cluster Championship',
                sport: 'Cricket',
                location: 'Karunya Stadium',
                event_date: new Date(2026, 4, 12),
                prize: 250000,
                registration_link: 'https://example.com/register',
                description: 'Cluster-level cricket tournament with prize money.',
                announcement_type: 'tournament',
            },
        ];
    },
};

export default function AnnouncementsPage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();
    const [announcements, setAnnouncements] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedSport, setSelectedSport] = useState<string | null>(null);

    useEffect(() => {
        if (!isLoading && !user) router.push('/login');
    }, [user, isLoading]);

    useEffect(() => {
        if (!user) return;
        announcementService.getAnnouncements(selectedSport || undefined)
            .then(setAnnouncements)
            .finally(() => setLoading(false));
    }, [user, selectedSport]);

    const sports = Array.from(new Set(announcements.map(a => a.sport)));
    const filtered = !selectedSport ? announcements : announcements.filter(a => a.sport === selectedSport);

    return (
        <div className="min-h-screen bg-surface-900">
            <Navbar />
            <div className="flex max-w-7xl mx-auto px-4 pt-20 gap-4">
                <Sidebar />
                <main className="flex-1 min-w-0 py-4 space-y-5 animate-fade-in">
                    <div className="flex items-center gap-2 mb-2">
                        <Megaphone size={20} className="text-brand-400" />
                        <h1 className="text-white font-bold text-xl">Announcements & Events</h1>
                    </div>

                    {/* Sport filter */}
                    <div className="flex gap-2 overflow-x-auto pb-2">
                        <button
                            onClick={() => setSelectedSport(null)}
                            className={`px-4 py-2 rounded-lg whitespace-nowrap transition-all ${
                                selectedSport === null
                                    ? 'bg-brand-600 text-white'
                                    : 'bg-surface-800 text-slate-300 hover:bg-surface-700'
                            }`}
                        >
                            All Sports
                        </button>
                        {sports.map(sport => (
                            <button
                                key={sport}
                                onClick={() => setSelectedSport(sport)}
                                className={`px-4 py-2 rounded-lg whitespace-nowrap transition-all ${
                                    selectedSport === sport
                                        ? 'bg-brand-600 text-white'
                                        : 'bg-surface-800 text-slate-300 hover:bg-surface-700'
                                }`}
                            >
                                {sport}
                            </button>
                        ))}
                    </div>

                    {loading ? (
                        <div className="flex justify-center py-12">
                            <Loader2 size={32} className="animate-spin text-brand-400" />
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="glass-card p-12 text-center">
                            <Megaphone size={40} className="text-slate-500 mx-auto mb-3" />
                            <p className="text-slate-400">No announcements found for {selectedSport || 'any sport'}.</p>
                        </div>
                    ) : (
                        <div className="grid gap-4">
                            {filtered.map(announcement => (
                                <div
                                    key={announcement.announcement_id}
                                    className="glass-card p-5 hover:border-brand-500/50 transition-all group"
                                >
                                    <div className="flex items-start justify-between mb-3">
                                        <div>
                                            <h2 className="text-white font-bold text-lg group-hover:text-brand-400 transition">
                                                {announcement.title}
                                            </h2>
                                            <p className="text-slate-400 text-sm">{announcement.announcement_type === 'championship' ? '🏆 Championship' : '🎯 Tournament'}</p>
                                        </div>
                                        {announcement.prize && (
                                            <div className="bg-brand-600/20 border border-brand-500/30 px-3 py-2 rounded-lg">
                                                <p className="text-brand-400 font-bold text-sm">₹{(announcement.prize / 100000).toFixed(1)}L Prize</p>
                                            </div>
                                        )}
                                    </div>

                                    {announcement.description && (
                                        <p className="text-slate-300 text-sm mb-4">{announcement.description}</p>
                                    )}

                                    <div className="grid grid-cols-3 gap-4 mb-4">
                                        {announcement.location && (
                                            <div className="flex items-center gap-2">
                                                <MapPin size={16} className="text-slate-500" />
                                                <span className="text-slate-400 text-xs">{announcement.location}</span>
                                            </div>
                                        )}
                                        {announcement.event_date && (
                                            <div className="flex items-center gap-2">
                                                <Calendar size={16} className="text-slate-500" />
                                                <span className="text-slate-400 text-xs">
                                                    {safeDateFormat(announcement.event_date, 'MMM dd, yyyy')}
                                                </span>
                                            </div>
                                        )}
                                        <div className="flex items-center gap-2">
                                            <Trophy size={16} className="text-slate-500" />
                                            <span className="text-slate-400 text-xs">{announcement.sport}</span>
                                        </div>
                                    </div>

                                    {announcement.registration_link && (
                                        <a
                                            href={announcement.registration_link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium"
                                        >
                                            Register Now
                                            <ExternalLink size={14} />
                                        </a>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </main>
                <RightPanel />
            </div>
        </div>
    );
}
