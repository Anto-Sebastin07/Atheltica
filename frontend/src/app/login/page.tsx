'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Zap, Eye, EyeOff, Loader2 } from 'lucide-react';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPwd, setShowPwd] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(email, password);
            router.push('/');
        } catch (err: any) {
            setError(err?.response?.data?.detail || 'Invalid email or password');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-slate-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-100/30 via-white to-slate-50 pointer-events-none" />

            <div className="w-full max-w-sm relative animate-slide-up">
                <div className="text-center mb-8">
                    <div className="w-14 h-14 rounded-2xl gradient-brand flex items-center justify-center mx-auto mb-4 shadow-lg shadow-brand-500/30">
                        <Zap size={28} className="text-white" fill="white" />
                    </div>
                    <h1 className="text-3xl font-black text-slate-900 mb-1">ATHLETICA</h1>
                    <p className="text-slate-400 text-sm">Your Sports Professional Network</p>
                </div>

                <div className="glass-card p-6">
                    <h2 className="text-slate-900 font-bold text-xl mb-5">Welcome back</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="text-slate-400 text-xs font-medium mb-1.5 block">Email</label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                className="input-field"
                            />
                        </div>
                        <div>
                            <label className="text-slate-400 text-xs font-medium mb-1.5 block">Password</label>
                            <div className="relative">
                                <input
                                    type={showPwd ? 'text' : 'password'}
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="input-field pr-10"
                                />
                                <button type="button" onClick={() => setShowPwd(!showPwd)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white">
                                    {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-3 py-2 text-red-400 text-xs">{error}</div>
                        )}

                        <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 flex items-center justify-center gap-2">
                            {loading && <Loader2 size={15} className="animate-spin" />}
                            {loading ? 'Signing in...' : 'Sign In'}
                        </button>
                    </form>

                    <p className="text-center text-slate-500 text-xs mt-4">
                        New to ATHLETICA?{' '}
                        <Link href="/register" className="text-brand-400 hover:text-brand-300 font-medium">Create account</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
