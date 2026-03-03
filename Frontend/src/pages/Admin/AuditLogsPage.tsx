import React, { useState } from 'react';
import { Clock, Loader2, Shield, Activity, Fingerprint, Database, History, ChevronRight, Hash } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/axios';
import { useFormattedDate } from '../../utils/dateUtils';

interface AuditLog {
    id: number;
    action: string;
    details: string;
    user_id: number;
    username?: string;
    category: string;
    timestamp: string;
}

const AuditLogsPage: React.FC = () => {
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const { formatDate } = useFormattedDate();

    const { data: logs, isLoading } = useQuery<AuditLog[]>({
        queryKey: ['audit-logs', selectedCategory],
        queryFn: async () => {
            const url = selectedCategory === 'all'
                ? '/admin/audit-logs'
                : `/admin/audit-logs?category=${selectedCategory}`;
            const response = await api.get(url);
            return response.data;
        }
    });

    const getCategoryStyles = (category: string) => {
        switch (category?.toUpperCase()) {
            case 'AUTH': return 'bg-indigo-500/20 text-indigo-500 border-indigo-500/20 shadow-glow-indigo';
            case 'POST': return 'bg-emerald-500/20 text-emerald-600 border-emerald-500/20 shadow-glow-emerald';
            case 'CHAT': return 'bg-cyan-500/20 text-cyan-600 border-cyan-500/20 shadow-glow-cyan';
            case 'ADMIN': return 'bg-rose-500/20 text-rose-600 border-rose-500/20 shadow-glow-rose';
            case 'SYSTEM': return 'bg-amber-500/20 text-amber-600 border-amber-500/20 shadow-glow-amber';
            default: return 'bg-slate-500/20 text-slate-500 border-slate-500/20';
        }
    };

    const categories = [
        { id: 'all', icon: History },
        { id: 'AUTH', icon: Shield },
        { id: 'POST', icon: Database },
        { id: 'CHAT', icon: Activity },
        { id: 'ADMIN', icon: Fingerprint },
        { id: 'SYSTEM', icon: Hash },
    ];

    return (
        <div className="space-y-12 animate-fade-in pb-32">
            {/* Header Section */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
                <div>
                    <h1 className="text-5xl font-black tracking-tighter text-foreground mb-3">ประวัติกิจกรรม</h1>
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground opacity-60">ประวัติการใช้งานระบบและบันทึกกิจกรรมทั้งหมด</p>
                </div>

                <div className="flex flex-wrap bg-surface p-1.5 rounded-3xl border border-border shadow-premium">
                    {categories.map((cat) => (
                        <button
                            key={cat.id}
                            onClick={() => setSelectedCategory(cat.id)}
                            className={`flex items-center space-x-3 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${selectedCategory === cat.id ? 'bg-primary text-primary-foreground shadow-xl shadow-primary/20 scale-105' : 'text-muted-foreground hover:text-foreground'}`}
                        >
                            <cat.icon size={14} />
                            <span>{cat.id === 'all' ? 'ทั้งหมด' : cat.id}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Table Container */}
            <div className="bg-surface rounded-[3rem] border border-border shadow-premium-hover overflow-hidden relative">
                <div className="px-12 py-10 border-b border-border bg-accent/20 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <div className="w-2.5 h-2.5 bg-primary rounded-full animate-pulse shadow-glow"></div>
                        <h3 className="text-xs font-black text-foreground uppercase tracking-[0.3em]">รายการกิจกรรมล่าสุด</h3>
                    </div>
                    <div className="flex items-center space-x-2 text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-40">
                        <Activity size={12} />
                        <span>อัปเดตแบบเรียลไทม์</span>
                    </div>
                </div>

                <div className="overflow-x-auto custom-scrollbar">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-accent/30 border-b border-border">
                                <th className="px-10 py-6 text-[10px] font-black text-muted-foreground uppercase tracking-widest border-r border-border/50">เวลา</th>
                                <th className="px-10 py-6 text-[10px] font-black text-muted-foreground uppercase tracking-widest border-r border-border/50">หมวดหมู่</th>
                                <th className="px-10 py-6 text-[10px] font-black text-muted-foreground uppercase tracking-widest border-r border-border/50">ผู้ใช้</th>
                                <th className="px-10 py-6 text-[10px] font-black text-muted-foreground uppercase tracking-widest border-r border-border/50">การกระทำ</th>
                                <th className="px-10 py-6 text-[10px] font-black text-muted-foreground uppercase tracking-widest">รายละเอียด</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/50">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} className="py-40 text-center">
                                        <div className="flex flex-col items-center justify-center space-y-6">
                                            <Loader2 className="w-12 h-12 text-primary animate-spin" />
                                            <p className="font-black text-muted-foreground uppercase tracking-[0.4em] text-[10px]">กำลังโหลด...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : logs?.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="py-40 text-center">
                                        <div className="bg-accent/30 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                            <History size={32} className="text-muted-foreground/20" />
                                        </div>
                                        <p className="text-muted-foreground font-black uppercase tracking-widest text-[10px] italic opacity-40">ไม่พบรายการกิจกรรม</p>
                                    </td>
                                </tr>
                            ) : logs?.map((log) => (
                                <tr key={log.id} className="hover:bg-accent/10 transition-colors group">
                                    <td className="px-10 py-8 whitespace-nowrap border-r border-border/30">
                                        <div className="flex items-center space-x-4">
                                            <div className="p-2.5 bg-accent/50 rounded-xl text-muted-foreground group-hover:text-primary transition-colors">
                                                <Clock size={16} />
                                            </div>
                                            <div className="space-y-0.5">
                                                <p className="text-xs font-black text-foreground tracking-tighter uppercase">{formatDate(new Date(log.timestamp), 'dd/MM/yyyy')}</p>
                                                <p className="text-[10px] font-black text-muted-foreground uppercase opacity-40 tracking-widest">{formatDate(new Date(log.timestamp), 'HH:mm:ss')}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-10 py-8 border-r border-border/30">
                                        <span className={`text-[10px] font-black px-4 py-1.5 rounded-xl border uppercase tracking-[0.15em] ${getCategoryStyles(log.category)}`}>
                                            {log.category?.toUpperCase()}
                                        </span>
                                    </td>
                                    <td className="px-10 py-8 whitespace-nowrap border-r border-border/30">
                                        <div className="flex items-center space-x-4">
                                            <div className="w-10 h-10 bg-surface border border-border rounded-xl flex items-center justify-center text-[10px] font-black text-foreground shadow-sm group-hover:scale-105 transition-transform">
                                                {log.username?.[0] || '?'}
                                            </div>
                                            <div className="space-y-0.5">
                                                <p className="text-xs font-black text-foreground uppercase tracking-tighter">{log.username || 'ไม่ระบุ'}</p>
                                                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-30">ID: #{log.user_id}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-10 py-8 border-r border-border/30">
                                        <div className="flex items-center space-x-2">
                                            <ChevronRight size={12} className="text-primary opacity-40" />
                                            <span className="text-xs font-black text-foreground uppercase tracking-widest">{log.action}</span>
                                        </div>
                                    </td>
                                    <td className="px-10 py-8">
                                        <p className="text-xs font-medium text-muted-foreground leading-relaxed max-w-sm xl:max-w-md italic opacity-80">
                                            {log.details}
                                        </p>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Footer Summary */}
            <div className="flex items-center justify-center pt-8">
                <div className="flex items-center space-x-3 px-8 py-3 bg-accent/20 rounded-2xl border border-border">
                    <Shield size={14} className="text-primary" />
                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em]">SECURE SYSTEM PERSISTENCE END-TO-END VERIFIED</span>
                </div>
            </div>
        </div>
    );
};

export default AuditLogsPage;
