'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/layout/Sidebar';
import RightPanel from '@/components/layout/RightPanel';
import { analyticsService } from '@/services/index';
import { Zap, Flame, Award, TrendingUp, Loader2 } from 'lucide-react';
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer } from 'recharts';

interface AnalyticsMetric {
    stamina_score?: number;
    strength_score?: number;
    skill_score?: number;
    performance_index?: number;
}

export default function AnalyticsPage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();
    const [metrics, setMetrics] = useState<AnalyticsMetric | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!isLoading && !user) router.push('/login');
    }, [user, isLoading]);

    useEffect(() => {
        if (!user) return;
        analyticsService.getPerformanceMetrics()
            .then(data => setMetrics(data ?? {}))
            .catch(err => {
                console.error('Failed to load analytics:', err);
                setError('Failed to load analytics data. Please try again later.');
                setMetrics({});
            })
            .finally(() => setLoading(false));
    }, [user]);

    const performanceCards = metrics ? [
        { label: 'Stamina Score', value: metrics.stamina_score ?? 0, icon: Zap, color: 'from-cyan-600 to-blue-600' },
        { label: 'Strength Score', value: metrics.strength_score ?? 0, icon: Flame, color: 'from-red-600 to-orange-600' },
        { label: 'Skill Score', value: metrics.skill_score ?? 0, icon: Award, color: 'from-yellow-500 to-orange-500' },
        { label: 'Performance Index', value: metrics.performance_index ?? 0, icon: TrendingUp, color: 'from-brand-600 to-brand-800' },
    ] : [];

    const radarData = [
        { metric: 'Stamina', value: Number(metrics?.stamina_score ?? 0), fullMark: 100 },
        { metric: 'Strength', value: Number(metrics?.strength_score ?? 0), fullMark: 100 },
        { metric: 'Skill', value: Number(metrics?.skill_score ?? 0), fullMark: 100 },
    ];

    return (
        <div className="min-h-screen bg-surface-900">
            <Navbar />
            <div className="flex max-w-7xl mx-auto px-4 pt-20 gap-4">
                <Sidebar />
                <main className="flex-1 min-w-0 py-4 space-y-5 animate-fade-in">
                    <div className="flex items-center gap-2 mb-2">
                        <TrendingUp size={20} className="text-brand-400" />
                        <h1 className="text-white font-bold text-xl">Athlete Performance</h1>
                    </div>

                    {loading ? (
                        <div className="flex justify-center py-12"><Loader2 size={32} className="animate-spin text-brand-400" /></div>
                    ) : error ? (
                        <div className="glass-card p-6 text-center">
                            <p className="text-red-400">{error}</p>
                        </div>
                    ) : !metrics || Object.keys(metrics).length === 0 ? (
                        <div className="glass-card p-6 text-center">
                            <p className="text-slate-400">No analytics data available yet. Complete more performances to see your metrics.</p>
                        </div>
                    ) : (
                        <>
                            {/* Performance metric cards */}
                            <div className="grid grid-cols-4 gap-3">
                                {performanceCards.map(({ label, value, icon: Icon, color }) => (
                                    <div key={label} className="glass-card p-4 flex flex-col gap-3 hover:scale-105 transition-transform">
                                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center`}>
                                            <Icon size={18} className="text-white" />
                                        </div>
                                        <div>
                                            <p className="text-slate-400 text-xs">{label}</p>
                                            <p className="text-white font-black text-2xl">{Number(value ?? 0).toFixed(1)}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Performance breakdown */}
                            <div className="glass-card p-5">
                                <h2 className="text-white font-semibold mb-4 text-sm">Performance Breakdown</h2>
                                <div className="space-y-4">
                                        {metrics && [
                                        { label: 'Stamina', value: metrics.stamina_score, desc: 'Endurance & Cardiovascular Performance' },
                                        { label: 'Strength', value: metrics.strength_score, desc: 'Force & Contact Sport Capability' },
                                        { label: 'Skill', value: metrics.skill_score, desc: 'Technical Achievement Level' },
                                    ].map(({ label, value, desc }) => (
                                        <div key={label}>
                                            <div className="flex justify-between mb-2">
                                                <span className="text-slate-300 text-sm font-medium">{label}</span>
                                                <span className="text-brand-400 font-bold">{Number(value ?? 0).toFixed(1)}/100</span>
                                            </div>
                                            <div className="w-full bg-surface-800 rounded-full h-2">
                                                <div
                                                    className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-600 transition-all duration-500"
                                                    style={{ width: `${Number(value ?? 0)}%` }}
                                                />
                                            </div>
                                            <p className="text-slate-500 text-xs mt-1">{desc}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="glass-card p-5">
                                <h2 className="text-white font-semibold mb-4 text-sm">Radar View</h2>
                                <div className="h-72">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <RadarChart data={radarData}>
                                            <PolarGrid stroke="#334155" />
                                            <PolarAngleAxis dataKey="metric" stroke="#cbd5e1" />
                                            <PolarRadiusAxis angle={90} domain={[0, 100]} stroke="#64748b" />
                                            <Radar name="Score" dataKey="value" stroke="#22d3ee" fill="#22d3ee" fillOpacity={0.5} />
                                        </RadarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            {/* Overall Index */}
                            <div className="glass-card p-5">
                                <h2 className="text-white font-semibold mb-4 text-sm">Performance Index</h2>
                                <div className="flex items-center gap-8">
                                    <div className="w-40 h-40 rounded-full bg-gradient-to-br from-brand-600 to-brand-800 flex items-center justify-center flex-shrink-0">
                                        <div className="text-center">
                                            <p className="text-brand-100 text-sm font-semibold">Overall</p>
                                            <p className="text-white text-4xl font-black">{Number(metrics?.performance_index ?? 0).toFixed(1)}</p>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-slate-300 text-sm mb-3">
                                            Your performance index is a weighted calculation based on your stamina, strength, and skill scores.
                                        </p>
                                        <div className="space-y-2">
                                            <p className="text-slate-400 text-xs">
                                                • 40% based on Skill Score
                                            </p>
                                            <p className="text-slate-400 text-xs">
                                                • 30% based on Strength Score
                                            </p>
                                            <p className="text-slate-400 text-xs">
                                                • 30% based on Stamina Score
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </main>
                <RightPanel />
            </div>
        </div>
    );
}
