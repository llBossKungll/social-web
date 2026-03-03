import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, Mail, Lock, Loader2, Orbit, ShieldCheck, Sparkle } from 'lucide-react';
import axios from 'axios';
import api from '../../api/axios';
import { useAuthStore } from '../../store/authStore';
import { useConfigStore } from '../../store/configStore';
import { translations } from '../../i18n/translations';

const loginSchema = z.object({
    email: z.string().email('อีเมลไม่ถูกต้อง'),
    password: z.string().min(6, 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'),
});

type LoginForm = z.infer<typeof loginSchema>;

const LoginPage: React.FC = () => {
    const navigate = useNavigate();
    const setAuth = useAuthStore((state) => state.setAuth);
    const { language } = useConfigStore();
    const t = translations[language];
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
        resolver: zodResolver(loginSchema),
    });

    const onSubmit = async (data: LoginForm) => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await api.post('/auth/login', data);
            setAuth(response.data.user, response.data.token);
            navigate('/');
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) {
                setError(err.response?.data?.message || 'การยืนยันตัวตนล้มเหลว');
            } else {
                setError('เกิดข้อผิดพลาดที่ไม่คาดคิด');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex flex-col lg:flex-row overflow-hidden font-sans selection:bg-primary selection:text-primary-foreground">
            {/* Left Side: Elite Branding / Visual Core */}
            <div className="hidden lg:flex lg:w-3/5 bg-foreground items-center justify-center relative overflow-hidden">
                {/* Dynamic Neural Field */}
                <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                    <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] bg-primary rounded-full blur-[160px] animate-pulse-slow"></div>
                    <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] bg-indigo-500 rounded-full blur-[160px] animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
                </div>

                <div className="relative z-10 text-center p-20 max-w-3xl space-y-12 animate-fade-in">
                    <div className="relative inline-block group">
                        <div className="absolute -inset-8 bg-primary/20 rounded-[3rem] blur-2xl group-hover:bg-primary/40 transition-all duration-700 scale-90 group-hover:scale-110"></div>
                        <div className="relative w-32 h-32 bg-primary rounded-[2.5rem] flex items-center justify-center shadow-3xl shadow-primary/40 rotate-12 group-hover:rotate-0 transition-all duration-700">
                            <Orbit className="w-16 h-16 text-primary-foreground -rotate-12 group-hover:rotate-0 transition-all duration-700" />
                        </div>
                    </div>

                    <div className="space-y-6">
                        <h1 className="text-8xl font-black text-white tracking-tighter leading-[0.85] uppercase">
                            SSP<br /><span className="text-primary">Community</span>
                        </h1>
                        <p className="text-2xl text-white/40 font-black uppercase tracking-[0.3em] max-w-xl mx-auto border-t border-white/10 pt-8 mt-8">
                            Sarn Sum Phun Community
                        </p>
                    </div>

                    <p className="text-xl text-white/50 font-medium leading-relaxed max-w-lg mx-auto italic">
                        ใช้สำหรับพูดคุยอัพเดตข้อมูลในวิทยาลัยเทคนิคสมุทรปราการ
                    </p>

                    <div className="flex items-center justify-center space-x-12 pt-12">
                        <div className="flex flex-col items-center space-y-2 opacity-50">
                            <ShieldCheck className="text-primary w-6 h-6" />
                            <span className="text-[10px] font-black text-white uppercase tracking-widest">Secure Chat</span>
                        </div>
                        <div className="w-px h-12 bg-white/10"></div>
                        <div className="flex flex-col items-center space-y-2 opacity-50">
                            <Sparkle className="text-primary w-6 h-6" />
                            <span className="text-[10px] font-black text-white uppercase tracking-widest">SSP Verified</span>
                        </div>
                    </div>
                </div>

                {/* Decorative Elements */}
                <div className="absolute bottom-0 left-0 w-full p-12 flex justify-between items-end opacity-20">
                    <div className="text-[10px] font-black text-white uppercase tracking-[0.5em]">SSP // COMMUNITY</div>
                    <div className="text-[10px] font-black text-white uppercase tracking-[0.5em]">SYSTEM.STABLE</div>
                </div>
            </div>

            {/* Right Side: Authentication Terminal */}
            <div className="flex-1 flex items-center justify-center p-8 md:p-16 lg:p-24 bg-surface relative">
                <div className="max-w-md w-full space-y-12 animate-in slide-in-from-bottom-10 duration-1000">
                    {/* Compact Mobile Header */}
                    <div className="lg:hidden text-center space-y-6 mb-12">
                        <div className="inline-flex items-center justify-center w-20 h-20 bg-primary rounded-3xl shadow-xl shadow-primary/20 rotate-12">
                            <Orbit className="w-10 h-10 text-primary-foreground -rotate-12" />
                        </div>
                        <h1 className="text-5xl font-black text-foreground tracking-tighter uppercase leading-none">SSP Community</h1>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-4xl font-black text-foreground tracking-tighter uppercase">{t.auth.login_title}</h2>
                        <p className="text-muted-foreground font-medium text-lg leading-snug">{t.auth.login_subtitle}</p>
                    </div>

                    {/* Authenticator Form */}
                    <div className="bg-accent/10 p-10 md:p-12 rounded-[3.5rem] shadow-premium border border-border backdrop-blur-3xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-primary/10 transition-colors"></div>

                        {error && (
                            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-500 p-6 rounded-2xl text-xs font-black uppercase tracking-widest mb-10 animate-in shake duration-500 text-center">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 relative z-10">
                            <div className="space-y-3">
                                <label htmlFor="email" className="block text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-3 cursor-pointer">{t.auth.email_label}</label>
                                <div className="relative group/input">
                                    <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within/input:text-primary transition-colors pointer-events-none" />
                                    <input
                                        {...register('email')}
                                        id="email"
                                        type="email"
                                        placeholder={t.auth.email_placeholder}
                                        className="w-full bg-surface/50 border border-border/60 rounded-3xl py-5 pl-16 pr-8 text-foreground font-black placeholder:text-muted-foreground/20 focus:ring-4 focus:ring-primary/5 focus:border-primary/40 outline-none transition-all duration-300 shadow-inner tracking-tight text-sm focus:bg-surface"
                                    />
                                </div>
                                {errors.email && <p className="text-rose-500 text-[10px] font-black uppercase tracking-widest mt-2 ml-3">{errors.email.message}</p>}
                            </div>

                            <div className="space-y-3">
                                <div className="flex justify-between items-center px-3">
                                    <label htmlFor="password" className="text-[10px] font-black text-muted-foreground uppercase tracking-widest cursor-pointer">{t.auth.password_label}</label>
                                    <a href="#" className="text-[10px] text-primary font-black uppercase tracking-widest hover:opacity-70 transition-opacity underline-offset-4 underline">ลืมรหัสผ่าน</a>
                                </div>
                                <div className="relative group/input">
                                    <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within/input:text-primary transition-colors pointer-events-none" />
                                    <input
                                        {...register('password')}
                                        id="password"
                                        type="password"
                                        placeholder={t.auth.password_placeholder}
                                        className="w-full bg-surface/50 border border-border/60 rounded-3xl py-5 pl-16 pr-8 text-foreground font-black placeholder:text-muted-foreground/20 focus:ring-4 focus:ring-primary/5 focus:border-primary/40 outline-none transition-all duration-300 shadow-inner tracking-tight text-sm focus:bg-surface"
                                    />
                                </div>
                                {errors.password && <p className="text-rose-500 text-[10px] font-black uppercase tracking-widest mt-2 ml-3">{errors.password.message}</p>}
                            </div>

                            <button
                                disabled={isLoading}
                                className="w-full bg-foreground hover:bg-primary text-background hover:text-primary-foreground font-black py-6 rounded-3xl shadow-2xl shadow-black/10 active:scale-[0.98] transition-all transform flex items-center justify-center disabled:opacity-20 text-[10px] uppercase tracking-[0.3em] group mt-4 overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                {isLoading ? (
                                    <Loader2 className="w-6 h-6 animate-spin" />
                                ) : (
                                    <span className="flex items-center relative z-10">
                                        {t.auth.login_button}
                                        <LogIn className="ml-4 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                    </span>
                                )}
                            </button>
                        </form>

                        <div className="mt-12 pt-10 border-t border-border/50 text-center">
                            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                                {t.auth.register_prompt}{' '}
                                <Link to="/register" className="text-primary hover:opacity-70 underline transition-all ml-2 underline-offset-4">
                                    {t.auth.register_link}
                                </Link>
                            </p>
                        </div>
                    </div>

                    <div className="text-center space-y-6">
                        <div className="flex items-center justify-center space-x-2">
                            {[1, 2, 3].map(i => <div key={i} className="w-1 h-1 bg-muted-foreground/20 rounded-full"></div>)}
                        </div>
                        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.5em] opacity-40">
                            &copy; 2026 SSP COMMUNITY // บันทึกข้อมูลทั้งหมด
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
