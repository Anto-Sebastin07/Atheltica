'use client';

import { useState, useEffect } from 'react';
import { talentService } from '@/services/index';
import { Star, Loader, Trophy } from 'lucide-react';
import Link from 'next/link';

interface TalentAthlete {
    user_id: string;
    name: string;
    sport: string;
    talent_level: string;
    performance_index: number;
    skill_score: number;
    strength_score: number;
    stamina_score: number;
    recommended_role?: string;
}

const TALENT_COLORS = {
    'Elite': 'from-yellow-500 to-amber-500',
    'Competitive': 'from-purple-500 to-pink-500',
    'Developing': 'from-blue-500 to-cyan-500',
    'Beginner': 'from-slate-500 to-slate-600',
};

const getTalentBadgeColor = (level: string) => {
    return TALENT_COLORS[level as keyof typeof TALENT_COLORS] || TALENT_COLORS['Beginner'];
};

export default function ScoutsPage() {
    const [athletes, setAthletes] = useState<TalentAthlete[]>([]);
    const [loading, setLoading] = useState(true);
    const [minPerformance, setMinPerformance] = useState(70);
    const [selectedSport, setSelectedSport] = useState<string>('All');

    useEffect(() => {
        const loadTalents = async () => {
            setLoading(true);
            try {
                const data = await talentService.getTalentAlerts(minPerformance, 100);
                setAthletes(data);
            } catch (error) {
                console.error('Failed to load talent alerts:', error);
            } finally {
                setLoading(false);
            }
        };
        loadTalents();
    }, [minPerformance]);

    const sports = ['All', ...Array.from(new Set(athletes.map(a => a.sport)))];
    const filteredAthletes = selectedSport === 'All'
        ? athletes
        : athletes.filter(a => a.sport === selectedSport);

    return (
        <div className="flex-1 h-full overflow-y-auto">
            <div className="max-w-7xl mx-auto px-6 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-white mb-2">Talent Scouts</h1>
                    <p className="text-slate-400">Discover high-performing athletes</p>
                </div>

                {/* Filters */}
                <div className="glass-card p-6 mb-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Performance Threshold */}
                        <div>
                            <label className="block text-white font-semibold mb-2">
                                Minimum Performance Index
                            </label>
                            <div className="flex items-center gap-4">
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={minPerformance}
                                    onChange={(e) => setMinPerformance(parseInt(e.target.value))}
                                    className="flex-1"
                                />
                                <span className="text-brand-400 font-bold text-lg w-12">{minPerformance}</span>
                            </div>
                        </div>

                        {/* Sport Filter */}
                        <div>
                            <label className="block text-white font-semibold mb-2">Filter by Sport</label>
                            <select
                                value={selectedSport}
                                onChange={(e) => setSelectedSport(e.target.value)}
                                className="w-full px-4 py-2 bg-slate-50 text-slate-900 rounded-lg border border-slate-200 focus:border-brand-500 focus:outline-none transition"
                            >
                                {sports.map(sport => (
                                    <option key={sport} value={sport}>{sport}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Athletes Grid */}
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader size={32} className="animate-spin text-brand-500" />
                    </div>
                ) : filteredAthletes.length === 0 ? (
                    <div className="glass-card p-12 text-center">
                        <Trophy size={48} className="mx-auto mb-4 text-slate-400" />
                        <p className="text-slate-400 text-lg">No athletes found with selected criteria</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredAthletes.map((athlete) => (
                            <div
                                key={athlete.user_id}
                                className="glass-card overflow-hidden hover:border-brand-500 transition"
                            >
                                {/* Talent Level Banner */}
                                <div className={`h-2 bg-gradient-to-r ${getTalentBadgeColor(athlete.talent_level)}`} />

                                <div className="p-6">
                                    {/* Header */}
                                    <div className="mb-4">
                                        <div className="flex items-start justify-between mb-2">
                                            <h3 className="text-xl font-bold text-white">{athlete.name}</h3>
                                            <div className="flex items-center gap-1">
                                                <Star size={16} className="fill-yellow-500 text-yellow-500" />
                                                <span className="text-amber-400 font-semibold text-sm">
                                                    {athlete.performance_index.toFixed(0)}
                                                </span>
                                            </div>
                                        </div>

                                        <p className="text-slate-400 text-sm mb-1">{athlete.sport}</p>
                                        <div className="flex items-center gap-2">
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r ${getTalentBadgeColor(athlete.talent_level)} text-white`}>
                                                {athlete.talent_level}
                                            </span>
                                            {athlete.recommended_role && (
                                                <span className="px-2 py-1 rounded bg-slate-100 text-slate-600 text-xs">
                                                    {athlete.recommended_role}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Metrics */}
                                    <div className="space-y-3 mb-4 pb-4 border-b border-slate-200">
                                        {[
                                            { label: 'Skill', value: athlete.skill_score, color: 'bg-amber-500' },
                                            { label: 'Strength', value: athlete.strength_score, color: 'bg-red-500' },
                                            { label: 'Stamina', value: athlete.stamina_score, color: 'bg-cyan-500' },
                                        ].map(({ label, value, color }) => (
                                            <div key={label}>
                                                <div className="flex justify-between text-sm mb-1">
                                                    <span className="text-slate-300">{label}</span>
                                                    <span className="text-white font-semibold">{value.toFixed(0)}</span>
                                                </div>
                                                <div className="w-full bg-slate-200 rounded-full h-2">
                                                    <div
                                                        className={`${color} h-2 rounded-full transition`}
                                                        style={{ width: `${value}%` }}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Action Button */}
                                    <Link
                                        href={`/profile`}
                                        className="w-full text-center px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition font-semibold text-sm"
                                    >
                                        View Profile
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Summary */}
                {!loading && filteredAthletes.length > 0 && (
                    <div className="mt-8 glass-card p-4 text-center">
                        <p className="text-slate-400">
                            Showing <span className="text-brand-400 font-semibold">{filteredAthletes.length}</span> talented athletes
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
