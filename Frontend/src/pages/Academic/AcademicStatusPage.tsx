import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { GraduationCap, Calendar, Award, FileCheck, CircleCheck, TrendingUp, Shell } from 'lucide-react';
import api from '../../api/axios';
import { useAuthStore } from '../../store/authStore';

interface AcademicRecord {
    id: number;
    semester: string;
    gpa: number;
    credits_earned: number;
    status: string;
}

const AcademicStatusPage: React.FC = () => {
    const { user } = useAuthStore();
    const { data: records, isLoading } = useQuery<AcademicRecord[]>({
        queryKey: ['academic-status'],
        queryFn: async () => {
            const response = await api.get('/user/academic-status');
            return response.data;
        },
    });

    const latestRecord = records?.[0];
    const totalCredits = records?.reduce((acc, curr) => acc + curr.credits_earned, 0) || 0;

    return (
        <div className="max-w-6xl mx-auto space-y-12 animate-fade-in pb-32">
            {/* Header Section */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
                <div className="flex items-center space-x-6">
                    <div className="w-20 h-20 bg-primary rounded-4xl flex items-center justify-center text-primary-foreground shadow-premium border-4 border-surface overflow-hidden relative group">
                        <div className="absolute inset-0 bg-white/20 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left"></div>
                        <GraduationCap size={40} className="relative z-10" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-black tracking-tighter text-foreground">สถานะวิชาการ</h1>
                        <p className="text-[10px] font-black uppercase tracking-[0.4rem] text-muted-foreground opacity-60">ผู้ใช้: {user?.username} / รหัส: #{user?.id}</p>
                    </div>
                </div>

                <div className="flex items-center bg-surface border border-border rounded-4xl p-2 shadow-premium">
                    <div className="px-10 py-4 text-center border-r border-border">
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1 opacity-60">เกรดเฉลี่ย</p>
                        <p className="text-3xl font-black text-primary tracking-tighter">{latestRecord?.gpa?.toFixed(2) || '0.00'}</p>
                    </div>
                    <div className="px-10 py-4 text-center">
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1 opacity-60">หน่วยกิต</p>
                        <p className="text-3xl font-black text-foreground tracking-tighter">{totalCredits}</p>
                    </div>
                </div>
            </div>

            {isLoading ? (
                <div className="py-40 flex flex-col items-center justify-center space-y-6">
                    <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    <p className="font-black text-muted-foreground uppercase tracking-[0.5em] text-xs">กำลังโหลดข้อมูล...</p>
                </div>
            ) : !records?.length ? (
                <div className="bg-surface rounded-[3rem] border-2 border-dashed border-border p-32 text-center group hover:border-primary/30 transition-colors">
                    <div className="w-24 h-24 bg-accent/50 rounded-4xl flex items-center justify-center mx-auto mb-8 group-hover:scale-110 transition-transform duration-500">
                        <Shell size={48} className="text-muted-foreground opacity-20" />
                    </div>
                    <h3 className="text-2xl font-black text-foreground uppercase tracking-tight mb-4">ไม่มีข้อมูล</h3>
                    <p className="text-muted-foreground font-medium max-w-sm mx-auto leading-relaxed">ไม่พบข้อมูลสถานะวิชาการ กรุณาติดต่อฝ่ายทะเบียน</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    {/* Left Sidebar Info */}
                    <div className="lg:col-span-4 space-y-8">
                        <div className="bg-surface p-10 rounded-[3rem] border border-border shadow-premium relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-125 transition-transform duration-1000">
                                <Award size={160} />
                            </div>
                            <h3 className="text-xs font-black text-foreground uppercase tracking-[0.3em] mb-10 flex items-center space-x-3">
                                <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></div>
                                <span>สถานะการศึกษา</span>
                            </h3>

                            <div className="space-y-6">
                                <div className="p-6 bg-primary/5 rounded-4xl border border-primary/10 group-hover:bg-primary/10 transition-colors">
                                    <div className="flex items-center justify-between mb-4">
                                        <p className="text-[10px] font-black text-primary uppercase tracking-widest">สถานะปัจจุบัน</p>
                                        <CircleCheck size={16} className="text-primary" />
                                    </div>
                                    <p className="text-2xl font-black text-foreground uppercase tracking-tighter">{latestRecord?.status || 'Active'}</p>
                                </div>

                                <div className="p-6 bg-accent/30 rounded-4xl border border-border">
                                    <div className="flex items-center justify-between mb-4">
                                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">ภาคการศึกษาถัดไป</p>
                                        <TrendingUp size={16} className="text-muted-foreground opacity-30" />
                                    </div>
                                    <p className="text-sm font-black text-foreground uppercase tracking-widest italic opacity-80">ภาคเรียนที่ 1/2026</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-foreground p-10 rounded-[3rem] text-background shadow-premium-hover relative overflow-hidden group">
                            <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                            <div className="relative z-10 space-y-6">
                                <div className="w-14 h-14 bg-background/10 rounded-2xl flex items-center justify-center">
                                    <FileCheck size={28} className="text-primary" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-black uppercase tracking-tighter mb-2">ทรานสคริปต์</h3>
                                    <p className="text-background/60 text-xs font-medium leading-relaxed">ดาวน์โหลดเอกสารสถานะวิชาการของคุณ</p>
                                </div>
                                <button className="w-full py-5 bg-background text-foreground hover:bg-primary hover:text-primary-foreground rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all shadow-xl shadow-black/10">
                                    ขอเอกสาร
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Right Table Section */}
                    <div className="lg:col-span-8">
                        <div className="bg-surface rounded-[3rem] border border-border shadow-premium overflow-hidden">
                            <div className="p-10 border-b border-border bg-accent/20">
                                <h3 className="text-xs font-black text-foreground uppercase tracking-[0.3em]">ประวัติการศึกษา</h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-accent/30 border-b border-border">
                                            <th className="px-10 py-6 text-[10px] font-black text-muted-foreground uppercase tracking-widest border-r border-border/50">ภาคเรียน</th>
                                            <th className="px-10 py-6 text-[10px] font-black text-muted-foreground uppercase tracking-widest text-center border-r border-border/50">เกรดเฉลี่ย</th>
                                            <th className="px-10 py-6 text-[10px] font-black text-muted-foreground uppercase tracking-widest text-center">หน่วยกิต</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border/50">
                                        {records?.map((record) => (
                                            <tr key={record.id} className="hover:bg-accent/10 transition-colors group">
                                                <td className="px-10 py-8">
                                                    <div className="flex items-center space-x-4">
                                                        <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center text-muted-foreground group-hover:text-primary transition-colors">
                                                            <Calendar size={18} />
                                                        </div>
                                                        <span className="font-black text-foreground text-sm uppercase tracking-widest">{record.semester}</span>
                                                    </div>
                                                </td>
                                                <td className="px-10 py-8 text-center border-x border-border/50">
                                                    <span className={`inline-block min-w-[80px] px-6 py-2.5 rounded-full font-black text-xs border tracking-widest ${record.gpa >= 3.5 ? 'bg-primary text-primary-foreground border-primary' : 'bg-surface text-foreground border-border'}`}>
                                                        {record.gpa.toFixed(2)}
                                                    </span>
                                                </td>
                                                <td className="px-10 py-8 text-center">
                                                    <div className="flex items-center justify-center space-x-2">
                                                        <span className="text-lg font-black text-foreground tracking-tighter">{record.credits_earned}</span>
                                                        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-40">หน่วยกิต</span>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AcademicStatusPage;
