import React, { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MessageSquare, Heart, Share2, MoreHorizontal, Globe, Lock, Send, Loader2, Image as ImageIcon, FileText, Plus, X, Radio, Activity, Sparkles } from 'lucide-react';
import api, { API_URL } from '../../api/axios';
import { useAuthStore } from '../../store/authStore';
import { useConfigStore } from '../../store/configStore';
import { translations } from '../../i18n/translations';
import { useFormattedDate } from '../../utils/dateUtils';

interface Post {
    id: number;
    content: string;
    title: string;
    visibility: string;
    department_id?: number;
    media_url?: string;
    media_type?: string;
    username: string;
    role_id: number;
    profile_image_url?: string;
    department_name?: string;
    created_at: string;
}

const FeedPage: React.FC = () => {
    const queryClient = useQueryClient();
    const { user } = useAuthStore();
    const { language } = useConfigStore();
    const { formatDistanceToNow } = useFormattedDate();
    const t = translations[language];
    const [newPostContent, setNewPostContent] = useState('');
    const [title, setTitle] = useState('');
    const [visibility, setVisibility] = useState('public');
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const getRoleBadge = (roleId: number) => {
        switch (roleId) {
            case 3: return { label: 'แอดมิน', color: 'bg-rose-500/10 text-rose-500 border-rose-500/20' };
            case 2: return { label: 'อาจารย์', color: 'bg-primary/10 text-primary border-primary/20' };
            default: return { label: 'นักศึกษา', color: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20' };
        }
    };

    const { data: posts, isLoading } = useQuery<Post[]>({
        queryKey: ['posts'],
        queryFn: async () => {
            const response = await api.get('/posts');
            return response.data;
        },
    });

    const createPostMutation = useMutation({
        mutationFn: async (formData: FormData) => {
            return await api.post('/posts', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['posts'] });
            setNewPostContent('');
            setTitle('');
            setSelectedFile(null);
            if (fileInputRef.current) fileInputRef.current.value = '';
        },
        onError: (error: any) => {
            alert(error.response?.data?.message || "ไม่สามารถส่งข้อมูลได้");
        }
    });

    const handleCreatePost = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newPostContent.trim()) return;

        const formData = new FormData();
        formData.append('content', newPostContent);
        formData.append('title', title || 'ข้อความระบบ');
        formData.append('visibility', visibility);
        if (visibility === 'department' && user?.department_id) {
            formData.append('department_id', user.department_id.toString());
        }
        if (selectedFile) {
            formData.append('media', selectedFile);
        }

        createPostMutation.mutate(formData);
    };

    return (
        <div className="max-w-6xl mx-auto space-y-16 pb-40 animate-fade-in px-4">
            {/* Intel Composition Terminal */}
            <div className="bg-surface rounded-[3.5rem] p-12 shadow-premium border border-border relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full -mr-64 -mt-64 blur-[100px] group-hover:bg-primary/10 transition-all duration-1000"></div>

                <div className="relative z-10 space-y-10">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                        <div className="flex items-center space-x-6">
                            <div className="w-20 h-20 rounded-[1.75rem] border-4 border-surface shadow-2xl overflow-hidden bg-accent relative group/avatar">
                                <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover/avatar:opacity-100 transition-opacity flex items-center justify-center z-10">
                                    <Sparkles className="text-white w-6 h-6" />
                                </div>
                                {user?.profile_image_url ? (
                                    <img src={`${API_URL}${user.profile_image_url}`} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-2xl font-black text-primary uppercase">{user?.username?.[0]}</div>
                                )}
                            </div>
                            <div>
                                <h2 className="text-3xl font-black tracking-tighter text-foreground uppercase leading-none mb-2">{t.feed.input_headline}</h2>
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{language === 'th' ? 'ผู้ใช้:' : 'User:'} {user?.username} // {language === 'th' ? 'สถานะ: ออนไลน์' : 'Status: Online'}</p>
                            </div>
                        </div>

                        <div className="flex items-center space-x-3 bg-accent/30 p-1.5 rounded-2xl border border-border self-start md:self-center">
                            <button
                                onClick={() => setVisibility('public')}
                                className={`flex items-center space-x-3 px-6 py-3 rounded-xl text-[10px] font-black transition-all ${visibility === 'public' ? 'bg-surface text-primary shadow-premium border border-border' : 'text-muted-foreground hover:text-foreground'}`}
                            >
                                <Globe size={14} />
                                <span className="uppercase tracking-widest">{language === 'th' ? 'สาธารณะ' : 'Public'}</span>
                            </button>
                            <button
                                onClick={() => setVisibility('department')}
                                className={`flex items-center space-x-3 px-6 py-3 rounded-xl text-[10px] font-black transition-all ${visibility === 'department' ? 'bg-surface text-primary shadow-premium border border-border' : 'text-muted-foreground hover:text-foreground'}`}
                            >
                                <Lock size={14} />
                                <span className="uppercase tracking-widest">{language === 'th' ? 'เฉพาะแผนก' : 'Department Only'}</span>
                            </button>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <input
                            type="text"
                            placeholder={language === 'th' ? 'หัวข้อโพสต์...' : 'Post title...'}
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full bg-accent/20 border border-border/40 rounded-3xl px-8 py-5 text-sm font-black focus:border-primary/50 focus:ring-8 focus:ring-primary/5 outline-none transition-all placeholder:text-muted-foreground/20 uppercase tracking-[0.2em] shadow-inner"
                        />
                        <textarea
                            value={newPostContent}
                            onChange={(e) => setNewPostContent(e.target.value)}
                            placeholder={t.feed.placeholder(user?.username || '')}
                            className="w-full bg-accent/20 border border-border/40 rounded-4xl p-10 text-lg font-medium text-foreground placeholder:text-muted-foreground/30 focus:border-primary/50 focus:ring-8 focus:ring-primary/5 min-h-[220px] outline-none transition-all resize-none shadow-inner"
                        />

                        {selectedFile && (
                            <div className="flex items-center space-x-6 p-6 bg-primary/5 rounded-4xl border border-primary/20 animate-in slide-in-from-bottom-4 duration-500 shadow-premium">
                                <div className="p-4 bg-primary/10 text-primary rounded-2xl shadow-inner">
                                    {selectedFile.type.startsWith('image/') ? <ImageIcon size={24} /> : <FileText size={24} />}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-[10px] font-black text-foreground uppercase tracking-widest truncate">{selectedFile.name}</p>
                                    <p className="text-[9px] font-bold text-primary uppercase tracking-[0.3em] mt-1">{language === 'th' ? 'ไฟล์พร้อมอัปโหลด' : 'File ready to upload'}</p>
                                </div>
                                <button onClick={() => setSelectedFile(null)} className="p-3 bg-surface hover:bg-rose-500/10 text-rose-500 rounded-xl transition-all shadow-sm">
                                    <X size={20} />
                                </button>
                            </div>
                        )}

                        <div className="flex flex-col md:flex-row items-center justify-between gap-8 pt-6">
                            <div className="flex items-center space-x-4">
                                <div className="flex items-center space-x-2 text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-40">
                                    <Radio size={12} className="text-primary animate-pulse" />
                                    <span>{language === 'th' ? 'สถานะการเชื่อมต่อ: 100%' : 'Connection Status: 100%'}</span>
                                </div>
                            </div>

                            <div className="flex items-center space-x-6 w-full md:w-auto">
                                <input type="file" className="hidden" ref={fileInputRef} onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} />
                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    className="w-16 h-16 bg-surface border border-border text-muted-foreground hover:text-primary hover:border-primary/50 rounded-3xl shadow-premium hover:-translate-y-1 active:translate-y-0 transition-all flex items-center justify-center p-0"
                                >
                                    <Plus size={28} />
                                </button>
                                <button
                                    onClick={handleCreatePost}
                                    disabled={createPostMutation.isPending || !newPostContent.trim()}
                                    className="flex-1 md:flex-none bg-foreground text-background px-14 py-5 rounded-[1.75rem] font-black flex items-center justify-center space-x-4 shadow-2xl hover:bg-primary hover:text-primary-foreground hover:-translate-y-1 active:translate-y-0 transition-all text-xs uppercase tracking-[0.3em] disabled:opacity-20"
                                >
                                    {createPostMutation.isPending ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} className="ml-1" />}
                                    <span>{language === 'th' ? 'โพสต์' : 'Post'}</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ฟีดกิจกรรม */}
            <div className="space-y-12">
                <div className="flex items-center justify-between px-10">
                    <div className="flex items-center space-x-4">
                        <Activity className="text-primary w-5 h-5" />
                        <h3 className="text-xs font-black text-foreground uppercase tracking-[0.4em]">{language === 'th' ? 'ฟีดกิจกรรม' : 'Feed'}</h3>
                    </div>
                    <div className="h-px flex-1 mx-10 bg-border opacity-30"></div>
                </div>

                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-40 space-y-10 animate-fade-in">
                        <div className="w-24 h-24 border-4 border-primary border-t-transparent rounded-full animate-spin shadow-glow"></div>
                        <p className="text-muted-foreground font-black uppercase tracking-[0.5em] text-[10px] italic">{language === 'th' ? 'กำลังโหลด...' : 'Loading...'}</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-12">
                        {posts?.map((post) => (
                            <div key={post.id} className="bg-surface rounded-[4rem] p-12 shadow-premium border border-border group hover:shadow-premium-hover transition-all duration-700 animate-fade-in relative overflow-hidden">
                                {/* Decorative Gradient Overlay */}
                                <div className="absolute top-0 left-0 w-2 h-full bg-linear-to-b from-primary via-primary/40 to-transparent group-hover:scale-y-[1.05] transition-transform"></div>

                                <div className="relative z-10">
                                    <div className="flex items-center justify-between mb-12">
                                        <div className="flex items-center space-x-6">
                                            <div className="w-16 h-16 rounded-3xl bg-accent border-2 border-border flex items-center justify-center font-black text-primary p-0.5 overflow-hidden shadow-lg group-hover:scale-110 transition-transform duration-500">
                                                {post.profile_image_url ? (
                                                    <img src={`${API_URL}${post.profile_image_url}`} alt="" className="w-full h-full object-cover" />
                                                ) : (
                                                    <span className="text-2xl">{post.username?.[0]?.toUpperCase()}</span>
                                                )}
                                            </div>
                                            <div>
                                                <div className="flex flex-wrap items-center gap-3 mb-2">
                                                    <h3 className="text-lg font-black text-foreground tracking-tighter uppercase">{post.username}</h3>
                                                    <span className={`text-[9px] font-black px-3 py-1 rounded-lg border tracking-widest ${getRoleBadge(post.role_id).color}`}>
                                                        {getRoleBadge(post.role_id).label}
                                                    </span>
                                                </div>
                                                <div className="flex items-center text-[10px] text-muted-foreground font-black uppercase tracking-[0.2em] opacity-60">
                                                    <span className="flex items-center"><Activity size={10} className="mr-1.5 text-primary" /> {formatDistanceToNow(new Date(post.created_at)).toUpperCase()}</span>
                                                    <span className="mx-4 text-border">/</span>
                                                    <div className="flex items-center">
                                                        {post.visibility === 'public' ? (
                                                            <Globe size={10} className="mr-2 text-primary" />
                                                        ) : (
                                                            <Lock size={10} className="mr-2 text-amber-500" />
                                                        )}
                                                        <span>{post.visibility} {post.visibility === 'public' ? 'สาธารณะ' : 'ภายใน'}</span>
                                                    </div>
                                                    {post.department_name && (
                                                        <>
                                                            <span className="mx-4 text-border">/</span>
                                                            <span className="text-primary">{language === 'th' ? 'แผนก:' : 'Dept:'} {post.department_name.toUpperCase()}</span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <button className="w-12 h-12 flex items-center justify-center text-muted-foreground hover:bg-accent hover:text-foreground rounded-2xl transition-all shadow-sm border border-transparent hover:border-border"><MoreHorizontal size={20} /></button>
                                    </div>

                                    <div className="space-y-6 mb-12 px-2">
                                        <h4 className="text-3xl font-black text-foreground tracking-tighter uppercase leading-tight group-hover:text-primary transition-colors duration-500">{post.title}</h4>
                                        <p className="text-muted-foreground leading-relaxed text-base font-medium opacity-80 whitespace-pre-wrap italic">{post.content}</p>
                                    </div>

                                    {post.media_url && (
                                        <div className="mb-12 rounded-[3.5rem] overflow-hidden border border-border bg-accent/20 group-hover:border-primary/20 transition-all duration-700 shadow-inner p-1">
                                            {post.media_type === 'image' ? (
                                                <img src={`${API_URL}${post.media_url}`} alt="" className="w-full h-auto max-h-[600px] object-cover rounded-[3.25rem] hover:scale-[1.03] transition-transform duration-1000" />
                                            ) : (
                                                <a href={`${API_URL}${post.media_url}`} target="_blank" rel="noreferrer" className="flex items-center p-12 space-x-6 bg-primary/5 text-primary hover:bg-primary/10 transition-all group/asset rounded-[3.25rem]">
                                                    <div className="p-5 bg-white shadow-xl rounded-2xl group-hover/asset:rotate-12 group-hover/asset:scale-110 transition-all duration-500">
                                                        <FileText size={32} />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <p className="text-base font-black uppercase tracking-widest">{language === 'th' ? 'ไฟล์แนบ' : 'Attachment'}</p>
                                                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em] opacity-60">{language === 'th' ? 'ดาวน์โหลดไฟล์' : 'Download File'}</p>
                                                    </div>
                                                </a>
                                            )}
                                        </div>
                                    )}

                                    <div className="flex items-center justify-between pt-10 border-t border-border/50">
                                        <div className="flex items-center space-x-12">
                                            <button
                                                onClick={() => alert(language === 'th' ? 'ถูกใจแล้ว...' : 'Liked!')}
                                                className="flex items-center space-x-3 text-muted-foreground hover:text-rose-500 transition-all group/btn"
                                            >
                                                <div className="w-12 h-12 bg-accent group-hover/btn:bg-rose-500/10 rounded-2xl flex items-center justify-center transition-all shadow-sm">
                                                    <Heart size={20} className="group-hover/btn:fill-current group-hover/btn:animate-ping-once" />
                                                </div>
                                                <span className="text-xs font-black tracking-[0.2em] uppercase">124.9K</span>
                                            </button>
                                            <button
                                                onClick={() => alert(language === 'th' ? 'บันทึกการตอบกลับแล้ว...' : 'Reply saved!')}
                                                className="flex items-center space-x-3 text-muted-foreground hover:text-primary transition-all group/btn"
                                            >
                                                <div className="w-12 h-12 bg-accent group-hover/btn:bg-primary/10 rounded-2xl flex items-center justify-center transition-all shadow-sm">
                                                    <MessageSquare size={20} />
                                                </div>
                                                <span className="text-xs font-black tracking-[0.2em] uppercase">8.2K</span>
                                            </button>
                                        </div>
                                        <button
                                            onClick={() => alert(language === 'th' ? 'แชร์แล้ว!' : 'Shared!')}
                                            className="w-12 h-12 bg-accent text-muted-foreground hover:text-emerald-500 hover:bg-emerald-500/10 rounded-2xl flex items-center justify-center transition-all shadow-sm group/share"
                                        >
                                            <Share2 size={20} className="group-hover/share:scale-110" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default FeedPage;
