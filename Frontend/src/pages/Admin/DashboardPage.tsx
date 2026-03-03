import React, { useState } from 'react';
import { Users, Search, Edit2, Building2, Loader2, Trash2, X, Save, User, ShieldAlert, Database, Activity } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api, { API_URL } from '../../api/axios';

interface UserData {
    id: number;
    username: string;
    email: string;
    role_id: number;
    role_name: string;
    department_id: number;
    department_name: string;
    profile_image_url?: string | null;
    created_at: string;
    is_deleted?: boolean;
    deleted_at?: string;
    newPassword?: string;
}

interface Department {
    id: number;
    name: string;
}

interface PostData {
    id: number;
    title: string;
    content: string;
    visibility: string;
    author_id: number;
    username: string;
    author_is_deleted?: boolean;
    author_deleted_at?: string;
    created_at: string;
}

const DashboardPage: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState<'users' | 'posts'>('users');
    const [editingUser, setEditingUser] = useState<UserData | null>(null);
    const [editingPost, setEditingPost] = useState<PostData | null>(null);
    const queryClient = useQueryClient();

    const { data: users, isLoading: usersLoading } = useQuery<UserData[]>({
        queryKey: ['admin-users'],
        queryFn: async () => {
            const response = await api.get('/admin/users');
            return response.data;
        }
    });

    const { data: posts, isLoading: postsLoading } = useQuery<PostData[]>({
        queryKey: ['admin-posts'],
        queryFn: async () => {
            const response = await api.get('/posts');
            return response.data;
        }
    });

    const { data: departments } = useQuery<Department[]>({
        queryKey: ['departments'],
        queryFn: async () => {
            const response = await api.get('/departments');
            return response.data;
        }
    });

    const userUpdateMutation = useMutation({
        mutationFn: async (updatedData: Partial<UserData>) => {
            await api.put(`/admin/users/${editingUser?.id}`, updatedData);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-users'] });
            setEditingUser(null);
            alert('อัปเดตข้อมูลผู้ใช้เรียบร้อย');
        }
    });

    const postUpdateMutation = useMutation({
        mutationFn: async (updatedData: Partial<PostData>) => {
            await api.put(`/posts/${editingPost?.id}`, updatedData);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-posts'] });
            setEditingPost(null);
            alert('อัปเดตโพสต์เรียบร้อย');
        }
    });

    const deleteUserMutation = useMutation({
        mutationFn: async (id: number) => {
            if (window.confirm('ยืนยันการลบผู้ใช้? การกระทำนี้ไม่สามารถยกเลิกได้')) {
                await api.delete(`/admin/users/${id}`);
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-users'] });
        }
    });

    const deletePostMutation = useMutation({
        mutationFn: async (id: number) => {
            if (window.confirm('ยืนยันการลบโพสต์? โพสต์ที่ถูกลบไม่สามารถกู้คืนได้')) {
                await api.delete(`/posts/${id}`);
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-posts'] });
        }
    });

    const filteredUsers = users?.filter(u =>
        u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filteredPosts = posts?.filter(p =>
        p.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.content?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.username?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-12 animate-fade-in pb-20">
            {/* Header Section */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
                <div>
                    <h1 className="text-5xl font-black tracking-tighter text-foreground mb-2">จัดการระบบ</h1>
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground opacity-60">ผู้ดูแลระบบและการจัดการข้อมูล</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex bg-surface p-1.5 rounded-2xl border border-border shadow-premium">
                        <button
                            onClick={() => setActiveTab('users')}
                            className={`px-8 py-3 rounded-xl text-[10px] font-black tracking-widest transition-all ${activeTab === 'users' ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' : 'text-muted-foreground hover:text-foreground'}`}
                        >
                            ผู้ใช้
                        </button>
                        <button
                            onClick={() => setActiveTab('posts')}
                            className={`px-8 py-3 rounded-xl text-[10px] font-black tracking-widest transition-all ${activeTab === 'posts' ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' : 'text-muted-foreground hover:text-foreground'}`}
                        >
                            โพสต์
                        </button>
                    </div>

                    <div className="relative group min-w-[320px]">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
                        <input
                            type="text"
                            placeholder={`ค้นหา${activeTab === 'users' ? 'ผู้ใช้' : 'โพสต์'}...`}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-14 pr-6 py-4 bg-surface border border-border rounded-3xl shadow-premium focus:ring-4 focus:ring-primary/5 focus:border-primary/50 outline-none transition-all font-black text-xs uppercase tracking-widest placeholder:text-muted-foreground/30"
                        />
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'ผู้ใช้', value: users?.length || '0', icon: Users, color: 'text-primary' },
                    { label: 'โพสต์', value: posts?.length || '0', icon: Database, color: 'text-emerald-500' },
                    { label: 'ระดับความปลอดภัย', value: 'สูง', icon: ShieldAlert, color: 'text-amber-500' },
                    { label: 'การใช้งาน', value: 'ปกติ', icon: Activity, color: 'text-indigo-500' },
                ].map((stat, i) => (
                    <div key={i} className="bg-surface p-8 rounded-[2.5rem] border border-border shadow-premium hover:shadow-premium-hover transition-all group overflow-hidden relative">
                        <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-all duration-700"></div>
                        <div className="relative z-10 space-y-4">
                            <div className={`w-14 h-14 rounded-2xl bg-accent flex items-center justify-center ${stat.color} group-hover:rotate-6 transition-transform`}>
                                <stat.icon size={24} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">{stat.label}</p>
                                <p className="text-3xl font-black text-foreground tracking-tight">{stat.value}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Table Container */}
            <div className="bg-surface rounded-[3rem] border border-border shadow-premium overflow-hidden">
                <div className="px-10 py-8 border-b border-border bg-accent/20 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <div className="w-3 h-3 bg-primary rounded-full animate-pulse shadow-glow"></div>
                        <h3 className="text-xs font-black text-foreground uppercase tracking-[0.3em]">{activeTab === 'users' ? 'รายการผู้ใช้' : 'รายการโพสต์'}</h3>
                    </div>
                </div>

                <div className="overflow-x-auto custom-scrollbar">
                    {activeTab === 'users' ? (
                        usersLoading ? (
                            <div className="p-40 flex flex-col items-center justify-center space-y-6">
                                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                                <p className="font-black text-muted-foreground uppercase tracking-[0.4em] text-[10px]">กำลังโหลด...</p>
                            </div>
                        ) : (
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="bg-accent/30">
                                        <th className="px-10 py-6 text-[10px] font-black text-muted-foreground uppercase tracking-widest border-r border-border/50">ผู้ใช้</th>
                                        <th className="px-10 py-6 text-[10px] font-black text-muted-foreground uppercase tracking-widest border-r border-border/50">สิทธิ์</th>
                                        <th className="px-10 py-6 text-[10px] font-black text-muted-foreground uppercase tracking-widest border-r border-border/50">แผนก</th>
                                        <th className="px-10 py-6 text-[10px] font-black text-muted-foreground uppercase tracking-widest border-r border-border/50">วันที่สมัคร</th>
                                        <th className="px-10 py-6 text-[10px] font-black text-muted-foreground uppercase tracking-widest text-right">จัดการ</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/50">
                                    {filteredUsers?.map((user) => (
                                        <tr key={user.id} className={`hover:bg-accent/10 transition-colors group ${user.is_deleted ? 'bg-red-50/50' : ''}`}>
                                            <td className="px-10 py-8">
                                                <div className="flex items-center space-x-5">
                                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-primary font-black overflow-hidden border-2 shadow-lg ${user.is_deleted ? 'bg-red-100 border-red-200 grayscale' : 'bg-primary/10 border-border'}`}>
                                                        {user.profile_image_url ? (
                                                            <img src={`${API_URL}${user.profile_image_url}`} alt="" className="w-full h-full object-cover" />
                                                        ) : (
                                                            <span className="text-xl">{user.username[0].toUpperCase()}</span>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className={`font-black text-sm tracking-tighter uppercase ${user.is_deleted ? 'text-red-500 line-through' : 'text-foreground'}`}>
                                                            {user.username}
                                                            {user.is_deleted && <span className="ml-2 px-2 py-0.5 bg-red-500 text-white text-[9px] rounded-full">ถูกลบ</span>}
                                                        </p>
                                                        <p className="text-[10px] text-muted-foreground font-bold lowercase tracking-normal">{user.email}</p>
                                                        {user.is_deleted && user.deleted_at && (
                                                            <p className="text-[10px] text-red-400 mt-1">ถูกลบเมื่อ: {new Date(user.deleted_at).toLocaleDateString()}</p>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-10 py-8">
                                                <span className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border ${user.id === 1 ? 'bg-primary/20 text-primary border-primary/20' : 'bg-accent text-muted-foreground border-border'} ${user.is_deleted ? 'opacity-50' : ''}`}>
                                                    {user.role_name}
                                                </span>
                                            </td>
                                            <td className="px-10 py-8">
                                                <div className={`flex items-center text-muted-foreground text-[11px] font-black uppercase tracking-widest ${user.is_deleted ? 'opacity-50' : ''}`}>
                                                    <Building2 className="w-3.5 h-3.5 mr-2 opacity-50" />
                                                    {user.department_name || 'ระบบหลัก'}
                                                </div>
                                            </td>
                                            <td className={`px-10 py-8 text-[10px] text-muted-foreground font-black tracking-widest uppercase mb-1 ${user.is_deleted ? 'opacity-50' : ''}`}>
                                                {new Date(user.created_at).toLocaleDateString()}
                                            </td>
                                            <td className="px-10 py-8 text-right">
                                                <div className="flex items-center justify-end space-x-3">
                                                    {!user.is_deleted && (
                                                        <>
                                                            <button onClick={() => setEditingUser(user)} className="p-3 bg-surface border border-border text-muted-foreground hover:text-primary hover:border-primary/50 rounded-xl transition-all"><Edit2 size={16} /></button>
                                                            <button onClick={() => deleteUserMutation.mutate(user.id)} className="p-3 bg-surface border border-border text-muted-foreground hover:text-red-500 hover:border-red-500/50 rounded-xl transition-all"><Trash2 size={16} /></button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )
                    ) : (
                        postsLoading ? (
                            <div className="p-40 flex flex-col items-center justify-center space-y-6">
                                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                                <p className="font-black text-muted-foreground uppercase tracking-[0.4em] text-[10px]">กำลังเข้าถึงข้อมูลโพสต์...</p>
                            </div>
                        ) : (
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="bg-accent/30">
                                        <th className="px-10 py-6 text-[10px] font-black text-muted-foreground uppercase tracking-widest border-r border-border/50">รหัสโพสต์</th>
                                        <th className="px-10 py-6 text-[10px] font-black text-muted-foreground uppercase tracking-widest border-r border-border/50">รหัสผู้สร้าง</th>
                                        <th className="px-10 py-6 text-[10px] font-black text-muted-foreground uppercase tracking-widest border-r border-border/50">สถานะการมองเห็น</th>
                                        <th className="px-10 py-6 text-[10px] font-black text-muted-foreground uppercase tracking-widest border-r border-border/50">วันที่สร้าง</th>
                                        <th className="px-10 py-6 text-[10px] font-black text-muted-foreground uppercase tracking-widest text-right">จัดการ</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/50">
                                    {filteredPosts?.map((post) => (
                                        <tr key={post.id} className={`hover:bg-accent/10 transition-colors group ${post.author_is_deleted ? 'bg-red-50/30' : ''}`}>
                                            <td className="px-10 py-8 max-w-sm">
                                                <div>
                                                    <p className="font-black text-foreground text-sm tracking-tighter uppercase truncate mb-1">{post.title || 'ไม่มีหัวข้อ'}</p>
                                                    <p className="text-[10px] text-muted-foreground font-medium truncate opacity-60">{post.content.substring(0, 80)}...</p>
                                                </div>
                                            </td>
                                            <td className="px-10 py-8">
                                                <div className="flex items-center space-x-3 text-muted-foreground">
                                                    <User size={14} className={`opacity-40 ${post.author_is_deleted ? 'text-red-400' : ''}`} />
                                                    <span className={`text-[10px] font-black uppercase tracking-widest ${post.author_is_deleted ? 'text-red-500 line-through' : ''}`}>
                                                        {post.username}
                                                        {post.author_is_deleted && <span className="ml-2 px-2 py-0.5 bg-red-500 text-white text-[7px] rounded-full">ถูกลบ</span>}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-10 py-8">
                                                <span className={`px-5 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border ${post.visibility === 'public' ? 'bg-primary/20 text-primary border-primary/20' : 'bg-amber-500/20 text-amber-500 border-amber-500/20'}`}>
                                                    {post.visibility}
                                                </span>
                                            </td>
                                            <td className="px-10 py-8 text-[10px] text-muted-foreground font-black tracking-widest uppercase">
                                                {new Date(post.created_at).toLocaleDateString()}
                                            </td>
                                            <td className="px-10 py-8 text-right">
                                                <div className="flex items-center justify-end space-x-3">
                                                    <button onClick={() => setEditingPost(post)} className="p-3 bg-surface border border-border text-muted-foreground hover:text-primary hover:border-primary/50 rounded-xl transition-all"><Edit2 size={16} /></button>
                                                    <button onClick={() => deletePostMutation.mutate(post.id)} className="p-3 bg-surface border border-border text-muted-foreground hover:text-red-500 hover:border-red-500/50 rounded-xl transition-all"><Trash2 size={16} /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )
                    )}
                </div>
            </div>

            {/* Modals */}
            {editingUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-background/80 backdrop-blur-md animate-fade-in">
                    <div className="bg-surface w-full max-w-2xl rounded-[3rem] shadow-premium border border-border overflow-hidden animate-in zoom-in-95 duration-500">
                        <div className="px-12 py-10 border-b border-border bg-accent/20 flex items-center justify-between">
                            <div>
                                <h3 className="text-3xl font-black text-foreground tracking-tighter uppercase">แก้ไขผู้ใช้</h3>
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] mt-1">รหัสผู้ใช้: {editingUser.id}</p>
                            </div>
                            <button onClick={() => setEditingUser(null)} className="p-4 hover:bg-accent text-muted-foreground hover:text-foreground rounded-2xl transition-all"><X size={24} /></button>
                        </div>
                        <div className="p-12 space-y-8">
                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1 opacity-60">ชื่อผู้ใช้</label>
                                    <input type="text" className="w-full px-6 py-4 bg-accent/30 border border-border/50 rounded-2xl font-black text-foreground focus:border-primary/50 focus:ring-4 focus:ring-primary/5 outline-none transition-all uppercase tracking-widest text-xs" value={editingUser.username} onChange={(e) => setEditingUser({ ...editingUser, username: e.target.value })} />
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1 opacity-60">อีเมล</label>
                                    <input type="email" className="w-full px-6 py-4 bg-accent/30 border border-border/50 rounded-2xl font-black text-foreground focus:border-primary/50 focus:ring-4 focus:ring-primary/5 outline-none transition-all lowercase tracking-normal text-xs" value={editingUser.email} onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })} />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1 opacity-60">ระดับสิทธิ์</label>
                                    <select className="w-full px-6 py-4 bg-accent/30 border border-border/50 rounded-2xl font-black text-foreground focus:border-primary/50 focus:ring-4 focus:ring-primary/5 outline-none transition-all uppercase tracking-widest text-xs" value={editingUser.role_id} onChange={(e) => setEditingUser({ ...editingUser, role_id: parseInt(e.target.value) })}>
                                        <option value={1}>นักศึกษา</option>
                                        <option value={2}>อาจารย์</option>
                                        <option value={3}>แอดมิน</option>
                                    </select>
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1 opacity-60">แผนก</label>
                                    <select className="w-full px-6 py-4 bg-accent/30 border border-border/50 rounded-2xl font-black text-foreground focus:border-primary/50 focus:ring-4 focus:ring-primary/5 outline-none transition-all uppercase tracking-widest text-xs" value={editingUser.department_id || ''} onChange={(e) => setEditingUser({ ...editingUser, department_id: parseInt(e.target.value) })}>
                                        <option value="">ไม่ระบุ</option>
                                        {departments?.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">รีเซ็ตรหัสผ่าน</label>
                                <input type="password" placeholder="ใส่รหัสผ่านใหม่..." className="w-full px-6 py-4 bg-accent/30 border border-primary/20 rounded-2xl font-black text-foreground focus:border-primary/50 focus:ring-4 focus:ring-primary/5 outline-none transition-all placeholder:text-muted-foreground/20 text-xs tracking-[0.5em]" value={editingUser.newPassword || ''} onChange={(e) => setEditingUser({ ...editingUser, newPassword: e.target.value })} />
                            </div>
                        </div>

                        <div className="px-12 py-10 bg-accent/10 border-t border-border flex gap-6">
                            <button onClick={() => userUpdateMutation.mutate(editingUser)} disabled={userUpdateMutation.isPending} className="flex-1 bg-primary text-primary-foreground py-5 rounded-3xl font-black text-xs uppercase tracking-[0.2em] hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-4">
                                {userUpdateMutation.isPending ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                                <span>บันทึก</span>
                            </button>
                            <button onClick={() => setEditingUser(null)} className="px-10 py-5 bg-surface border border-border text-muted-foreground font-black text-xs uppercase tracking-widest rounded-3xl hover:bg-accent transition-all">ยกเลิก</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Post Edit Modal */}
            {editingPost && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-background/80 backdrop-blur-md animate-fade-in">
                    <div className="bg-surface w-full max-w-3xl rounded-[3rem] shadow-premium border border-border overflow-hidden animate-in zoom-in-95 duration-500">
                        <div className="px-12 py-10 border-b border-border bg-accent/20 flex items-center justify-between">
                            <div>
                                <h3 className="text-3xl font-black text-foreground tracking-tighter uppercase">แก้ไขโพสต์</h3>
                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] mt-1">รหัสโพสต์: {editingPost.id}</p>
                            </div>
                            <button onClick={() => setEditingPost(null)} className="p-4 hover:bg-accent text-muted-foreground hover:text-foreground rounded-2xl transition-all"><X size={24} /></button>
                        </div>
                        <div className="p-12 space-y-8">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1 opacity-60">หัวข้อ</label>
                                <input type="text" className="w-full px-6 py-4 bg-accent/30 border border-border/50 rounded-2xl font-black text-foreground focus:border-primary/50 focus:ring-4 focus:ring-primary/5 outline-none transition-all uppercase tracking-widest text-xs" value={editingPost.title} onChange={(e) => setEditingPost({ ...editingPost, title: e.target.value })} />
                            </div>
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1 opacity-60">เนื้อหา</label>
                                <textarea className="w-full px-6 py-4 bg-accent/30 border border-border/50 rounded-4xl font-medium text-foreground focus:border-primary/50 focus:ring-4 focus:ring-primary/5 outline-none transition-all min-h-[220px] resize-none text-sm" value={editingPost.content} onChange={(e) => setEditingPost({ ...editingPost, content: e.target.value })} />
                            </div>
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1 opacity-60">การมองเห็น</label>
                                <select className="w-full px-6 py-4 bg-accent/30 border border-border/50 rounded-2xl font-black text-foreground focus:border-primary/50 focus:ring-4 focus:ring-primary/5 outline-none transition-all uppercase tracking-widest text-xs" value={editingPost.visibility} onChange={(e) => setEditingPost({ ...editingPost, visibility: e.target.value })}>
                                    <option value="public">สาธารณะ</option>
                                    <option value="department">เฉพาะแผนก</option>
                                </select>
                            </div>
                        </div>
                        <div className="px-12 py-10 bg-accent/10 border-t border-border flex gap-6">
                            <button onClick={() => postUpdateMutation.mutate(editingPost)} disabled={postUpdateMutation.isPending} className="flex-1 bg-primary text-primary-foreground py-5 rounded-3xl font-black text-xs uppercase tracking-[0.2em] hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-4">
                                {postUpdateMutation.isPending ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                                <span>บันทึก</span>
                            </button>
                            <button onClick={() => setEditingPost(null)} className="px-10 py-5 bg-surface border border-border text-muted-foreground font-black text-xs uppercase tracking-widest rounded-3xl hover:bg-accent transition-all">ยกเลิก</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DashboardPage;
