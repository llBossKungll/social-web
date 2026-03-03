import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart3, TrendingUp, Users, GraduationCap, Target, Zap, Activity } from 'lucide-react';
import api from '../../api/axios';

interface DeptStat {
    department: string;
    student_count: string;
    average_gpa: string;
}

const StatsPage: React.FC = () => {
    const { data: stats, isLoading } = useQuery<DeptStat[]>({
        queryKey: ['academic-stats'],
        queryFn: async () => {
            const response = await api.get('/academic/stats');
            return response.data;
        },
    });

    const calculateOverallGPA = (data: DeptStat[] | undefined) => {
        if (!data || data.length === 0) return '0.00';
        const sum = data.reduce((acc, curr) => acc + parseFloat(curr.average_gpa || '0'), 0);
        return (sum / data.length).toFixed(2);
    };

    const totalStudents = stats?.reduce((acc, curr) => acc + parseInt(curr.student_count), 0) || 0;

    return (
        <div className="max-w-7xl mx-auto space-y-16 animate-fade-in pb-32">
            {/* Header Section */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
                <div className="space-y-4">
                    <h1 className="text-6xl font-black tracking-tighter text-foreground leading-[0.9]">สถิติ<br />วิชาการ</h1>
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground opacity-60">ข้อมูลสถิติและประสิทธิภาพของแผนก</p>
                </div>

                <div className="flex items-center space-x-4 bg-surface p-2 rounded-4xl border border-border shadow-premium">
                    <div className="px-8 py-4 bg-primary rounded-3xl text-primary-foreground shadow-xl shadow-primary/20">
                        <p className="text-[8px] font-black uppercase tracking-widest opacity-70 mb-1 text-center">สถานะระบบ</p>
                        <div className="flex items-center space-x-2">
                            <Activity size={14} className="animate-pulse" />
                            <span className="text-xs font-black uppercase tracking-tighter">ออนไลน์</span>
                        </div>
                    </div>
                    <div className="px-8 py-4">
                        <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground opacity-60 mb-1 text-center">เวอร์ชัน</p>
                        <span className="text-xs font-black text-foreground uppercase tracking-tighter">v1.0.0</span>
                    </div>
                </div>
            </div>

            {/* High-Level Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                <div className="bg-surface p-10 rounded-[3rem] border border-border shadow-premium-hover relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:scale-125 transition-transform duration-700 text-primary">
                        <Users size={120} />
                    </div>
                    <div className="relative z-10 space-y-6">
                        <div className="w-14 h-14 bg-indigo-500/10 text-indigo-500 rounded-2xl flex items-center justify-center shadow-inner">
                            <Users size={28} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] mb-2 opacity-60">จำนวนนักศึกษา</p>
                            <h3 className="text-5xl font-black text-foreground tracking-tighter">{totalStudents.toLocaleString()}</h3>
                        </div>
                    </div>
                </div>

                <div className="bg-surface p-10 rounded-[3rem] border border-border shadow-premium-hover relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:scale-125 transition-transform duration-700 text-emerald-500">
                        <GraduationCap size={120} />
                    </div>
                    <div className="relative z-10 space-y-6">
                        <div className="w-14 h-14 bg-emerald-500/10 text-emerald-500 rounded-2xl flex items-center justify-center shadow-inner">
                            <GraduationCap size={28} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] mb-2 opacity-60">เกรดเฉลี่ยรวม</p>
                            <h3 className="text-5xl font-black text-foreground tracking-tighter">{calculateOverallGPA(stats)}</h3>
                        </div>
                    </div>
                </div>

                <div className="bg-surface p-10 rounded-[3rem] border border-border shadow-premium-hover relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:scale-125 transition-transform duration-700 text-amber-500">
                        <Target size={120} />
                    </div>
                    <div className="relative z-10 space-y-6">
                        <div className="w-14 h-14 bg-amber-500/10 text-amber-500 rounded-2xl flex items-center justify-center shadow-inner">
                            <Target size={28} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] mb-2 opacity-60">จำนวนแผนก</p>
                            <h3 className="text-5xl font-black text-foreground tracking-tighter">{stats?.length || 0}</h3>
                        </div>
                    </div>
                </div>
            </div>

            {/* Detailed Analytics Table */}
            <div className="bg-surface rounded-[4rem] border border-border shadow-premium overflow-hidden relative">
                <div className="px-12 py-10 border-b border-border bg-accent/20 flex items-center justify-between">
                    <div className="flex items-center space-x-6">
                        <div className="p-4 bg-primary/10 text-primary rounded-2xl">
                            <BarChart3 size={24} />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-foreground uppercase tracking-tighter leading-none">ประสิทธิภาพแผนก</h3>
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mt-2 opacity-40">ดัชนีประสิทธิภาพรายแผนก</p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-3">
                        <TrendingUp size={20} className="text-primary opacity-40 animate-pulse" />
                    </div>
                </div>

                {isLoading ? (
                    <div className="py-40 flex flex-col items-center justify-center space-y-8 animate-fade-in">
                        <div className="w-20 h-20 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                        <p className="font-black text-muted-foreground uppercase tracking-[0.4em] text-[10px]">กำลังโหลดข้อมูล...</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto custom-scrollbar">
                        <table className="w-full text-left">
                            <thead className="bg-accent/30 border-b border-border">
                                <tr>
                                    <th className="px-12 py-8 text-[10px] font-black text-muted-foreground uppercase tracking-widest border-r border-border/30">แผนก</th>
                                    <th className="px-12 py-8 text-[10px] font-black text-muted-foreground uppercase tracking-widest border-r border-border/30 text-center">จำนวนนักศึกษา</th>
                                    <th className="px-12 py-8 text-[10px] font-black text-muted-foreground uppercase tracking-widest border-r border-border/30 text-center">เกรดเฉลี่ย</th>
                                    <th className="px-12 py-8 text-[10px] font-black text-muted-foreground uppercase tracking-widest">ประสิทธิภาพ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/50">
                                {stats?.map((dept, i) => (
                                    <tr key={i} className="hover:bg-accent/10 transition-colors group">
                                        <td className="px-12 py-10 border-r border-border/30">
                                            <div className="flex items-center space-x-5">
                                                <div className="w-12 h-12 bg-surface border border-border rounded-xl flex items-center justify-center text-primary group-hover:scale-110 transition-transform shadow-sm">
                                                    <Zap size={20} />
                                                </div>
                                                <span className="text-sm font-black text-foreground uppercase tracking-tighter">{dept.department}</span>
                                            </div>
                                        </td>
                                        <td className="px-12 py-10 text-center border-r border-border/30">
                                            <span className="text-xl font-black text-foreground tracking-tighter">{parseInt(dept.student_count).toLocaleString()}</span>
                                            <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest opacity-40 mt-1">คน</p>
                                        </td>
                                        <td className="px-12 py-10 text-center border-r border-border/30">
                                            <div className="inline-flex items-center px-6 py-2 bg-emerald-500/10 text-emerald-600 rounded-full border border-emerald-500/20 shadow-glow-emerald">
                                                <span className="text-lg font-black tracking-tighter">{dept.average_gpa || '0.00'}</span>
                                            </div>
                                        </td>
                                        <td className="px-12 py-10 min-w-[300px]">
                                            <div className="relative pt-1">
                                                <div className="flex mb-3 items-center justify-between">
                                                    <div>
                                                        <span className="text-[10px] font-black inline-block py-1 px-3 uppercase rounded-full bg-primary/10 text-primary tracking-widest">
                                                            {((parseFloat(dept.average_gpa || '0') / 4) * 100).toFixed(1)}% ประสิทธิภาพ
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="overflow-hidden h-2.5 mb-2 text-xs flex rounded-full bg-accent/30 shadow-inner">
                                                    <div
                                                        style={{ width: `${(parseFloat(dept.average_gpa || '0') / 4) * 100}%` }}
                                                        className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-primary transition-all duration-1000 ease-out relative"
                                                    >
                                                        <div className="absolute inset-0 bg-white/20 animate-pulse-slow"></div>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Logic Framework Footer */}
            <div className="flex items-center justify-center pt-10">
                <div className="px-10 py-4 bg-surface border border-border rounded-2xl flex items-center space-x-4 shadow-premium">
                    <div className="w-1.5 h-1.5 bg-primary rounded-full animate-ping"></div>
                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em]">ระบบตรวจสอบข้อมูลสถานะภาพ</span>
                </div>
            </div>
        </div>
    );
};

export default StatsPage;
