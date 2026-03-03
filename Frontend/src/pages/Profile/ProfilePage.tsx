import React, { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { Mail, Building2, Calendar, Shield, Edit, Settings, Globe, Command, Share2, Award, Trash2, AlertTriangle } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api, { API_URL } from '../../api/axios';
import EditProfileModal from '../../components/EditProfileModal';
import { useNavigate } from 'react-router-dom';

interface ProfileData {
    id: number;
    username: string;
    email: string;
    role_id: number;
    department_id: number;
    department_name: string | null;
    profile_image_url: string | null;
}

const ProfilePage: React.FC = () => {
    const { user, logout } = useAuthStore();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deletePassword, setDeletePassword] = useState('');

    const { data: profile, isLoading } = useQuery<ProfileData>({
        queryKey: ['profile', user?.id],
        queryFn: async () => {
            const response = await api.get('/user/profile');
            return response.data;
        },
        enabled: !!user,
    });

    const deleteAccountMutation = useMutation({
        mutationFn: async () => {
            await api.delete('/user/account', { data: { password: deletePassword } });
        },
        onSuccess: () => {
            logout();
            navigate('/login');
            alert('ลบบัญชีสำเร็จแล้ว');
        },
        onError: (error: any) => {
            alert(error.response?.data?.message || 'ไม่สามารถลบบัญชีได้');
        }
    });

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] space-y-6">
                <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                <p className="text-muted-foreground font-black uppercase tracking-[0.4em] text-xs">กำลังโหลด...</p>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto space-y-12 animate-fade-in pb-32">
            {/* Profile Header */}
            <div className="bg-surface rounded-[3.5rem] shadow-premium border border-border overflow-hidden relative">
                <div className="h-48 bg-linear-to-r from-primary/20 via-primary/5 to-transparent relative group">
                    <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                    <button
                        onClick={() => setIsEditModalOpen(true)}
                        className="absolute top-8 right-10 p-4 bg-surface shadow-premium rounded-2xl text-foreground hover:text-primary transition-all border border-border hover:border-primary/50 group/btn"
                    >
                        <Edit size={20} className="group-hover/btn:rotate-12 transition-transform" />
                    </button>

                    {/* Decorative Elements */}
                    <div className="absolute bottom-4 left-10 flex space-x-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary/40 animate-pulse"></div>
                        <div className="w-1.5 h-1.5 rounded-full bg-primary/20 animate-pulse delay-75"></div>
                        <div className="w-1.5 h-1.5 rounded-full bg-primary/10 animate-pulse delay-150"></div>
                    </div>
                </div>

                <div className="px-12 pb-12">
                    <div className="relative -mt-20 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-8">
                        <div className="flex flex-col md:flex-row items-center md:items-end space-y-4 md:space-y-0 md:space-x-8">
                            <div className="w-40 h-40 rounded-[3rem] bg-accent border-[6px] border-surface shadow-premium overflow-hidden flex items-center justify-center">
                                {profile?.profile_image_url ? (
                                    <img
                                        src={`${API_URL}${profile.profile_image_url}`}
                                        className="w-full h-full object-cover"
                                        alt="Profile"
                                    />
                                ) : (
                                    <span className="text-5xl font-black text-primary uppercase">
                                        {profile?.username?.[0] || user?.username?.[0]}
                                    </span>
                                )}
                            </div>

                            <div className="text-center md:text-left space-y-3 pb-2">
                                <div className="flex flex-col sm:flex-row items-center gap-3">
                                    <h1 className="text-4xl font-black tracking-tighter text-foreground uppercase">{profile?.username || user?.username}</h1>
                                    <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border ${profile?.role_id === 3 ? 'bg-primary/20 text-primary border-primary/20' : 'bg-accent text-muted-foreground border-border'}`}>
                                        {profile?.role_id === 3 ? 'แอดมิน' : profile?.role_id === 2 ? 'อาจารย์' : 'นักศึกษา'}
                                    </span>
                                </div>
                                <div className="flex items-center justify-center md:justify-start space-x-6 text-muted-foreground">
                                    <p className="flex items-center text-[10px] font-black uppercase tracking-widest opacity-60">
                                        <Building2 size={12} className="mr-2 text-primary" />
                                        {profile?.department_name || 'ไม่ระบุแผนก'}
                                    </p>
                                    <p className="flex items-center text-[10px] font-black uppercase tracking-widest opacity-60">
                                        <Globe size={12} className="mr-2 text-primary" />
                                        SSP Community
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-center space-x-4">
                            <button
                                onClick={() => alert("Settings coming soon...")}
                                className="p-4 bg-surface border border-border text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-3xl transition-all"
                            >
                                <Settings size={22} />
                            </button>
                            <button
                                onClick={() => alert("ลิงก์โปรไฟล์ถูกคัดลอกแล้ว")}
                                className="px-10 py-4 bg-primary text-primary-foreground rounded-3xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all"
                            >
                                ดูโปรไฟล์สาธารณะ
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Profile Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Statistics & Bio */}
                <div className="lg:col-span-4 space-y-10">
                    <div className="bg-surface p-10 rounded-[3rem] border border-border shadow-premium space-y-10">
                        <div>
                            <h3 className="text-xs font-black text-foreground uppercase tracking-[0.3em] mb-8">ข้อมูลผู้ใช้</h3>
                            <div className="space-y-6">
                                <div className="flex items-center justify-between p-5 bg-accent/30 rounded-2xl border border-border/50">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-10 h-10 bg-surface rounded-xl flex items-center justify-center text-primary shadow-sm border border-border">
                                            <Mail size={18} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60">อีเมล</p>
                                            <p className="text-xs font-black text-foreground lowercase tracking-tighter truncate max-w-[160px]">{profile?.email || user?.email}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between p-5 bg-accent/30 rounded-2xl border border-border/50">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-10 h-10 bg-surface rounded-xl flex items-center justify-center text-primary shadow-sm border border-border">
                                            <Calendar size={18} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60">สมัครเมื่อ</p>
                                            <p className="text-xs font-black text-foreground uppercase tracking-widest">ก.พ. 2026</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between p-5 bg-accent/30 rounded-2xl border border-border/50">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-10 h-10 bg-surface rounded-xl flex items-center justify-center text-primary shadow-sm border border-border">
                                            <Shield size={18} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60">ระดับสิทธิ์</p>
                                            <p className="text-xs font-black text-foreground uppercase tracking-widest">ระดับ-{profile?.role_id}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="pt-8 border-t border-border">
                            <h3 className="text-xs font-black text-foreground uppercase tracking-[0.3em] mb-6">เครื่องหมายและสิทธิพิเศษ</h3>
                            <div className="flex flex-wrap gap-3">
                                <div className="w-12 h-12 bg-amber-500/10 text-amber-500 rounded-xl flex items-center justify-center border border-amber-500/20" title="ผู้บุกเบิกระบบ">
                                    <Award size={20} />
                                </div>
                                <div className="w-12 h-12 bg-indigo-500/10 text-indigo-500 rounded-xl flex items-center justify-center border border-indigo-500/20" title="ผู้เชี่ยวชาญระบบ">
                                    <Command size={20} />
                                </div>
                                <div className="w-12 h-12 bg-emerald-500/10 text-emerald-500 rounded-xl flex items-center justify-center border border-emerald-500/20" title="ผู้แชร์ข้อมูล">
                                    <Share2 size={20} />
                                </div>
                                <div className="w-12 h-12 border-2 border-dashed border-border rounded-xl flex items-center justify-center text-muted-foreground/20">
                                    <span className="text-[10px] font-black tracking-widest">+</span>
                                </div>
                            </div>
                        </div>

                        {/* Danger Zone - Delete Account */}
                        <div className="pt-8 border-t border-red-200">
                            <h3 className="text-xs font-black text-red-500 uppercase tracking-[0.3em] mb-4 flex items-center gap-2">
                                <AlertTriangle size={14} />
                                โซนอันตราย
                            </h3>
                            <button
                                onClick={() => setIsDeleteModalOpen(true)}
                                className="w-full p-4 bg-red-50 text-red-600 hover:bg-red-100 rounded-2xl border border-red-200 transition-all flex items-center justify-center gap-2 font-black text-[10px] uppercase tracking-widest"
                            >
                                <Trash2 size={16} />
                                ลบบัญชี
                            </button>
                        </div>
                    </div>
                </div>

                {/* Main Activity */}
                <div className="lg:col-span-8 space-y-10">
                    <div className="bg-surface rounded-[3rem] border border-border shadow-premium min-h-[500px] flex flex-col items-center justify-center text-center p-20 space-y-8 relative overflow-hidden group">
                        <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-transparent via-primary/20 to-transparent"></div>
                        <div className="w-24 h-24 bg-accent/50 rounded-[2.5rem] flex items-center justify-center group-hover:scale-110 transition-transform duration-700">
                            <Command size={48} className="text-muted-foreground opacity-20" />
                        </div>
                        <div className="space-y-4 max-w-sm">
                            <h3 className="text-2xl font-black text-foreground uppercase tracking-tight">ประวัติการส่งข้อมูล</h3>
                            <p className="text-muted-foreground font-medium text-sm leading-relaxed opacity-60 italic">ข้อมูลของคุณจะแสดงในพื้นที่นี้เมื่อการประมวลผลเสร็จสิ้น</p>
                        </div>
                        <button className="px-8 py-3 bg-accent/50 text-muted-foreground hover:text-primary font-black text-[10px] uppercase tracking-widest rounded-2xl border border-border transition-all">
                            รีเฟรชข้อมูล
                        </button>
                    </div>
                </div>
            </div>

            {/* Modals */}
            {profile && (
                <EditProfileModal
                    isOpen={isEditModalOpen}
                    onClose={() => setIsEditModalOpen(false)}
                    initialData={{
                        username: profile.username,
                        email: profile.email,
                        department_id: profile.department_id,
                        profile_image_url: profile.profile_image_url || undefined
                    }}
                />
            )}

            {/* Delete Account Modal */}
            {isDeleteModalOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-surface rounded-3xl border border-red-200 shadow-2xl max-w-md w-full p-8 space-y-6 animate-in fade-in zoom-in duration-300">
                        <div className="flex items-center gap-4 text-red-500">
                            <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center">
                                <AlertTriangle size={24} />
                            </div>
                            <h3 className="text-lg font-black uppercase tracking-tight">ลบบัญชี?</h3>
                        </div>
                        
                        <p className="text-sm text-muted-foreground leading-relaxed">
                            การกระทำนี้ไม่สามารถย้อนกลับได้ ข้อมูล โพสต์ และการเชื่อมต่อทั้งหมดของคุณจะถูกลบออกจากระบบถาวร
                        </p>
                        
                        <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                                ใส่รหัสผ่านเพื่อยืนยัน
                            </label>
                            <input
                                type="password"
                                value={deletePassword}
                                onChange={(e) => setDeletePassword(e.target.value)}
                                placeholder="รหัสผ่านของคุณ..."
                                className="w-full p-4 bg-accent/30 border border-border rounded-2xl text-sm font-bold focus:outline-none focus:border-red-400 transition-colors"
                            />
                        </div>
                        
                        <div className="flex gap-3 pt-2">
                            <button
                                onClick={() => {
                                    setIsDeleteModalOpen(false);
                                    setDeletePassword('');
                                }}
                                className="flex-1 p-4 bg-accent/50 text-foreground rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-accent transition-colors"
                            >
                                ยกเลิก
                            </button>
                            <button
                                onClick={() => deleteAccountMutation.mutate()}
                                disabled={!deletePassword || deleteAccountMutation.isPending}
                                className="flex-1 p-4 bg-red-500 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {deleteAccountMutation.isPending ? 'กำลังลบ...' : 'ลบ'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProfilePage;
