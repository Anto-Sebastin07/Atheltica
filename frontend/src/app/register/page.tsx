'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Zap, Loader2 } from 'lucide-react';

const ROLES = ['athlete', 'coach', 'recruiter', 'agent', 'fan'];

export default function RegisterPage() {
    const [form, setForm] = useState({ name: '', email: '', password: '', role: 'athlete', location: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const router = useRouter();

    const getBackendErrorMessage = (err: any): string => {
        const detail = err?.response?.data?.detail;
        if (typeof detail === 'string') return detail;
        if (Array.isArray(detail) && detail.length > 0) {
            const first = detail[0];
            if (typeof first === 'string') return first;
            if (first?.msg) return first.msg;
        }
        if (err?.response?.data?.message) return err.response.data.message;
        return 'Registration failed. Please try again.';
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
        setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await register(form);
            router.push('/login');
        } catch (err: any) {
            setError(getBackendErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-slate-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-100/30 via-white to-slate-50 pointer-events-none" />

            <div className="w-full max-w-sm relative animate-slide-up">
                <div className="text-center mb-6">
                    <div className="w-14 h-14 rounded-2xl gradient-brand flex items-center justify-center mx-auto mb-4 shadow-lg shadow-brand-500/30">
                        <Zap size={28} className="text-white" fill="white" />
                    </div>
                    <h1 className="text-2xl font-black text-slate-900 mb-1">Join ATHLETICA</h1>
                    <p className="text-slate-400 text-sm">Start your sports career today</p>
                </div>

                <div className="glass-card p-6">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="text-slate-400 text-xs font-medium mb-1.5 block">Full Name</label>
                            <input name="name" required value={form.name} onChange={handleChange} placeholder="Your full name" className="input-field" />
                        </div>
                        <div>
                            <label className="text-slate-400 text-xs font-medium mb-1.5 block">Email</label>
                            <input name="email" type="email" required value={form.email} onChange={handleChange} placeholder="you@example.com" className="input-field" />
                        </div>
                        <div>
                            <label className="text-slate-400 text-xs font-medium mb-1.5 block">Password</label>
                            <input name="password" type="password" required minLength={6} value={form.password} onChange={handleChange} placeholder="Min. 6 characters" className="input-field" />
                        </div>
                        <div>
                            <label className="text-slate-400 text-xs font-medium mb-1.5 block">I am a...</label>
                            <select name="role" value={form.role} onChange={handleChange}
                                className="input-field appearance-none capitalize">
                                {ROLES.map((r) => <option key={r} value={r} className="bg-surface-700">{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="text-slate-400 text-xs font-medium mb-1.5 block">Location <span className="text-slate-600">(optional)</span></label>
                            <input name="location" value={form.location} onChange={handleChange} placeholder="City, Country" className="input-field" />
                        </div>

                        {error && (
                            <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-3 py-2 text-red-400 text-xs">{error}</div>
                        )}

                        <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 flex items-center justify-center gap-2">
                            {loading && <Loader2 size={15} className="animate-spin" />}
                            {loading ? 'Creating account...' : 'Create Account'}
                        </button>
                    </form>

                    <p className="text-center text-slate-500 text-xs mt-4">
                        Already have an account?{' '}
                        <Link href="/login" className="text-brand-400 hover:text-brand-300 font-medium">Sign in</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
