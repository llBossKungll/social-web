import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Globe, Lock, FileText, Loader2 } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';

interface PostModalProps {
    isOpen: boolean;
    onClose: () => void;
}

import { useAuthStore } from '../store/authStore';

const PostModal: React.FC<PostModalProps> = ({ isOpen, onClose }) => {
    const { user } = useAuthStore();
    const isAcademicRole = user?.roleId === 2 || user?.roleId === 3;

    const [content, setContent] = React.useState('');
    const [title, setTitle] = React.useState('');
    const [postType, setPostType] = React.useState('Public');
    const queryClient = useQueryClient();

    const createPostMutation = useMutation({
        mutationFn: async (newPost: { content: string; title: string; post_type: string }) => {
            return await api.post('/posts', newPost);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['posts'] });
            setContent('');
            setTitle('');
            onClose();
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!content.trim() || !title.trim()) return;
        createPostMutation.mutate({ content, title, post_type: postType });
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl bg-white rounded-[2.5rem] shadow-2xl z-50 overflow-hidden border border-slate-200"
                    >
                        {/* Header */}
                        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <div className="flex items-center space-x-3">
                                <div className={`p-2.5 rounded-xl shadow-lg ${isAcademicRole ? 'bg-indigo-500 shadow-indigo-500/20' : 'bg-emerald-500 shadow-emerald-500/20'}`}>
                                    <FileText className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-black text-slate-800 tracking-tight">
                                        {isAcademicRole ? 'Publish Academic Work' : 'Share an Update'}
                                    </h2>
                                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">
                                        {isAcademicRole ? 'Research & Contribution' : 'General Community'}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400 hover:text-slate-600"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="p-8 space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700 ml-1">
                                    {isAcademicRole ? 'Research/Update Title' : 'What is on your mind?'}
                                </label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder={isAcademicRole ? "e.g. Analysis of Quantum Computing Trends 2026" : "Short title for your update"}
                                    className="w-full bg-slate-50 border-2 border-transparent focus:border-emerald-500/20 focus:bg-white rounded-2xl py-4 px-6 text-slate-800 placeholder:text-slate-400 outline-none transition-all font-medium h-15"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700 ml-1">Content Details</label>
                                <textarea
                                    value={content}
                                    onChange={(e) => setContent(e.target.value)}
                                    placeholder="Describe your research, findings, or academic updates here..."
                                    className="w-full bg-slate-50 border-2 border-transparent focus:border-emerald-500/20 focus:bg-white rounded-2xl py-4 px-6 text-slate-800 placeholder:text-slate-400 outline-none transition-all font-medium min-h-[180px] resize-none"
                                />
                            </div>

                            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
                                <div className="flex bg-slate-100 p-1.5 rounded-2xl w-full sm:w-auto">
                                    <button
                                        type="button"
                                        onClick={() => setPostType('Public')}
                                        className={`flex-1 sm:flex-none flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${postType === 'Public' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                    >
                                        <Globe className="w-4 h-4" />
                                        <span>Public</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setPostType('Private')}
                                        className={`flex-1 sm:flex-none flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${postType === 'Private' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                    >
                                        <Lock className="w-4 h-4" />
                                        <span>Private</span>
                                    </button>
                                </div>

                                <button
                                    type="submit"
                                    disabled={createPostMutation.isPending || !content.trim() || !title.trim()}
                                    className={`w-full sm:w-auto px-10 py-4 rounded-2xl font-black flex items-center justify-center space-x-3 shadow-xl active:scale-95 transition-all disabled:opacity-50 text-white ${isAcademicRole ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/20' : 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/20'}`}
                                >
                                    {createPostMutation.isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : <Send className="w-5 h-5" />}
                                    <span>{isAcademicRole ? 'Publish Work' : 'Share Update'}</span>
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default PostModal;
