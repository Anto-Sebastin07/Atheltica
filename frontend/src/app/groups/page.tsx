'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/layout/Sidebar';
import RightPanel from '@/components/layout/RightPanel';
import { groupService } from '@/services/index';
import { Users2, Plus, X, Loader2, UserCheck, LogOut } from 'lucide-react';

export default function GroupsPage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();
    const [groups, setGroups] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [creating, setCreating] = useState(false);
    const [form, setForm] = useState({ group_name: '', description: '', sport: '' });
    // Track membership per group: { [groupId]: boolean }
    const [membership, setMembership] = useState<Record<string, boolean>>({});
    const [acting, setActing] = useState<string | null>(null);

    useEffect(() => {
        if (!isLoading && !user) router.push('/login');
    }, [user, isLoading]);

    useEffect(() => {
        groupService.getGroups().then((gs) => {
            setGroups(gs);
            // Check membership for each group
            gs.forEach((g: any) => {
                groupService.getMembership(g.group_id)
                    .then(m => setMembership(prev => ({ ...prev, [g.group_id]: m.is_member })))
                    .catch(() => { });
            });
        }).finally(() => setLoading(false));
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreating(true);
        try {
            const g = await groupService.createGroup(form);
            setGroups([g, ...groups]);
            // Creator is auto-joined
            setMembership(prev => ({ ...prev, [g.group_id]: true }));
            setShowForm(false);
            setForm({ group_name: '', description: '', sport: '' });
        } finally { setCreating(false); }
    };

    const toggleMembership = async (groupId: string, isMember: boolean) => {
        setActing(groupId);
        try {
            const result = isMember
                ? await groupService.leaveGroup(groupId)
                : await groupService.joinGroup(groupId);
            setMembership(prev => ({ ...prev, [groupId]: result.is_member }));
            setGroups(prev => prev.map(g =>
                g.group_id === groupId ? { ...g, members_count: result.members_count } : g
            ));
        } catch (err: any) {
            alert(err?.response?.data?.detail || 'Action failed');
        } finally {
            setActing(null);
        }
    };

    const sportColors: Record<string, string> = {
        football: 'from-green-600 to-green-800',
        basketball: 'from-orange-500 to-red-700',
        athletics: 'from-blue-600 to-blue-800',
        swimming: 'from-cyan-600 to-blue-700',
        tennis: 'from-yellow-500 to-yellow-700',
        default: 'from-brand-600 to-brand-800',
    };

    return (
        <div className="min-h-screen bg-surface-900">
            <Navbar />
            <div className="flex max-w-7xl mx-auto px-4 pt-20 gap-4">
                <Sidebar />
                <main className="flex-1 min-w-0 py-4 space-y-4 animate-fade-in">
                    <div className="glass-card p-5">
                        <div className="flex items-center justify-between mb-5">
                            <div className="flex items-center gap-2">
                                <Users2 size={18} className="text-brand-400" />
                                <h1 className="text-white font-bold text-lg">Groups & Communities</h1>
                            </div>
                            <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-1.5 text-xs">
                                {showForm ? <><X size={12} /> Cancel</> : <><Plus size={12} /> Create Group</>}
                            </button>
                        </div>

                        {showForm && (
                            <form onSubmit={handleCreate} className="glass-card p-4 mb-5 space-y-3">
                                <h3 className="text-white font-semibold text-sm">Create a New Community</h3>
                                {[['group_name', 'Group Name'], ['sport', 'Sport'], ['description', 'Description']].map(([key, label]) => (
                                    <div key={key}>
                                        <label className="text-slate-400 text-xs mb-1 block">{label}</label>
                                        <input value={(form as any)[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="input-field text-sm" placeholder={label} />
                                    </div>
                                ))}
                                <button type="submit" disabled={creating} className="btn-primary text-xs flex items-center gap-1.5">
                                    {creating && <Loader2 size={12} className="animate-spin" />} Create Group
                                </button>
                            </form>
                        )}

                        {loading ? (
                            <div className="flex justify-center py-8"><Loader2 size={24} className="animate-spin text-brand-400" /></div>
                        ) : groups.length === 0 ? (
                            <div className="text-center py-10">
                                <Users2 size={32} className="mx-auto text-slate-600 mb-2" />
                                <p className="text-slate-400 text-sm">No groups yet. Create your sport community!</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-4">
                                {groups.map((group) => {
                                    const sport = (group.sport || '').toLowerCase();
                                    const gradient = sportColors[sport] || sportColors.default;
                                    return (
                                        <div key={group.group_id} className="glass-card-hover overflow-hidden cursor-pointer group">
                                            <div className={`h-20 bg-gradient-to-br ${gradient} relative flex items-center justify-center`}>
                                                <Users2 size={28} className="text-white/30" />
                                                {group.sport && (
                                                    <span className="absolute top-2 right-2 badge bg-black/30 text-white text-xs">{group.sport}</span>
                                                )}
                                            </div>
                                            <div className="p-3.5">
                                                <h3 className="text-white font-semibold text-sm group-hover:text-brand-400 transition-colors">{group.group_name}</h3>
                                                {group.description && <p className="text-slate-400 text-xs mt-1 line-clamp-2">{group.description}</p>}
                                                <div className="flex items-center justify-between mt-3">
                                                    <span className="text-slate-500 text-xs">{group.members_count} member{group.members_count !== 1 ? 's' : ''}</span>
                                                    <button
                                                        onClick={() => toggleMembership(group.group_id, !!membership[group.group_id])}
                                                        disabled={acting === group.group_id}
                                                        className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-lg transition-all disabled:opacity-50 ${membership[group.group_id]
                                                                ? 'bg-surface-600 text-slate-300 hover:bg-red-500/20 hover:text-red-400'
                                                                : 'gradient-brand text-white hover:opacity-80'
                                                            }`}
                                                    >
                                                        {acting === group.group_id ? (
                                                            <Loader2 size={10} className="animate-spin" />
                                                        ) : membership[group.group_id] ? (
                                                            <><LogOut size={10} /> Leave</>
                                                        ) : (
                                                            <><UserCheck size={10} /> Join</>
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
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
