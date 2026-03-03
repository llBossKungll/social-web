import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Users, ArrowRight, Landmark, GraduationCap, Globe } from 'lucide-react';
import api from '../../api/axios';
import { Link } from 'react-router-dom';

interface Department {
    id: number;
    name: string;
    student_count?: number;
}

const DepartmentsPage: React.FC = () => {
    const { data: departments, isLoading } = useQuery<Department[]>({
        queryKey: ['departments'],
        queryFn: async () => {
            const response = await api.get('/departments');
            return response.data;
        }
    });

    return (
        <div className="max-w-7xl mx-auto space-y-16 animate-fade-in pb-32">
            {/* Header Section */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
                <div className="space-y-4">
                    <h1 className="text-6xl font-black tracking-tighter text-foreground leading-[0.9]">คณะและ<br />ภาควิชา</h1>
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground opacity-60">รายการแผนกและสาขาวิชาทั้งหมด</p>
                </div>

                <div className="bg-surface p-8 rounded-[2.5rem] border border-border shadow-premium flex flex-col items-center justify-center min-w-[240px] relative overflow-hidden group">
                    <div className="absolute inset-0 bg-primary/5 scale-x-0 group-hover:scale-x-100 transition-transform duration-700 origin-left"></div>
                    <div className="relative z-10 flex flex-col items-center">
                        <span className="text-4xl font-black text-primary mb-1 tracking-tighter">{departments?.length || 0}</span>
                        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em]">จำนวนแผนก</span>
                    </div>
                </div>
            </div>

            {isLoading ? (
                <div className="h-96 flex flex-col items-center justify-center space-y-8 animate-fade-in">
                    <div className="w-20 h-20 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    <p className="font-black text-muted-foreground uppercase tracking-[0.5em] text-[10px]">กำลังโหลดข้อมูล...</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10">
                    {departments?.map((dept) => (
                        <div key={dept.id} className="bg-surface p-12 rounded-[3.5rem] border border-border shadow-premium-hover hover:-translate-y-2 transition-all group relative overflow-hidden">
                            {/* Decorative Background Icon */}
                            <div className="absolute -right-10 -bottom-10 opacity-[0.03] group-hover:opacity-[0.08] group-hover:scale-125 transition-all duration-700">
                                <Landmark size={240} />
                            </div>

                            <div className="relative z-10 space-y-10">
                                <div className="flex items-center justify-between">
                                    <div className="p-5 bg-accent/50 text-primary rounded-4xl shadow-inner group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-500">
                                        <GraduationCap size={32} />
                                    </div>
                                    <div className="flex items-center space-x-2 text-[9px] font-black text-muted-foreground uppercase tracking-widest opacity-40">
                                        <div className="w-2 h-2 bg-emerald-500 rounded-full shadow-glow"></div>
                                        <span>แผนกที่ใช้งาน</span>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <h3 className="text-3xl font-black text-foreground uppercase tracking-tighter group-hover:text-primary transition-colors duration-300 leading-tight">
                                        {dept.name}
                                    </h3>
                                    <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.4em] opacity-60">สาขาวิชา</p>
                                </div>

                                <div className="pt-10 border-t border-border/50 flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center text-primary/40 group-hover:text-primary transition-colors">
                                            <Users size={18} />
                                        </div>
                                        <div className="space-y-0.5">
                                            <p className="text-[10px] font-black text-foreground uppercase tracking-wider">สมาชิก</p>
                                            <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest opacity-50">ทะเบียนแผนก</p>
                                        </div>
                                    </div>

                                    <Link
                                        to={`/search?type=users&q=${encodeURIComponent(dept.name)}`}
                                        className="w-12 h-12 bg-accent hover:bg-primary text-muted-foreground hover:text-primary-foreground rounded-2xl flex items-center justify-center transition-all shadow-sm"
                                    >
                                        <ArrowRight size={24} />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {!isLoading && departments?.length === 0 && (
                <div className="text-center py-40 bg-accent/10 rounded-[4rem] border-2 border-dashed border-border flex flex-col items-center justify-center space-y-8 animate-fade-in">
                    <div className="w-24 h-24 bg-surface rounded-4xl flex items-center justify-center text-muted-foreground shadow-premium opacity-40">
                        <Globe size={48} />
                    </div>
                    <div className="space-y-2">
                        <p className="text-foreground font-black uppercase tracking-[0.3em] text-sm">ไม่มีข้อมูล</p>
                        <p className="text-muted-foreground font-medium text-xs opacity-60 italic">ยังไม่มีแผนกในระบบ</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DepartmentsPage;
