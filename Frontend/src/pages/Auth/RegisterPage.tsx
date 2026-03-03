import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, Mail, Lock, Loader2, User, Building2, CheckCircle2, Orbit, Shield, Zap } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import api from '../../api/axios';

interface Department {
    id: number;
    name: string;
}

const registerSchema = z.object({
    username: z.string().min(3, 'ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร'),
    email: z.string().email('อีเมลไม่ถูกต้อง'),
    password: z.string().min(6, 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'),
    confirmPassword: z.string(),
    department_id: z.string().min(1, 'กรุณาเลือกแผนก'),
}).refine((data) => data.password === data.confirmPassword, {
    message: "รหัสผ่านไม่ตรงกัน",
    path: ["confirmPassword"],
});

type RegisterForm = z.infer<typeof registerSchema>;

const RegisterPage: React.FC = () => {
    const navigate = useNavigate();
    const [error, setError] = useState<string | null>(null);
    const [isSuccess, setIsSuccess] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const { data: departments, isLoading: isLoadingDepts } = useQuery<Department[]>({
        queryKey: ['departments'],
        queryFn: async () => {
            const response = await api.get('/departments');
            return response.data;
        }
    });

    const { register, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            department_id: ""
        }
    });

    const onSubmit = async (data: RegisterForm) => {
        setIsLoading(true);
        setError(null);
        try {
            await api.post('/auth/register', {
                username: data.username,
                email: data.email,
                password: data.password,
                department_id: parseInt(data.department_id),
                role_id: 1 // Default to Student
            });
            setIsSuccess(true);
            setTimeout(() => {
                navigate('/login');
            }, 2500);
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) {
                setError(err.response?.data?.message || 'การสมัครล้มเหลว กรุณาลองใหม่');
            } else {
                setError('เกิดข้อผิดพลาดที่ไม่คาดคิด');
            }
        } finally {
            setIsLoading(false);
        }
    };

    if (isSuccess) {
        return (
            <div className="min-h-screen bg-foreground flex items-center justify-center p-8 selection:bg-primary selection:text-primary-foreground">
                <div className="max-w-2xl w-full text-center space-y-12 animate-in zoom-in duration-700">
                    <div className="relative inline-block">
                        <div className="absolute -inset-10 bg-primary/30 rounded-full blur-3xl animate-pulse"></div>
                        <div className="relative w-32 h-32 bg-primary rounded-4xl shadow-3xl shadow-primary/50 flex items-center justify-center rotate-12">
                            <CheckCircle2 className="w-16 h-16 text-primary-foreground -rotate-12" />
                        </div>
                    </div>
                    <div className="space-y-4">
                        <h2 className="text-6xl font-black text-white uppercase tracking-tighter">สมัครสำเร็จ</h2>
                        <p className="text-white/40 text-xl font-black uppercase tracking-[0.3em]">บัญชีของคุณถูกสร้างเรียบร้อยแล้ว</p>
                    </div>
                    <div className="pt-8 flex flex-col items-center space-y-4">
                        <Loader2 className="w-10 h-10 text-primary animate-spin" />
                        <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.5em]">กำลังเข้าสู่ระบบ...</span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background flex flex-col lg:flex-row overflow-hidden font-sans selection:bg-primary selection:text-primary-foreground">
            {/* Left Side: Elite Visual Identity */}
            <div className="hidden lg:flex lg:w-2/5 bg-foreground items-center justify-center relative overflow-hidden">
                {/* Geometric Grid Overlay */}
                <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>

                <div className="relative z-10 text-center p-16 max-w-xl space-y-12 animate-fade-in">
                    <div className="relative group inline-block">
                        <div className="absolute -inset-6 bg-primary/20 rounded-4xl blur-xl group-hover:bg-primary/40 transition-all duration-700"></div>
                        <div className="relative w-24 h-24 bg-primary rounded-4xl flex items-center justify-center shadow-3xl shadow-primary/30 -rotate-12 group-hover:rotate-0 transition-transform duration-700">
                            <UserPlus className="w-12 h-12 text-primary-foreground rotate-12 group-hover:rotate-0 transition-transform duration-700" />
                        </div>
                    </div>

                    <div className="space-y-6">
                        <h2 className="text-6xl font-black text-white tracking-tighter leading-none uppercase">
                            เข้าร่วม<br /><span className="text-primary">SSP Community</span>
                        </h2>
                        <p className="text-lg text-white/40 font-medium leading-relaxed italic border-l-4 border-primary pl-8 text-left">
                            สมัครสมาชิกเพื่อเริ่มต้นใช้งานระบบชุมชนของวิทยาลัยเทคนิคสมุทรปราการ พูดคุย แชร์ข้อมูล และเชื่อมต่อกับเพื่อนๆ
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-8 pt-10">
                        <div className="p-8 bg-white/5 backdrop-blur-xl rounded-4xl border border-white/10 text-left space-y-4 group/card hover:bg-white/10 transition-all">
                            <div className="w-12 h-12 bg-primary/20 rounded-2xl flex items-center justify-center group-hover/card:scale-110 transition-transform">
                                <Building2 className="w-6 h-6 text-primary" />
                            </div>
                            <div>
                                <h4 className="text-white font-black uppercase text-xs tracking-widest">หลายแผนก</h4>
                                <p className="text-[10px] text-white/40 uppercase tracking-widest">ครอบคลุมทุกสาขา</p>
                            </div>
                        </div>
                        <div className="p-8 bg-white/5 backdrop-blur-xl rounded-4xl border border-white/10 text-left space-y-4 group/card hover:bg-white/10 transition-all">
                            <div className="w-12 h-12 bg-indigo-500/20 rounded-2xl flex items-center justify-center group-hover/card:scale-110 transition-transform">
                                <Shield className="w-6 h-6 text-indigo-400" />
                            </div>
                            <div>
                                <h4 className="text-white font-black uppercase text-xs tracking-widest">ปลอดภัย</h4>
                                <p className="text-[10px] text-white/40 uppercase tracking-widest">เข้ารหัสข้อมูล</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="absolute bottom-12 left-12 flex items-center space-x-3 opacity-30">
                    <Orbit className="text-white w-5 h-5 animate-spin-slow" />
                    <span className="text-[10px] font-black text-white uppercase tracking-[0.5em]">SSP Community // Online</span>
                </div>
            </div>

            {/* Right Side: Registration Terminal */}
            <div className="flex-1 flex items-center justify-center p-8 md:p-12 lg:p-20 bg-surface relative overflow-y-auto custom-scrollbar">
                <div className="max-w-2xl w-full space-y-12 animate-in slide-in-from-top-12 duration-1000 py-12">
                    <div className="text-center lg:text-left space-y-4">
                        <div className="lg:hidden inline-flex items-center justify-center w-20 h-20 bg-primary rounded-4xl rotate-12 shadow-xl shadow-primary/20 mb-6">
                            <UserPlus className="w-10 h-10 text-primary-foreground -rotate-12" />
                        </div>
                        <h1 className="text-6xl font-black text-foreground tracking-tighter uppercase leading-none">สร้างบัญชี</h1>
                        <p className="text-muted-foreground font-medium text-lg max-w-md">ลงทะเบียนเพื่อเข้าใช้งาน SSP Community และเริ่มต้นการพูดคุยกับชุมชน</p>
                    </div>

                    <div className="bg-accent/10 p-10 md:p-14 rounded-[4rem] shadow-premium border border-border backdrop-blur-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32 blur-[80px] group-hover:bg-primary/10 transition-colors"></div>

                        {error && (
                            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-500 p-6 rounded-3xl text-[10px] font-black uppercase tracking-widest mb-10 text-center animate-in shake duration-500">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8 relative z-10">
                            {/* Username */}
                            <div className="space-y-3">
                                <label className="block text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-3">ชื่อผู้ใช้</label>
                                <div className="relative group/input">
                                    <User className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within/input:text-primary transition-colors" />
                                    <input
                                        {...register('username')}
                                        type="text"
                                        placeholder="ชื่อผู้ใช้"
                                        className="w-full bg-surface/50 border border-border/60 rounded-3xl py-5 pl-16 pr-8 text-foreground font-black placeholder:text-muted-foreground/20 focus:ring-4 focus:ring-primary/5 focus:border-primary/40 outline-none transition-all duration-300 shadow-inner tracking-tight"
                                    />
                                </div>
                                {errors.username && <p className="text-rose-500 text-[10px] font-black uppercase tracking-widest mt-2 ml-3">{errors.username.message}</p>}
                            </div>

                            {/* Email */}
                            <div className="space-y-3">
                                <label className="block text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-3">อีเมล</label>
                                <div className="relative group/input">
                                    <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within/input:text-primary transition-colors" />
                                    <input
                                        {...register('email')}
                                        type="email"
                                        placeholder="example@ssp.ac.th"
                                        className="w-full bg-surface/50 border border-border/60 rounded-3xl py-5 pl-16 pr-8 text-foreground font-black placeholder:text-muted-foreground/20 focus:ring-4 focus:ring-primary/5 focus:border-primary/40 outline-none transition-all duration-300 shadow-inner tracking-tight"
                                    />
                                </div>
                                {errors.email && <p className="text-rose-500 text-[10px] font-black uppercase tracking-widest mt-2 ml-3">{errors.email.message}</p>}
                            </div>

                            {/* Department */}
                            <div className="space-y-3 md:col-span-2">
                                <label className="block text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-3">แผนก/สาขา</label>
                                <div className="relative group/input">
                                    <Building2 className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within/input:text-primary transition-colors pointer-events-none" />
                                    <select
                                        {...register('department_id')}
                                        disabled={isLoadingDepts}
                                        className="w-full bg-surface/50 border border-border/60 rounded-3xl py-5 pl-16 pr-12 text-foreground font-black appearance-none focus:ring-4 focus:ring-primary/5 focus:border-primary/40 outline-none transition-all duration-300 shadow-inner tracking-tight disabled:opacity-30"
                                    >
                                        <option value="" className="bg-surface">เลือกแผนก</option>
                                        {departments?.map((dept) => (
                                            <option key={dept.id} value={dept.id.toString()} className="bg-surface">
                                                {dept.name.toUpperCase()}
                                            </option>
                                        ))}
                                    </select>
                                    <div className="absolute right-8 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground opacity-30">
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7"></path></svg>
                                    </div>
                                </div>
                                {errors.department_id && <p className="text-rose-500 text-[10px] font-black uppercase tracking-widest mt-2 ml-3">{errors.department_id.message}</p>}
                            </div>

                            {/* Password */}
                            <div className="space-y-3">
                                <label className="block text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-3">รหัสผ่าน</label>
                                <div className="relative group/input">
                                    <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within/input:text-primary transition-colors" />
                                    <input
                                        {...register('password')}
                                        type="password"
                                        placeholder="••••••••"
                                        className="w-full bg-surface/50 border border-border/60 rounded-3xl py-5 pl-16 pr-8 text-foreground font-black placeholder:text-muted-foreground/20 focus:ring-4 focus:ring-primary/5 focus:border-primary/40 outline-none transition-all duration-300 shadow-inner tracking-tight"
                                    />
                                </div>
                                {errors.password && <p className="text-rose-500 text-[10px] font-black uppercase tracking-widest mt-2 ml-3">{errors.password.message}</p>}
                            </div>

                            {/* Confirm Password */}
                            <div className="space-y-3">
                                <label className="block text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-3">ยืนยันรหัสผ่าน</label>
                                <div className="relative group/input">
                                    <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within/input:text-primary transition-colors" />
                                    <input
                                        {...register('confirmPassword')}
                                        type="password"
                                        placeholder="••••••••"
                                        className="w-full bg-surface/50 border border-border/60 rounded-3xl py-5 pl-16 pr-8 text-foreground font-black placeholder:text-muted-foreground/20 focus:ring-4 focus:ring-primary/5 focus:border-primary/40 outline-none transition-all duration-300 shadow-inner tracking-tight"
                                    />
                                </div>
                                {errors.confirmPassword && <p className="text-rose-500 text-[10px] font-black uppercase tracking-widest mt-2 ml-3">{errors.confirmPassword.message}</p>}
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full md:col-span-2 bg-foreground hover:bg-primary text-background hover:text-primary-foreground font-black py-6 rounded-[1.75rem] shadow-2xl shadow-black/10 active:scale-[0.98] transition-all transform flex items-center justify-center disabled:opacity-10 text-[10px] uppercase tracking-[0.4em] group mt-6 relative overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                {isLoading ? (
                                    <Loader2 className="w-7 h-7 animate-spin" />
                                ) : (
                                    <span className="flex items-center relative z-10">
                                        สมัครสมาชิก
                                        <Zap className="ml-4 w-4 h-4 group-hover:scale-125 transition-transform text-primary group-hover:text-primary-foreground" />
                                    </span>
                                )}
                            </button>
                        </form>

                        <div className="mt-14 pt-10 border-t border-border/50 text-center">
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                                มีบัญชีอยู่แล้ว?{' '}
                                <Link to="/login" className="text-primary hover:opacity-70 underline transition-all ml-3 underline-offset-4">
                                    เข้าสู่ระบบ
                                </Link>
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-col items-center space-y-6 pt-10 px-10">
                        <div className="w-full h-px bg-border/40"></div>
                        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.6em] opacity-30 text-center leading-loose">
                            SSP COMMUNITY // ระบบสมาชิกชุมชนวิทยาลัยเทคนิคสมุทรปราการ
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;
