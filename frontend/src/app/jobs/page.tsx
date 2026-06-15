'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/layout/Sidebar';
import RightPanel from '@/components/layout/RightPanel';
import { jobService } from '@/services/index';
import { Briefcase, MapPin, Plus, X, Loader2 } from 'lucide-react';
import { safeTimeAgo } from '@/lib/dateUtils';

export default function JobsPage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();
    const [jobs, setJobs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [posting, setPosting] = useState(false);
    const [form, setForm] = useState({ company_name: '', role: '', description: '', location: '', job_type: 'full-time', sport: '', salary_range: '' });
    const [applied, setApplied] = useState<Set<string>>(new Set());
    const [applying, setApplying] = useState<string | null>(null);

    useEffect(() => {
        if (!isLoading && !user) router.push('/login');
    }, [user, isLoading]);

    useEffect(() => {
        jobService.getJobs().then(setJobs).finally(() => setLoading(false));
        // Load existing applications so Apply button shows correct state
        jobService.getMyApplications()
            .then((apps: any[]) => setApplied(new Set(apps.map(a => a.job_id))))
            .catch(() => { });
    }, []);

    const handlePost = async (e: React.FormEvent) => {
        e.preventDefault();
        setPosting(true);
        try {
            const job = await jobService.createJob(form);
            setJobs([job, ...jobs]);
            setShowForm(false);
            setForm({ company_name: '', role: '', description: '', location: '', job_type: 'full-time', sport: '', salary_range: '' });
        } finally { setPosting(false); }
    };

    const handleApply = async (jobId: string) => {
        setApplying(jobId);
        try {
            await jobService.applyToJob(jobId);
            setApplied(prev => new Set(Array.from(prev).concat(jobId)));
        } catch (err: any) {
            alert(err?.response?.data?.detail || 'Could not apply');
        } finally {
            setApplying(null);
        }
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
                                <Briefcase size={18} className="text-brand-400" />
                                <h1 className="text-white font-bold text-lg">Opportunities</h1>
                            </div>
                            <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-1.5 text-xs">
                                {showForm ? <><X size={12} /> Cancel</> : <><Plus size={12} /> Post Job</>}
                            </button>
                        </div>

                        {showForm && (
                            <form onSubmit={handlePost} className="glass-card p-4 mb-5 space-y-3">
                                <h3 className="text-white font-semibold text-sm">Post a New Role</h3>
                                <div className="grid grid-cols-2 gap-3">
                                    {[['company_name', 'Company Name'], ['role', 'Role Title'], ['sport', 'Sport'], ['location', 'Location'], ['salary_range', 'Salary Range'], ['job_type', 'Job Type']].map(([key, label]) => (
                                        <div key={key}>
                                            <label className="text-slate-400 text-xs mb-1 block">{label}</label>
                                            <input value={(form as any)[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="input-field text-sm" placeholder={label} />
                                        </div>
                                    ))}
                                    <div className="col-span-2">
                                        <label className="text-slate-400 text-xs mb-1 block">Description</label>
                                        <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field text-sm" rows={3} placeholder="Role description..." />
                                    </div>
                                </div>
                                <button type="submit" disabled={posting} className="btn-primary text-xs flex items-center gap-1.5">
                                    {posting && <Loader2 size={12} className="animate-spin" />} Post Opportunity
                                </button>
                            </form>
                        )}

                        {loading ? (
                            <div className="flex justify-center py-8"><Loader2 size={24} className="animate-spin text-brand-400" /></div>
                        ) : jobs.length === 0 ? (
                            <div className="text-center py-10">
                                <Briefcase size={32} className="mx-auto text-slate-600 mb-2" />
                                <p className="text-slate-400 text-sm">No opportunities posted yet. Be the first!</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {jobs.map((job) => (
                                    <div key={job.job_id} className="glass-card-hover p-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <h3 className="text-white font-semibold text-sm">{job.role}</h3>
                                                <p className="text-brand-400 text-xs font-medium mt-0.5">{job.company_name}</p>
                                                <div className="flex flex-wrap gap-2 mt-2">
                                                    {job.location && <span className="flex items-center gap-1 text-slate-400 text-xs"><MapPin size={10} />{job.location}</span>}
                                                    {job.sport && <span className="badge bg-brand-500/15 text-brand-400 border border-brand-500/20">{job.sport}</span>}
                                                    {job.job_type && <span className="badge bg-surface-600 text-slate-400">{job.job_type}</span>}
                                                    {job.salary_range && <span className="badge bg-green-500/15 text-green-400">{job.salary_range}</span>}
                                                </div>
                                            </div>
                                            <span className="text-slate-500 text-xs whitespace-nowrap">{safeTimeAgo(job.created_at)}</span>
                                        </div>
                                        {job.description && <p className="text-slate-400 text-xs mt-2 leading-relaxed">{job.description}</p>}
                                        <button
                                            onClick={() => handleApply(job.job_id)}
                                            disabled={!!applied.has(job.job_id) || applying === job.job_id}
                                            className={`text-xs mt-3 px-3 py-1.5 flex items-center gap-1.5 rounded-lg font-medium transition-all disabled:opacity-70 ${applied.has(job.job_id)
                                                ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                                                : 'gradient-brand text-white hover:opacity-80'
                                                }`}
                                        >
                                            {applying === job.job_id ? (
                                                <Loader2 size={10} className="animate-spin" />
                                            ) : applied.has(job.job_id) ? (
                                                <>✓ Applied</>
                                            ) : (
                                                <>Apply Now</>
                                            )}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </main>
                <RightPanel />
            </div>
        </div>
    );
}
