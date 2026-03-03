import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, User, Building2, Loader2, Camera, Mail, Lock, ShieldCheck } from 'lucide-react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../store/authStore';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api, { API_URL } from '../api/axios';

interface EditProfileModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialData: {
        username: string;
        email: string;
        department_id: number | string;
        profile_image_url?: string;
    };
}

const editProfileSchema = z.object({
    username: z.string().min(3, 'Username must be at least 3 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().optional().or(z.literal('')),
    department_id: z.string().min(1, 'Please select a department'),
});

type EditProfileForm = z.infer<typeof editProfileSchema>;

const EditProfileModal: React.FC<EditProfileModalProps> = ({ isOpen, onClose, initialData }) => {
    const queryClient = useQueryClient();
    const { user, token, setAuth } = useAuthStore();
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const { register, handleSubmit, formState: { errors }, reset } = useForm<EditProfileForm>({
        resolver: zodResolver(editProfileSchema),
        defaultValues: {
            username: initialData.username,
            email: initialData.email,
            department_id: initialData.department_id?.toString() || "",
        }
    });

    useEffect(() => {
        if (isOpen) {
            setPreviewUrl(null);
            setSelectedFile(null);
            reset({
                username: initialData.username,
                email: initialData.email,
                password: '',
                department_id: initialData.department_id?.toString() || ""
            });
        }
    }, [initialData, reset, isOpen]);

    const { data: departments } = useQuery<any[]>({
        queryKey: ['departments'],
        queryFn: async () => {
            const response = await api.get('/departments');
            return response.data;
        }
    });

    const updateProfileMutation = useMutation({
        mutationFn: async (formData: FormData) => {
            return await api.put('/user/profile', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
        },
        onSuccess: (response) => {
            if (response.data.user && token) {
                setAuth({
                    ...user!,
                    username: response.data.user.username,
                    email: response.data.user.email,
                    profile_image_url: response.data.user.profile_image_url
                }, token);
            }
            queryClient.invalidateQueries({ queryKey: ['profile'] });
            onClose();
        },
    });

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewUrl(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const onSubmit = (data: EditProfileForm) => {
        const formData = new FormData();
        formData.append('username', data.username);
        formData.append('email', data.email);
        if (data.password) formData.append('password', data.password);
        formData.append('department_id', data.department_id);

        if (selectedFile) {
            formData.append('avatar', selectedFile);
        }

        updateProfileMutation.mutate(formData);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-background/80 backdrop-blur-md z-50 flex items-center justify-center p-6"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 30 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 30 }}
                        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-xl bg-surface rounded-[3.5rem] shadow-premium z-60 overflow-hidden border border-border"
                    >
                        {/* Header */}
                        <div className="px-12 py-10 border-b border-border flex items-center justify-between bg-accent/20">
                            <div className="flex items-center space-x-5">
                                <div className="p-3 bg-primary/20 text-primary rounded-3xl border border-primary/20 shadow-glow">
                                    <ShieldCheck size={28} />
                                </div>
                                <div>
                                    <h2 className="text-3xl font-black text-foreground tracking-tighter uppercase">Node Config</h2>
                                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] mt-1">Identity Management Protocol</p>
                                </div>
                            </div>
                            <button onClick={onClose} className="p-4 hover:bg-accent text-muted-foreground hover:text-foreground rounded-2xl transition-all">
                                <X size={24} />
                            </button>
                        </div>

                        {/* Form Content */}
                        <div className="p-12 space-y-10">
                            {/* Avatar Section */}
                            <div className="flex flex-col items-center">
                                <div className="relative group">
                                    <div className="w-32 h-32 rounded-[2.5rem] bg-accent border-[6px] border-surface shadow-premium overflow-hidden flex items-center justify-center relative">
                                        {previewUrl ? (
                                            <img
                                                src={previewUrl}
                                                alt="Preview"
                                                className="w-full h-full object-cover animate-fade-in"
                                            />
                                        ) : initialData.profile_image_url ? (
                                            <img
                                                src={`${API_URL}${initialData.profile_image_url}`}
                                                alt="Avatar"
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <span className="text-4xl font-black text-primary/30 uppercase">
                                                {initialData.username[0]}
                                            </span>
                                        )}
                                        {updateProfileMutation.isPending && (
                                            <div className="absolute inset-0 bg-background/60 backdrop-blur-sm flex items-center justify-center">
                                                <Loader2 size={32} className="text-primary animate-spin" />
                                            </div>
                                        )}
                                    </div>
                                    <button
                                        onClick={() => fileInputRef.current?.click()}
                                        className="absolute -bottom-2 -right-2 p-4 bg-primary text-primary-foreground rounded-2xl shadow-xl border-4 border-surface hover:scale-105 transition-transform group/cam"
                                    >
                                        <Camera size={20} className="group-hover/cam:rotate-12 transition-transform" />
                                    </button>
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        hidden
                                        accept="image/*"
                                        onChange={handleFileChange}
                                    />
                                </div>
                                <p className="text-[10px] font-black text-muted-foreground mt-5 uppercase tracking-[0.4em] opacity-60">BIOMETRIC SYMBOL</p>
                            </div>

                            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1 opacity-60">Nexus Alias</label>
                                        <div className="relative group">
                                            <User className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                            <input
                                                {...register('username')}
                                                className="w-full bg-accent/30 border border-border/50 focus:border-primary/50 focus:ring-4 focus:ring-primary/5 rounded-3xl py-5 pl-16 pr-6 text-foreground outline-none transition-all font-black text-xs uppercase tracking-widest placeholder:text-muted-foreground/20"
                                            />
                                        </div>
                                        {errors.username && <p className="text-red-500 text-[10px] font-black uppercase tracking-widest ml-1">{errors.username.message}</p>}
                                    </div>

                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1 opacity-60">Neural Address</label>
                                        <div className="relative group">
                                            <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                            <input
                                                {...register('email')}
                                                type="email"
                                                className="w-full bg-accent/30 border border-border/50 focus:border-primary/50 focus:ring-4 focus:ring-primary/5 rounded-3xl py-5 pl-16 pr-6 text-foreground outline-none transition-all font-black text-xs lowercase tracking-normal"
                                            />
                                        </div>
                                        {errors.email && <p className="text-red-500 text-[10px] font-black uppercase tracking-widest ml-1">{errors.email.message}</p>}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1 opacity-60">Protocol Key (Optional)</label>
                                        <div className="relative group">
                                            <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                                            <input
                                                {...register('password')}
                                                type="password"
                                                placeholder="Abort to maintain key"
                                                className="w-full bg-accent/30 border border-border/50 focus:border-primary/50 focus:ring-4 focus:ring-primary/5 rounded-3xl py-5 pl-16 pr-6 text-foreground outline-none transition-all font-black text-xs tracking-[0.5em] placeholder:tracking-normal placeholder:text-muted-foreground/20"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between ml-1">
                                            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60">Deployment Sector</label>
                                        </div>
                                        <div className="relative group">
                                            <Building2 className={`absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 ${user?.roleId !== 3 ? 'text-muted-foreground/30' : 'text-muted-foreground group-focus-within:text-primary transition-colors'}`} />
                                            <select
                                                {...register('department_id')}
                                                disabled={user?.roleId !== 3}
                                                className={`w-full bg-accent/30 border border-border/50 rounded-3xl py-5 pl-16 pr-6 font-black text-xs uppercase tracking-widest appearance-none outline-none transition-all ${user?.roleId !== 3
                                                    ? 'text-muted-foreground/50 cursor-not-allowed'
                                                    : 'focus:border-primary/50 focus:ring-4 focus:ring-primary/5 text-foreground'
                                                    }`}
                                            >
                                                <option value="">System Core</option>
                                                {departments?.map((dept) => (
                                                    <option key={dept.id} value={dept.id.toString()}>
                                                        {dept.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        {user?.roleId !== 3 && (
                                            <p className="text-[9px] text-primary/50 font-black uppercase tracking-widest ml-1">CONTACT ADMIN TO REASSIGN SECTOR</p>
                                        )}
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={updateProfileMutation.isPending}
                                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-6 rounded-4xl font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-primary/20 hover:shadow-primary/40 active:scale-95 transition-all mt-6 flex items-center justify-center gap-4"
                                >
                                    {updateProfileMutation.isPending ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
                                    <span>Sync Identity Node</span>
                                </button>
                            </form>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default EditProfileModal;
