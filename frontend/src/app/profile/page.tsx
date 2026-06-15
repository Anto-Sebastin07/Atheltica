'use client';

import { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/layout/Sidebar';
import RightPanel from '@/components/layout/RightPanel';
import { profileService, mediaService } from '@/services/index';
import {
    MapPin, Mail, Globe, Zap, Trophy, Edit3, Save, X, Loader2,
    Plus, Award, Briefcase, Camera
} from 'lucide-react';

export default function ProfilePage() {
    const { user, isLoading, refreshUser } = useAuth();
    const router = useRouter();
    const [profile, setProfile] = useState<any>(null);
    const [editUser, setEditUser] = useState(false);
    const [editProfile, setEditProfile] = useState(false);
    const [userForm, setUserForm] = useState<any>({});
    const [profileForm, setProfileForm] = useState<any>({});
    const [saving, setSaving] = useState(false);
    const [newSkill, setNewSkill] = useState('');
    const [skills, setSkills] = useState<any[]>([]);
    const [uploadingPhoto, setUploadingPhoto] = useState(false);
    const photoInputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        if (!isLoading && !user) router.push('/login');
    }, [user, isLoading]);

    useEffect(() => {
        if (!user) return;
        setUserForm({ name: user.name, location: user.location || '', bio: user.bio || '', club: user.club || '', website: user.website || '' });
        profileService.getMyProfile().then((p) => {
            setProfile(p);
            setProfileForm({
                sport: p.sport || '', position_role: p.position_role || '', achievements: p.achievements || '',
                sprint_time: p.sprint_time || '', matches_played: p.matches_played || '',
                win_rate: p.win_rate || '', ranking: p.ranking || '', training_hours: p.training_hours || '', endorsements: p.endorsements || ''
            });
        }).catch(() => setProfile(null));
        profileService.getMySkills().then(setSkills).catch(() => { });
    }, [user]);

    const saveUser = async () => {
        setSaving(true);
        try {
            await profileService.updateUser(userForm);
            await refreshUser();
            setEditUser(false);
        } finally { setSaving(false); }
    };

    const saveProfile = async () => {
        setSaving(true);
        try {
            if (profile) await profileService.updateProfile(profileForm);
            else { await profileService.createProfile(profileForm); }
            const p = await profileService.getMyProfile();
            setProfile(p);
            setEditProfile(false);
        } finally { setSaving(false); }
    };

    const addSkill = async () => {
        if (!newSkill.trim()) return;
        const s = await profileService.addSkill({ skill_name: newSkill });
        setSkills([...skills, s]);
        setNewSkill('');
    };

    const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingPhoto(true);
        try {
            await mediaService.uploadPhoto(file);
            await refreshUser();
        } catch (err: any) {
            alert(err?.response?.data?.detail || 'Photo upload failed');
        } finally {
            setUploadingPhoto(false);
        }
    };

    if (isLoading || !user) return (
        <div className="min-h-screen bg-surface-900 flex items-center justify-center">
            <Loader2 size={32} className="animate-spin text-brand-400" />
        </div>
    );

    return (
        <div className="min-h-screen bg-surface-900">
            <Navbar />
            <div className="flex max-w-7xl mx-auto px-4 pt-20 gap-4">
                <Sidebar />
                <main className="flex-1 min-w-0 py-4 space-y-4 animate-slide-up">
                    {/* Banner + Avatar */}
                    <div className="glass-card overflow-hidden">
                        <div className="h-32 bg-gradient-to-r from-brand-700 via-brand-600 to-accent-500 relative">
                            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'40\' height=\'40\' viewBox=\'0 0 40 40\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'%23fff\' fill-opacity=\'0.1\'%3E%3Cpath d=\'M20 20c0-11.046-8.954-20-20-20v40c11.046 0 20-8.954 20-20z\'/%3E%3C/g%3E%3C/svg%3E")' }} />
                        </div>
                        <div className="px-5 pb-5">
                            <div className="flex items-end justify-between -mt-10 mb-4">
                                <div className="relative group">
                                    <div className="w-20 h-20 rounded-2xl gradient-brand border-4 border-white flex items-center justify-center text-white font-black text-2xl shadow-lg overflow-hidden">
                                        {user.profile_photo
                                            ? <img src={user.profile_photo} alt={user.name} className="w-full h-full object-cover" />
                                            : user.name.charAt(0).toUpperCase()}
                                    </div>
                                    <button
                                        onClick={() => photoInputRef.current?.click()}
                                        disabled={uploadingPhoto}
                                        className="absolute inset-0 bg-black/50 rounded-2xl opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                                    >
                                        {uploadingPhoto
                                            ? <Loader2 size={18} className="animate-spin text-white" />
                                            : <Camera size={18} className="text-white" />}
                                    </button>
                                    <input
                                        ref={photoInputRef}
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        className="hidden"
                                        onChange={handlePhotoUpload}
                                    />
                                </div>
                                <button onClick={() => setEditUser(!editUser)} className="btn-secondary flex items-center gap-1.5">
                                    <Edit3 size={13} /> Edit Profile
                                </button>
                            </div>

                            {editUser ? (
                                <div className="space-y-3">
                                    {['name', 'location', 'bio', 'club', 'website'].map((field) => (
                                        <div key={field}>
                                            <label className="text-slate-400 text-xs capitalize mb-1 block">{field}</label>
                                            <input
                                                value={userForm[field]}
                                                onChange={(e) => setUserForm({ ...userForm, [field]: e.target.value })}
                                                className="input-field text-sm"
                                                placeholder={field}
                                            />
                                        </div>
                                    ))}
                                    <div className="flex gap-2">
                                        <button onClick={saveUser} disabled={saving} className="btn-primary flex items-center gap-1.5 text-xs">
                                            {saving ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />} Save
                                        </button>
                                        <button onClick={() => setEditUser(false)} className="btn-secondary flex items-center gap-1.5 text-xs">
                                            <X size={12} /> Cancel
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <h1 className="text-white font-bold text-xl">{user.name}</h1>
                                    <p className="text-brand-400 text-sm capitalize">{user.role}</p>
                                    <div className="flex flex-wrap gap-3 mt-2">
                                        {user.location && <span className="flex items-center gap-1 text-slate-400 text-xs"><MapPin size={11} />{user.location}</span>}
                                        <span className="flex items-center gap-1 text-slate-400 text-xs"><Mail size={11} />{user.email}</span>
                                        {user.club && <span className="flex items-center gap-1 text-slate-400 text-xs"><Briefcase size={11} />{user.club}</span>}
                                        {user.website && <span className="flex items-center gap-1 text-slate-400 text-xs"><Globe size={11} />{user.website}</span>}
                                    </div>
                                    {user.bio && <p className="text-slate-300 text-sm mt-3 leading-relaxed">{user.bio}</p>}
                                </>
                            )}
                        </div>
                    </div>

                    {/* Sports Profile */}
                    <div className="glass-card p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-white font-semibold flex items-center gap-2"><Zap size={16} className="text-brand-400" /> Sports Profile</h2>
                            <button onClick={() => setEditProfile(!editProfile)} className="btn-secondary flex items-center gap-1.5 text-xs">
                                <Edit3 size={12} /> {profile ? 'Edit' : 'Create'}
                            </button>
                        </div>

                        {editProfile ? (
                            <div className="grid grid-cols-2 gap-3">
                                {Object.entries(profileForm).map(([key, val]) => (
                                    <div key={key}>
                                        <label className="text-slate-400 text-xs capitalize mb-1 block">{key.replace('_', ' ')}</label>
                                        <input value={val as string} onChange={(e) => setProfileForm({ ...profileForm, [key]: e.target.value })} className="input-field text-sm" placeholder={key} />
                                    </div>
                                ))}
                                <div className="col-span-2 flex gap-2">
                                    <button onClick={saveProfile} disabled={saving} className="btn-primary flex items-center gap-1.5 text-xs">
                                        {saving ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />} Save
                                    </button>
                                    <button onClick={() => setEditProfile(false)} className="btn-secondary text-xs flex items-center gap-1.5"><X size={12} /> Cancel</button>
                                </div>
                            </div>
                        ) : profile ? (
                            <div className="grid grid-cols-2 gap-4">
                                {profile.sport && <div><p className="text-slate-500 text-xs">Sport</p><p className="text-white text-sm font-medium">{profile.sport}</p></div>}
                                {profile.position_role && <div><p className="text-slate-500 text-xs">Position/Role</p><p className="text-white text-sm font-medium">{profile.position_role}</p></div>}
                                {profile.sprint_time && <div><p className="text-slate-500 text-xs">Sprint Time</p><p className="text-white text-sm font-medium">{profile.sprint_time}</p></div>}
                                {profile.matches_played && <div><p className="text-slate-500 text-xs">Matches Played</p><p className="text-white text-sm font-medium">{profile.matches_played}</p></div>}
                                {profile.win_rate && <div><p className="text-slate-500 text-xs">Win Rate</p><p className="text-white text-sm font-medium">{profile.win_rate}</p></div>}
                                {profile.ranking && <div><p className="text-slate-500 text-xs">Ranking</p><p className="text-white text-sm font-medium">{profile.ranking}</p></div>}
                                {profile.achievements && (
                                    <div className="col-span-2">
                                        <p className="text-slate-500 text-xs mb-1">Achievements</p>
                                        <p className="text-slate-300 text-sm leading-relaxed">{profile.achievements}</p>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <p className="text-slate-500 text-sm">No sports profile yet. Click 'Create' to add your athletic details.</p>
                        )}
                    </div>

                    {/* Skills */}
                    <div className="glass-card p-5">
                        <h2 className="text-white font-semibold flex items-center gap-2 mb-4"><Award size={16} className="text-brand-400" /> Skills</h2>
                        <div className="flex flex-wrap gap-2 mb-3">
                            {skills.map((s) => (
                                <span key={s.skill_id} className="badge bg-brand-500/15 text-brand-400 border border-brand-500/30 text-xs px-3 py-1">{s.skill_name}</span>
                            ))}
                        </div>
                        <div className="flex gap-2">
                            <input value={newSkill} onChange={(e) => setNewSkill(e.target.value)} placeholder="Add a skill..." className="input-field text-sm flex-1" onKeyDown={(e) => e.key === 'Enter' && addSkill()} />
                            <button onClick={addSkill} className="btn-primary flex items-center gap-1 text-xs px-3"><Plus size={12} /> Add</button>
                        </div>
                    </div>
                </main>
                <RightPanel />
            </div>
        </div>
    );
}
