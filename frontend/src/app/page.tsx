'use client';

import { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/layout/Sidebar';
import RightPanel from '@/components/layout/RightPanel';
import { postService, mediaService } from '@/services/index';
import { Trophy, ImageIcon, Send, Loader2, Heart, X, Video, MessageCircle } from 'lucide-react';
import { safeTimeAgo } from '@/lib/dateUtils';

export default function DashboardPage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();
    const [posts, setPosts] = useState<any[]>([]);
    const [newPost, setNewPost] = useState('');
    const [posting, setPosting] = useState(false);
    const [feedLoading, setFeedLoading] = useState(true);
    // Comments state: { [postId]: { open: bool, list: any[], input: string, loading: bool } }
    const [comments, setComments] = useState<Record<string, { open: boolean; list: any[]; input: string; loading: boolean }>>({});

    // Media state
    const [mediaFile, setMediaFile] = useState<File | null>(null);
    const [mediaPreview, setMediaPreview] = useState<string | null>(null);
    const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!isLoading && !user) router.push('/login');
    }, [user, isLoading]);

    useEffect(() => {
        if (!user) return;
        postService.getFeed().then(setPosts).finally(() => setFeedLoading(false));
    }, [user]);

    // ── Media picker ─────────────────────────────────────────────────────────
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const isImage = file.type.startsWith('image/');
        const isVideo = file.type.startsWith('video/');
        if (!isImage && !isVideo) {
            alert('Only image (jpg/png/webp) and video (mp4/webm) files are supported.');
            return;
        }
        setMediaFile(file);
        setMediaType(isImage ? 'image' : 'video');
        setMediaPreview(URL.createObjectURL(file));
    };

    const clearMedia = () => {
        setMediaFile(null);
        setMediaPreview(null);
        setMediaType(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    // ── Post handling ────────────────────────────────────────────────────────
    const handlePost = async () => {
        if (!newPost.trim() && !mediaFile) return;
        setPosting(true);
        try {
            let media_link: string | undefined;
            let media_type: string | undefined;

            if (mediaFile) {
                setUploading(true);
                const uploaded = await mediaService.upload(mediaFile);
                media_link = uploaded.url;
                media_type = uploaded.media_type;
                setUploading(false);
            }

            const post = await postService.createPost({
                content: newPost,
                media_link,
                media_type,
            });
            setPosts([post, ...posts]);
            setNewPost('');
            clearMedia();
        } catch (e: any) {
            setUploading(false);
            alert(e?.response?.data?.detail || 'Could not create post');
        } finally {
            setPosting(false);
        }
    };

    const handleLike = async (postId: string) => {
        const updated = await postService.likePost(postId);
        setPosts(posts.map((p) => p.post_id === postId ? updated : p));
    };

    // ── Comments ─────────────────────────────────────────────────────────────
    const toggleComments = async (postId: string) => {
        const current = comments[postId];
        if (current?.open) {
            setComments(prev => ({ ...prev, [postId]: { ...prev[postId], open: false } }));
            return;
        }
        setComments(prev => ({ ...prev, [postId]: { open: true, list: prev[postId]?.list ?? [], input: '', loading: true } }));
        try {
            const list = await postService.getComments(postId);
            setComments(prev => ({ ...prev, [postId]: { ...prev[postId], list, loading: false } }));
        } catch {
            setComments(prev => ({ ...prev, [postId]: { ...prev[postId], loading: false } }));
        }
    };

    const submitComment = async (postId: string) => {
        const text = (comments[postId]?.input || '').trim();
        if (!text) return;
        try {
            const newComment = await postService.addComment(postId, text);
            setComments(prev => ({
                ...prev,
                [postId]: { ...prev[postId], list: [...(prev[postId]?.list ?? []), newComment], input: '' }
            }));
        } catch (e: any) {
            alert(e?.response?.data?.detail || 'Could not post comment');
        }
    };

    if (isLoading) return (
        <div className="min-h-screen bg-surface-900 flex items-center justify-center">
            <Loader2 size={32} className="animate-spin text-brand-500" />
        </div>
    );

    return (
        <div className="min-h-screen bg-surface-900">
            <Navbar />
            <div className="flex max-w-7xl mx-auto px-4 pt-20 gap-4">
                <Sidebar />
                <main className="flex-1 min-w-0 py-4 space-y-5">

                    {/* Post Composer */}
                    <div className="glass-card p-4">
                        <div className="flex gap-3 items-start">
                            <div className="w-9 h-9 rounded-xl gradient-brand flex-shrink-0 flex items-center justify-center text-white font-bold text-sm">
                                {user?.name.charAt(0)}
                            </div>
                            <div className="flex-1">
                                <textarea
                                    value={newPost}
                                    onChange={(e) => setNewPost(e.target.value)}
                                    placeholder="Share an achievement, update, or insight..."
                                    rows={3}
                                    className="input-field resize-none text-sm"
                                />

                                {/* Media preview */}
                                {mediaPreview && (
                                    <div className="mt-2 relative inline-block">
                                        {mediaType === 'image' ? (
                                            <img src={mediaPreview} alt="preview" className="rounded-xl max-h-40 object-cover border border-white/10" />
                                        ) : (
                                            <video src={mediaPreview} className="rounded-xl max-h-40 border border-white/10" muted />
                                        )}
                                        <button
                                            onClick={clearMedia}
                                            className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center hover:bg-red-400 transition-colors"
                                        >
                                            <X size={10} className="text-white" />
                                        </button>
                                        <span className="absolute bottom-1.5 left-1.5 bg-black/60 text-white text-[10px] px-1.5 py-0.5 rounded-md">
                                            {mediaType === 'image' ? '📷' : '🎥'} {mediaFile?.name}
                                        </span>
                                    </div>
                                )}

                                <div className="flex items-center justify-between mt-2">
                                    <div className="flex items-center gap-2">
                                        {/* Hidden file input */}
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
                                            className="hidden"
                                            onChange={handleFileChange}
                                            id="media-upload-input"
                                        />
                                        <label
                                            htmlFor="media-upload-input"
                                            className="flex items-center gap-1.5 text-slate-400 hover:text-brand-500 text-xs transition-colors cursor-pointer"
                                        >
                                            <ImageIcon size={13} /> Image
                                        </label>
                                        <label
                                            htmlFor="media-upload-input"
                                            className="flex items-center gap-1.5 text-slate-400 hover:text-brand-500 text-xs transition-colors cursor-pointer"
                                        >
                                            <Video size={13} /> Video
                                        </label>
                                    </div>
                                    <button
                                        onClick={handlePost}
                                        disabled={(!newPost.trim() && !mediaFile) || posting}
                                        className="btn-primary px-4 py-1.5 flex items-center gap-1.5 text-xs disabled:opacity-50"
                                    >
                                        {posting
                                            ? (uploading
                                                ? <><Loader2 size={12} className="animate-spin" /> Uploading…</>
                                                : <><Loader2 size={12} className="animate-spin" /> Posting…</>)
                                            : <><Send size={12} /> Post</>}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Feed */}
                    {feedLoading ? (
                        <div className="flex justify-center py-8"><Loader2 size={24} className="animate-spin text-brand-500" /></div>
                    ) : posts.length === 0 ? (
                        <div className="glass-card p-8 text-center">
                            <Trophy size={32} className="mx-auto text-slate-600 mb-3" />
                            <p className="text-slate-400 text-sm">No posts yet. Be the first to share!</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {posts.map((post) => {
                                const postComments = comments[post.post_id];
                                return (
                                    <div key={post.post_id} className="glass-card-hover p-4 animate-fade-in">
                                        <div className="flex items-center gap-2.5 mb-3">
                                            <div className="w-9 h-9 rounded-xl gradient-brand flex items-center justify-center text-white font-bold text-sm overflow-hidden flex-shrink-0">
                                                {post.author_photo
                                                    ? <img src={post.author_photo} alt={post.author_name} className="w-full h-full object-cover" />
                                                    : (post.author_name?.charAt(0) ?? 'A')}
                                            </div>
                                            <div>
                                                <p className="text-white text-sm font-medium">{post.author_name ?? 'Athlete'}</p>
                                                <p className="text-slate-500 text-xs">{safeTimeAgo(post.timestamp)}</p>
                                            </div>
                                        </div>

                                        {post.content && (
                                            <p className="text-slate-300 text-sm leading-relaxed">{post.content}</p>
                                        )}

                                        {post.media_link && post.media_type === 'image' && (
                                            <img src={post.media_link} alt="post media" className="mt-3 rounded-xl w-full object-cover max-h-80 border border-white/5" />
                                        )}
                                        {post.media_link && post.media_type === 'video' && (
                                            <video controls src={post.media_link} className="mt-3 rounded-xl w-full max-h-80 border border-white/5 bg-black" />
                                        )}

                                        <div className="flex items-center gap-4 mt-3 pt-3 border-t border-white/5">
                                            <button onClick={() => handleLike(post.post_id)}
                                                className="flex items-center gap-1.5 text-slate-400 hover:text-red-400 transition-colors text-xs">
                                                <Heart size={13} /> {post.likes_count}
                                            </button>
                                            <button onClick={() => toggleComments(post.post_id)}
                                                className="flex items-center gap-1.5 text-slate-400 hover:text-brand-500 transition-colors text-xs">
                                                <MessageCircle size={13} />
                                                {postComments?.open ? 'Hide' : 'Comments'}
                                            </button>
                                        </div>

                                        {/* Inline comments */}
                                        {postComments?.open && (
                                            <div className="mt-3 space-y-2 border-t border-white/5 pt-3">
                                                {postComments.loading ? (
                                                    <div className="flex justify-center py-3"><Loader2 size={16} className="animate-spin text-brand-500" /></div>
                                                ) : postComments.list.length === 0 ? (
                                                    <p className="text-slate-500 text-xs text-center py-2">No comments yet</p>
                                                ) : (
                                                    postComments.list.map((c: any) => (
                                                        <div key={c.comment_id} className="flex gap-2 items-start">
                                                            <div className="w-6 h-6 rounded-lg gradient-brand flex items-center justify-center text-white text-xs font-bold flex-shrink-0 overflow-hidden">
                                                                {c.author_photo ? <img src={c.author_photo} className="w-full h-full object-cover" alt={c.author_name} /> : c.author_name?.charAt(0)}
                                                            </div>
                                                            <div className="flex-1 bg-surface-800/50 rounded-lg px-2.5 py-1.5">
                                                                <p className="text-white text-xs font-medium">{c.author_name}</p>
                                                                <p className="text-slate-300 text-xs leading-relaxed">{c.content}</p>
                                                            </div>
                                                        </div>
                                                    ))
                                                )}
                                                <div className="flex gap-2 mt-2">
                                                    <input
                                                        value={postComments?.input ?? ''}
                                                        onChange={e => setComments(prev => ({ ...prev, [post.post_id]: { ...prev[post.post_id], input: e.target.value } }))}
                                                        onKeyDown={e => e.key === 'Enter' && submitComment(post.post_id)}
                                                        placeholder="Add a comment..."
                                                        className="input-field flex-1 text-xs py-1.5"
                                                    />
                                                    <button onClick={() => submitComment(post.post_id)}
                                                        className="btn-primary px-2.5 py-1.5 flex items-center">
                                                        <Send size={11} />
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </main>
                <RightPanel />
            </div>
        </div>
    );
}
