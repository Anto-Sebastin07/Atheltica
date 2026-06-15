'use client';

import { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/layout/Sidebar';
import RightPanel from '@/components/layout/RightPanel';
import { profileService, achievementService, mediaCertService } from '@/services/index';
import {
    Trophy, Plus, Edit3, Save, X, Loader2, Award, Upload, Trash2, ImageIcon
} from 'lucide-react';
import { safeTimeAgo } from '@/lib/dateUtils';

const MAX_CERT_SIZE = 5 * 1024 * 1024; // 5 MB

export default function AchievementsPage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();

    // ── Sports profile (existing text achievements) ───────────────────────────
    const [profile, setProfile] = useState<any>(null);
    const [editing, setEditing] = useState(false);
    const [achievementsText, setAchievementsText] = useState('');
    const [saving, setSaving] = useState(false);

    // ── Certificate achievements ──────────────────────────────────────────────
    const [certAchievements, setCertAchievements] = useState<any[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [formTitle, setFormTitle] = useState('');
    const [formDesc, setFormDesc] = useState('');
    const [certFile, setCertFile] = useState<File | null>(null);
    const [certPreview, setCertPreview] = useState<string | null>(null);
    const [certUrl, setCertUrl] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [deleting, setDeleting] = useState<string | null>(null);
    const fileRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!isLoading && !user) router.push('/login');
    }, [user, isLoading]);

    useEffect(() => {
        if (!user) return;
        profileService.getMyProfile().then((p) => {
            setProfile(p);
            setAchievementsText(p.achievements || '');
        }).catch(() => { });
        achievementService.getMyAchievements().then(setCertAchievements).catch(() => { });
    }, [user]);

    // ── Text achievement save ─────────────────────────────────────────────────
    const saveTextAchievements = async () => {
        setSaving(true);
        try {
            const updated = await profileService.updateProfile({ achievements: achievementsText });
            setProfile(updated);
            setEditing(false);
        } finally { setSaving(false); }
    };

    // ── Certificate upload ────────────────────────────────────────────────────
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadError(null);

        if (file.size > MAX_CERT_SIZE) {
            setUploadError(`File too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Maximum is 5 MB.`);
            return;
        }
        if (!file.type.match(/image\/(png|jpeg|jpg|webp)/)) {
            setUploadError('Only PNG, JPEG, and WEBP images are allowed.');
            return;
        }

        setCertFile(file);
        setCertPreview(URL.createObjectURL(file));
        setCertUrl(null);

        // Auto-upload on file select
        uploadFile(file);
    };

    const uploadFile = async (file: File) => {
        setUploading(true);
        setUploadError(null);
        try {
            const res = await mediaCertService.uploadCertificate(file);
            setCertUrl(res.url);
        } catch (e: any) {
            const msg = e?.response?.data?.detail || 'Upload failed. Please try again.';
            setUploadError(msg);
            setCertPreview(null);
            setCertFile(null);
        } finally {
            setUploading(false);
        }
    };

    const clearCert = () => {
        setCertFile(null);
        setCertPreview(null);
        setCertUrl(null);
        setUploadError(null);
        if (fileRef.current) fileRef.current.value = '';
    };

    // ── Create achievement ────────────────────────────────────────────────────
    const submitAchievement = async () => {
        if (!formTitle.trim()) return;
        setSubmitting(true);
        try {
            const ach = await achievementService.create({
                title: formTitle,
                description: formDesc || undefined,
                certificate_url: certUrl || undefined,
            });
            setCertAchievements(prev => [ach, ...prev]);
            setFormTitle('');
            setFormDesc('');
            clearCert();
            setShowForm(false);
        } catch (e: any) {
            alert(e?.response?.data?.detail || 'Could not save achievement');
        } finally {
            setSubmitting(false);
        }
    };

    // ── Delete achievement ────────────────────────────────────────────────────
    const deleteAchievement = async (id: string) => {
        setDeleting(id);
        try {
            await achievementService.remove(id);
            setCertAchievements(prev => prev.filter(a => a.achievement_id !== id));
        } finally {
            setDeleting(null);
        }
    };

    const textList = (profile?.achievements || '').split('\n').filter(Boolean);

    return (
        <div className="min-h-screen bg-surface-900">
            <Navbar />
            <div className="flex max-w-7xl mx-auto px-4 pt-20 gap-4">
                <Sidebar />
                <main className="flex-1 min-w-0 py-4 space-y-4 animate-fade-in">

                    {/* ── Certificate Achievements ─────────────────────────── */}
                    <div className="glass-card p-5">
                        <div className="flex items-center justify-between mb-5">
                            <div className="flex items-center gap-2">
                                <Award size={18} className="text-brand-400" />
                                <h1 className="text-white font-bold text-lg">Achievement Certificates</h1>
                                <span className="badge bg-brand-500/20 text-brand-400 border border-brand-500/30">{certAchievements.length}</span>
                            </div>
                            <button onClick={() => setShowForm(!showForm)}
                                className={showForm ? 'btn-secondary flex items-center gap-1.5 text-xs' : 'btn-primary flex items-center gap-1.5 text-xs'}>
                                {showForm ? <><X size={12} /> Cancel</> : <><Plus size={12} /> Add Achievement</>}
                            </button>
                        </div>

                        {/* Add form */}
                        {showForm && (
                            <div className="bg-surface-700/50 rounded-xl p-4 mb-5 space-y-3 border border-white/5">
                                <div>
                                    <label className="text-slate-400 text-xs mb-1.5 block">Title *</label>
                                    <input value={formTitle} onChange={e => setFormTitle(e.target.value)}
                                        placeholder="e.g. National Champion 2024"
                                        className="input-field text-sm" />
                                </div>
                                <div>
                                    <label className="text-slate-400 text-xs mb-1.5 block">Description</label>
                                    <textarea value={formDesc} onChange={e => setFormDesc(e.target.value)}
                                        placeholder="Brief description of this achievement..."
                                        rows={2} className="input-field resize-none text-sm" />
                                </div>

                                {/* File upload */}
                                <div>
                                    <label className="text-slate-400 text-xs mb-1.5 block">Certificate Image (PNG / JPEG / WEBP, max 5 MB)</label>
                                    <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/jpg,image/webp"
                                        className="hidden" onChange={handleFileChange} id="cert-upload" />

                                    {!certPreview ? (
                                        <label htmlFor="cert-upload"
                                            className="flex items-center gap-2 px-4 py-3 rounded-xl border border-dashed border-white/20 hover:border-brand-500/50 cursor-pointer transition-colors text-slate-400 hover:text-brand-400 text-sm">
                                            <Upload size={14} /> Upload Certificate Image
                                        </label>
                                    ) : (
                                        <div className="relative inline-block">
                                            <img src={certPreview} alt="certificate preview"
                                                className="rounded-xl max-h-48 object-cover border border-white/10" />
                                            {uploading && (
                                                <div className="absolute inset-0 bg-black/50 rounded-xl flex items-center justify-center">
                                                    <Loader2 size={20} className="animate-spin text-white" />
                                                </div>
                                            )}
                                            {certUrl && !uploading && (
                                                <span className="absolute bottom-2 left-2 bg-green-500/80 text-white text-[10px] px-2 py-0.5 rounded-md">
                                                    ✓ Uploaded
                                                </span>
                                            )}
                                            <button onClick={clearCert}
                                                className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center hover:bg-red-400 transition-colors">
                                                <X size={10} className="text-white" />
                                            </button>
                                        </div>
                                    )}

                                    {uploadError && (
                                        <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">
                                            <X size={11} /> {uploadError}
                                        </p>
                                    )}
                                </div>

                                <button onClick={submitAchievement}
                                    disabled={!formTitle.trim() || uploading || submitting}
                                    className="btn-primary flex items-center gap-1.5 text-sm disabled:opacity-50">
                                    {submitting ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                                    Save Achievement
                                </button>
                            </div>
                        )}

                        {/* Achievement cards */}
                        {certAchievements.length === 0 && !showForm ? (
                            <div className="text-center py-10">
                                <Award size={36} className="mx-auto text-slate-600 mb-3" />
                                <p className="text-slate-400 text-sm">No certificate achievements yet.</p>
                                <button onClick={() => setShowForm(true)} className="btn-primary mt-3 text-xs px-4 py-1.5">
                                    <Plus size={11} className="inline mr-1" /> Add your first certificate
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {certAchievements.map(ach => (
                                    <div key={ach.achievement_id} className="glass-card-hover p-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <p className="text-white font-semibold text-sm">{ach.title}</p>
                                                    {ach.verified && (
                                                        <span className="badge bg-green-500/15 text-green-400 text-[10px]">✓ Verified</span>
                                                    )}
                                                </div>
                                                {ach.description && (
                                                    <p className="text-slate-400 text-xs leading-relaxed mb-2">{ach.description}</p>
                                                )}
                                                <p className="text-slate-600 text-[10px]">
                                                    {safeTimeAgo(ach.created_at)}
                                                </p>
                                            </div>
                                            <button onClick={() => deleteAchievement(ach.achievement_id)}
                                                disabled={deleting === ach.achievement_id}
                                                className="text-slate-500 hover:text-red-400 transition-colors flex-shrink-0 p-1">
                                                {deleting === ach.achievement_id
                                                    ? <Loader2 size={13} className="animate-spin" />
                                                    : <Trash2 size={13} />}
                                            </button>
                                        </div>
                                        {ach.certificate_url && (
                                            <img src={ach.certificate_url} alt={ach.title}
                                                className="mt-3 rounded-xl w-full object-cover max-h-64 border border-white/5 shadow-md" />
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* ── Legacy text achievements ─────────────────────────── */}
                    <div className="glass-card p-5">
                        <div className="flex items-center justify-between mb-5">
                            <div className="flex items-center gap-2">
                                <Trophy size={18} className="text-brand-400" />
                                <h2 className="text-white font-bold text-base">My Achievements</h2>
                            </div>
                            <button onClick={() => setEditing(!editing)}
                                className="btn-secondary flex items-center gap-1.5 text-xs">
                                {editing ? <><X size={12} /> Cancel</> : <><Edit3 size={12} /> Edit</>}
                            </button>
                        </div>

                        {editing ? (
                            <div className="space-y-3">
                                <p className="text-slate-400 text-xs">Enter one achievement per line</p>
                                <textarea value={achievementsText} onChange={e => setAchievementsText(e.target.value)}
                                    rows={8} className="input-field text-sm resize-none"
                                    placeholder={'🏆 National Champion 2023\n🥇 Gold Medal — Track & Field World Cup\n⚽ Top Scorer — Regional League'} />
                                <button onClick={saveTextAchievements} disabled={saving}
                                    className="btn-primary flex items-center gap-1.5 text-sm">
                                    {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                                    Save
                                </button>
                            </div>
                        ) : textList.length > 0 ? (
                            <div className="space-y-3">
                                {textList.map((ach: string, i: number) => (
                                    <div key={i} className="glass-card-hover p-4 flex items-start gap-3">
                                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center flex-shrink-0">
                                            <Award size={16} className="text-white" />
                                        </div>
                                        <p className="text-slate-200 text-sm leading-relaxed pt-1.5">{ach}</p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-10">
                                <Trophy size={32} className="mx-auto text-slate-600 mb-3" />
                                <p className="text-slate-400 text-sm">Add your text achievements here.</p>
                                <button onClick={() => setEditing(true)} className="btn-primary mt-3 text-xs px-4 py-1.5">
                                    <Plus size={11} className="inline mr-1" /> Add achievement
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Career History & Certifications (existing) */}
                    {profile?.career_history?.length > 0 && (
                        <div className="glass-card p-5">
                            <h2 className="text-white font-semibold flex items-center gap-2 mb-4">
                                <Award size={16} className="text-brand-400" /> Career History
                            </h2>
                            <div className="space-y-3">
                                {profile.career_history.map((item: any, i: number) => (
                                    <div key={i} className="flex gap-3">
                                        <div className="w-1 bg-brand-500/40 rounded-full flex-shrink-0 relative">
                                            <div className="w-3 h-3 rounded-full bg-brand-500 absolute -left-1 top-1" />
                                        </div>
                                        <div className="pb-3">
                                            <p className="text-white text-sm font-medium">{item.role || item.title}</p>
                                            <p className="text-brand-400 text-xs">{item.team || item.organization}</p>
                                            <p className="text-slate-500 text-xs">{item.period || item.year}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {profile?.certifications?.length > 0 && (
                        <div className="glass-card p-5">
                            <h2 className="text-white font-semibold flex items-center gap-2 mb-4">
                                <Award size={16} className="text-brand-400" /> Certifications
                            </h2>
                            <div className="flex flex-wrap gap-2">
                                {profile.certifications.map((cert: any, i: number) => (
                                    <span key={i} className="badge bg-brand-500/15 text-brand-400 border border-brand-500/30 px-3 py-1">
                                        {typeof cert === 'string' ? cert : cert.name}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </main>
                <RightPanel />
            </div>
        </div>
    );
}
