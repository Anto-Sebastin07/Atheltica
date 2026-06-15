'use client';

import { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/layout/Sidebar';
import { searchService } from '@/services/index';
import { Search, Users, Briefcase, FileText, Activity, Loader2, ChevronDown } from 'lucide-react';
import { formatDateSafely } from '@/lib/dateUtils';

function SearchResults() {
    const searchParams = useSearchParams();
    const q = searchParams.get('q') || '';
    const { user, isLoading } = useAuth();
    const router = useRouter();

    const [results, setResults] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(1);
    const [loadingMore, setLoadingMore] = useState(false);

    useEffect(() => {
        if (!isLoading && !user) router.push('/login');
    }, [user, isLoading]);

    const doSearch = useCallback(async (q: string, pg: number, append = false) => {
        if (!q.trim()) return;
        if (pg === 1) setLoading(true); else setLoadingMore(true);
        try {
            const data = await searchService.search(q, pg);
            if (append && results) {
                setResults({
                    ...data,
                    users: [...results.users, ...data.users],
                    posts: [...results.posts, ...data.posts],
                    jobs: [...results.jobs, ...data.jobs],
                    sports_profiles: [...results.sports_profiles, ...data.sports_profiles],
                });
            } else {
                setResults(data);
            }
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    }, [results]);

    useEffect(() => {
        setPage(1);
        setResults(null);
        if (q) doSearch(q, 1);
    }, [q]);

    const loadMore = () => {
        const next = page + 1;
        setPage(next);
        doSearch(q, next, true);
    };

    const totalCount = results
        ? results.users.length + results.posts.length + results.jobs.length + results.sports_profiles.length
        : 0;

    return (
        <div className="min-h-screen bg-surface-900">
            <Navbar />
            <div className="flex max-w-7xl mx-auto px-4 pt-20 gap-4">
                <Sidebar />
                <main className="flex-1 min-w-0 py-4 space-y-4 animate-fade-in">
                    {/* Header */}
                    <div className="glass-card p-5">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl gradient-brand flex items-center justify-center">
                                <Search size={16} className="text-white" />
                            </div>
                            <div>
                                <h1 className="text-white font-bold text-lg">
                                    {q ? `Results for "${q}"` : 'Search'}
                                </h1>
                                {results && (
                                    <p className="text-slate-400 text-xs">{totalCount} result{totalCount !== 1 ? 's' : ''} found</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {loading && (
                        <div className="flex justify-center py-16">
                            <Loader2 size={32} className="animate-spin text-brand-400" />
                        </div>
                    )}

                    {!loading && results && totalCount === 0 && (
                        <div className="glass-card p-12 text-center">
                            <Search size={40} className="mx-auto text-slate-600 mb-3" />
                            <p className="text-white font-medium mb-1">No results found</p>
                            <p className="text-slate-400 text-sm">Try a different search term</p>
                        </div>
                    )}

                    {!loading && results && (
                        <>
                            {/* Athletes */}
                            {results.users.length > 0 && (
                                <Section icon={Users} title="Athletes" count={results.users.length}>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {results.users.map((u: any) => (
                                            <div key={u.user_id} className="glass-card-hover p-4 flex items-center gap-3 cursor-pointer"
                                                onClick={() => router.push('/connections')}>
                                                <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center text-white font-bold flex-shrink-0">
                                                    {u.name.charAt(0)}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-white text-sm font-semibold truncate">{u.name}</p>
                                                    <p className="text-slate-400 text-xs capitalize">{u.role}
                                                        {u.location && <span className="text-slate-500"> · {u.location}</span>}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </Section>
                            )}

                            {/* Posts */}
                            {results.posts.length > 0 && (
                                <Section icon={FileText} title="Posts" count={results.posts.length}>
                                    <div className="space-y-2">
                                        {results.posts.map((p: any) => (
                                            <div key={p.post_id} className="glass-card-hover p-4 cursor-pointer"
                                                onClick={() => router.push('/')}>
                                                <p className="text-slate-300 text-sm leading-relaxed line-clamp-3">{p.content}</p>
                                                <p className="text-slate-500 text-xs mt-2">
                                                    {formatDateSafely(p.timestamp)}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </Section>
                            )}

                            {/* Jobs */}
                            {results.jobs.length > 0 && (
                                <Section icon={Briefcase} title="Opportunities" count={results.jobs.length}>
                                    <div className="space-y-2">
                                        {results.jobs.map((j: any) => (
                                            <div key={j.job_id} className="glass-card-hover p-4 cursor-pointer"
                                                onClick={() => router.push('/jobs')}>
                                                <p className="text-white text-sm font-semibold">{j.role}</p>
                                                <p className="text-brand-400 text-xs">{j.company_name}</p>
                                                <div className="flex gap-3 mt-1">
                                                    {j.location && <span className="text-slate-500 text-xs">{j.location}</span>}
                                                    {j.sport && <span className="text-slate-500 text-xs">{j.sport}</span>}
                                                    {j.job_type && <span className="badge bg-brand-500/15 text-brand-400 text-xs">{j.job_type}</span>}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </Section>
                            )}

                            {/* Sports Profiles */}
                            {results.sports_profiles.length > 0 && (
                                <Section icon={Activity} title="Sports Profiles" count={results.sports_profiles.length}>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {results.sports_profiles.map((sp: any) => (
                                            <div key={sp.profile_id} className="glass-card-hover p-4 cursor-pointer"
                                                onClick={() => router.push('/connections')}>
                                                <p className="text-white text-sm font-semibold">{sp.sport || '—'}</p>
                                                {sp.position_role && <p className="text-slate-400 text-xs">{sp.position_role}</p>}
                                                {sp.achievements && (
                                                    <p className="text-slate-500 text-xs mt-1 line-clamp-2">{sp.achievements}</p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </Section>
                            )}

                            {/* Load more */}
                            {results.has_more && (
                                <div className="flex justify-center pb-4">
                                    <button onClick={loadMore} disabled={loadingMore}
                                        className="btn-secondary flex items-center gap-2 text-sm disabled:opacity-50">
                                        {loadingMore
                                            ? <Loader2 size={14} className="animate-spin" />
                                            : <ChevronDown size={14} />}
                                        Load more results
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </main>
            </div>
        </div>
    );
}

function Section({ icon: Icon, title, count, children }: any) {
    return (
        <div className="glass-card p-5">
            <div className="flex items-center gap-2 mb-4">
                <Icon size={16} className="text-brand-400" />
                <h2 className="text-white font-semibold text-sm">{title}</h2>
                <span className="badge bg-brand-500/20 text-brand-400 border border-brand-500/30 text-xs">{count}</span>
            </div>
            {children}
        </div>
    );
}

export default function SearchPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-surface-900 flex items-center justify-center">
                <Loader2 size={32} className="animate-spin text-brand-400" />
            </div>
        }>
            <SearchResults />
        </Suspense>
    );
}
