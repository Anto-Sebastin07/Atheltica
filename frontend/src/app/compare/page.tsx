'use client';

import { useState, useEffect } from 'react';
import { userService } from '@/services/index';
import api from '@/lib/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { Search, Loader } from 'lucide-react';
import Link from 'next/link';

interface Athlete {
    user_id: string;
    name: string;
    stamina_score?: number;
    strength_score?: number;
    skill_score?: number;
    performance_index?: number;
    talent_level: string;
    recommended_role?: string;
}

interface ComparisonData {
    user1: Athlete;
    user2: Athlete;
}

export default function ComparePage() {
    const [users, setUsers] = useState<Athlete[]>([]);
    const [selectedUser1, setSelectedUser1] = useState<string>('');
    const [selectedUser2, setSelectedUser2] = useState<string>('');
    const [comparison, setComparison] = useState<ComparisonData | null>(null);
    const [metrics1, setMetrics1] = useState<Athlete | null>(null);
    const [metrics2, setMetrics2] = useState<Athlete | null>(null);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadUsers = async () => {
            try {
                const allUsers = await userService.getAllUsers(0, 100);
                setUsers(allUsers ?? []);
            } catch (error) {
                console.error('Failed to load users:', error);
                setError('Failed to load users. Please try again later.');
            }
        };
        loadUsers();
    }, []);

    const fetchMetrics = async (userId: string) => {
        const res = await api.get(`/analytics/${userId}`);
        return res.data;
    };

    const handleCompare = async () => {
        if (!selectedUser1 || !selectedUser2) {
            setError('Please select two athletes to compare');
            return;
        }

        if (selectedUser1 === selectedUser2) {
            setError('Please select two different athletes');
            return;
        }

        setError(null);
        setLoading(true);
        try {
            const athlete1 = users.find((u) => u.user_id === selectedUser1);
            const athlete2 = users.find((u) => u.user_id === selectedUser2);

            if (!athlete1 || !athlete2) {
                setError('Selected athletes could not be found');
                setComparison(null);
                setMetrics1(null);
                setMetrics2(null);
                return;
            }

            const athlete1Metrics = await fetchMetrics(athlete1.user_id);
            const athlete2Metrics = await fetchMetrics(athlete2.user_id);

            setMetrics1(athlete1Metrics);
            setMetrics2(athlete2Metrics);

            setComparison({
                user1: {
                    ...athlete1,
                    ...athlete1Metrics,
                    user_id: athlete1.user_id,
                    name: athlete1.name,
                    talent_level: athlete1Metrics?.talent_level ?? 'Beginner',
                },
                user2: {
                    ...athlete2,
                    ...athlete2Metrics,
                    user_id: athlete2.user_id,
                    name: athlete2.name,
                    talent_level: athlete2Metrics?.talent_level ?? 'Beginner',
                },
            });
        } catch (error) {
            console.error('Failed to compare athletes:', error);
            setError('Failed to compare athletes. Please try again later.');
            setComparison(null);
            setMetrics1(null);
            setMetrics2(null);
        } finally {
            setLoading(false);
        }
    };

    const filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const radarData = comparison ? [
        {
            metric: 'Stamina',
            [comparison.user1.name]: metrics1?.stamina_score ?? 0,
            [comparison.user2.name]: metrics2?.stamina_score ?? 0,
            fullMark: 100,
        },
        {
            metric: 'Strength',
            [comparison.user1.name]: metrics1?.strength_score ?? 0,
            [comparison.user2.name]: metrics2?.strength_score ?? 0,
            fullMark: 100,
        },
        {
            metric: 'Skill',
            [comparison.user1.name]: metrics1?.skill_score ?? 0,
            [comparison.user2.name]: metrics2?.skill_score ?? 0,
            fullMark: 100,
        },
        {
            metric: 'Performance',
            [comparison.user1.name]: metrics1?.performance_index ?? 0,
            [comparison.user2.name]: metrics2?.performance_index ?? 0,
            fullMark: 100,
        },
    ] : [];

    return (
        <div className="flex-1 h-full overflow-y-auto">
            <div className="max-w-7xl mx-auto px-6 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-white mb-2">Compare Athletes</h1>
                    <p className="text-slate-400">Compare performance metrics side by side</p>
                </div>

                {/* Selection Section */}
                <div className="glass-card p-6 mb-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        {/* Athlete 1 Selection */}
                        <div>
                            <label className="block text-white font-semibold mb-2">Select Athlete 1</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-3 text-slate-400" size={18} />
                                <input
                                    type="text"
                                    placeholder="Search athletes..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-brand-500 focus:outline-none transition"
                                />
                            </div>
                            <div className="mt-2 max-h-48 overflow-y-auto">
                                {filteredUsers.map((user) => (
                                    <button
                                        key={user.user_id}
                                        onClick={() => setSelectedUser1(user.user_id)}
                                        className={`w-full text-left px-4 py-2 rounded mt-1 transition ${
                                            selectedUser1 === user.user_id
                                                ? 'bg-brand-600 text-white'
                                                : 'bg-slate-600 text-slate-100 hover:bg-slate-500'
                                        }`}
                                    >
                                        {user.name}
                                    </button>
                                ))}
                            </div>
                            {selectedUser1 && (
                                <div className="mt-2 text-sm text-brand-400">
                                    Selected: {users.find(u => u.user_id === selectedUser1)?.name}
                                </div>
                            )}
                        </div>

                        {/* Athlete 2 Selection */}
                        <div>
                            <label className="block text-white font-semibold mb-2">Select Athlete 2</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-3 text-slate-400" size={18} />
                                <input
                                    type="text"
                                    placeholder="Search athletes..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-brand-500 focus:outline-none transition"
                                />
                            </div>
                            <div className="mt-2 max-h-48 overflow-y-auto">
                                {filteredUsers.map((user) => (
                                    <button
                                        key={user.user_id}
                                        onClick={() => setSelectedUser2(user.user_id)}
                                        className={`w-full text-left px-4 py-2 rounded mt-1 transition ${
                                            selectedUser2 === user.user_id
                                                ? 'bg-brand-600 text-white'
                                                : 'bg-slate-600 text-slate-100 hover:bg-slate-500'
                                        }`}
                                    >
                                        {user.name}
                                    </button>
                                ))}
                            </div>
                            {selectedUser2 && (
                                <div className="mt-2 text-sm text-brand-400">
                                    Selected: {users.find(u => u.user_id === selectedUser2)?.name}
                                </div>
                            )}
                        </div>
                    </div>

                    <button
                        onClick={handleCompare}
                        disabled={!selectedUser1 || !selectedUser2 || loading}
                        className="w-full px-6 py-3 bg-brand-600 text-white font-semibold rounded-lg hover:bg-brand-700 disabled:bg-slate-600 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
                    >
                        {loading && <Loader size={18} className="animate-spin" />}
                        {loading ? 'Comparing...' : 'Compare Athletes'}
                    </button>
                </div>

                {error && (
                    <div className="glass-card p-4 mb-6 border border-red-500 bg-red-500/10">
                        <p className="text-red-400">{error}</p>
                    </div>
                )}

                {/* Comparison Results */}
                {comparison && (
                    <div className="space-y-8">
                        {/* Radar Chart */}
                        <div className="glass-card p-6">
                            <h2 className="text-xl font-bold text-white mb-4">Performance Radar</h2>
                            <ResponsiveContainer width="100%" height={400}>
                                <RadarChart data={radarData}>
                                    <PolarGrid stroke="#475569" />
                                    <PolarAngleAxis dataKey="metric" stroke="#CBD5E1" />
                                    <PolarRadiusAxis stroke="#475569" domain={[0, 100]} />
                                    <Radar
                                        name={comparison.user1.name}
                                        dataKey={comparison.user1.name}
                                        stroke="#3B82F6"
                                        fill="#3B82F6"
                                        fillOpacity={0.6}
                                    />
                                    <Radar
                                        name={comparison.user2.name}
                                        dataKey={comparison.user2.name}
                                        stroke="#8B5CF6"
                                        fill="#8B5CF6"
                                        fillOpacity={0.6}
                                    />
                                    <Legend />
                                </RadarChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Side-by-side Stats */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {[comparison.user1, comparison.user2].map((athlete) => (
                                <div key={athlete.user_id} className="glass-card p-6">
                                    <div className="mb-4">
                                        <h3 className="text-2xl font-bold text-white">{athlete.name}</h3>
                                        <p className="text-brand-400 font-semibold">{athlete.talent_level}</p>
                                        {athlete.recommended_role && (
                                            <p className="text-slate-400 text-sm">Recommended: {athlete.recommended_role}</p>
                                        )}
                                    </div>

                                    <div className="space-y-3">
                                        <div>
                                            <div className="flex justify-between mb-1">
                                                <span className="text-slate-300">Stamina</span>
                                                <span className="text-white font-semibold">{Number(athlete.stamina_score ?? 0).toFixed(1)}</span>
                                            </div>
                                            <div className="w-full bg-slate-700 rounded-full h-2">
                                                <div
                                                    className="bg-cyan-500 h-2 rounded-full transition"
                                                    style={{ width: `${Number(athlete.stamina_score ?? 0)}%` }}
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <div className="flex justify-between mb-1">
                                                <span className="text-slate-300">Strength</span>
                                                <span className="text-white font-semibold">{Number(athlete.strength_score ?? 0).toFixed(1)}</span>
                                            </div>
                                            <div className="w-full bg-slate-700 rounded-full h-2">
                                                <div
                                                    className="bg-red-500 h-2 rounded-full transition"
                                                    style={{ width: `${Number(athlete.strength_score ?? 0)}%` }}
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <div className="flex justify-between mb-1">
                                                <span className="text-slate-300">Skill</span>
                                                <span className="text-white font-semibold">{Number(athlete.skill_score ?? 0).toFixed(1)}</span>
                                            </div>
                                            <div className="w-full bg-slate-700 rounded-full h-2">
                                                <div
                                                    className="bg-amber-500 h-2 rounded-full transition"
                                                    style={{ width: `${Number(athlete.skill_score ?? 0)}%` }}
                                                />
                                            </div>
                                        </div>

                                        <div className="pt-2 border-t border-slate-600">
                                            <div className="flex justify-between">
                                                <span className="text-slate-300 font-semibold">Overall Index</span>
                                                <span className="text-brand-400 font-bold text-lg">
                                                    {Number(athlete.performance_index ?? 0).toFixed(1)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <Link
                                        href={`/profile`}
                                        className="mt-4 block text-center px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition text-sm"
                                    >
                                        View Profile
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {!comparison && selectedUser1 && selectedUser2 && !loading && (
                    <div className="glass-card p-6 text-center">
                        <p className="text-slate-400">Click "Compare Athletes" to see the comparison</p>
                    </div>
                )}
            </div>
        </div>
    );
}
