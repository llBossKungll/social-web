import React, { useState, useEffect, useRef } from 'react';
import { createAuthenticatedSocket } from '../../api/socket';
import { useAuthStore } from '../../store/authStore';
import { useConfigStore } from '../../store/configStore';
import { translations } from '../../i18n/translations';
import { useFormattedDate } from '../../utils/dateUtils';
import axios from 'axios';
import { Send, Paperclip, X, Image as ImageIcon, File as FileIcon, Loader2, ShieldAlert, Cpu, CornerDownRight, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Socket } from 'socket.io-client';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

interface Message {
    id: number;
    room_id: number;
    content: string;
    sender_id: number;
    username: string;
    profile_image_url?: string;
    created_at: string;
    media_url?: string;
    media_type?: string;
}

const ChatWindow: React.FC<{ room: any; onNewMessage?: () => void }> = ({ room, onNewMessage }) => {
    const { token, user } = useAuthStore();
    const { language } = useConfigStore();
    const { formatDate } = useFormattedDate();
    const t = translations[language];
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [isSocketConnected, setIsSocketConnected] = useState(false);
    const socketRef = useRef<Socket | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        // Create authenticated socket
        if (!socketRef.current && token) {
            socketRef.current = createAuthenticatedSocket(token);
        }
        
        const socket = socketRef.current;
        if (!socket) return;

        fetchMessages();

        const onConnect = () => {
            setIsSocketConnected(true);
            socket.emit('join_room', room.id.toString());
            socket.emit('join_notifications', user?.id);
        };

        const onDisconnect = () => {
            setIsSocketConnected(false);
        };

        const onMessage = (message: Message) => {
            if (message.room_id === room.id) {
                setMessages(prev => {
                    // Prevent duplicates if by chance DB return and socket emit overlap
                    if (prev.find(m => m.id === message.id)) return prev;
                    return [...prev, message];
                });
                // Notify parent to refresh room list for real-time update
                onNewMessage?.();
            }
        };

        const onError = (error: any) => {
            console.error('Socket error:', error);
        };

        if (socket.connected) {
            onConnect();
        } else {
            socket.connect();
        }

        socket.on('connect', onConnect);
        socket.on('disconnect', onDisconnect);
        socket.on('receive_message', onMessage);
        socket.on('error', onError);

        return () => {
            socket.off('connect', onConnect);
            socket.off('disconnect', onDisconnect);
            socket.off('receive_message', onMessage);
            socket.off('error', onError);
            socket.disconnect();
            socketRef.current = null;
        };

    }, [room.id, token, user?.id]);

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const fetchMessages = async () => {
        try {
            const res = await axios.get(`${API_URL}/api/chat/messages/${room.id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMessages(res.data);
        } catch (err) {
            console.error('Error fetching messages:', err);
        }
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() && !selectedFile) return;

        const socket = socketRef.current;
        if (!socket || !socket.connected) {
            console.error('Socket not connected');
            return;
        }

        let mediaUrl = null;
        let mediaType = null;

        if (selectedFile) {
            setIsUploading(true);
            const formData = new FormData();
            formData.append('media', selectedFile);
            try {
                const res = await axios.post(`${API_URL}/api/chat/upload-media`, formData, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data'
                    }
                });
                mediaUrl = res.data.mediaUrl;
                mediaType = res.data.mediaType;
            } catch (err) {
                console.error('Upload failed:', err);
            }
            setIsUploading(false);
        }

        socket.emit('send_message', {
            roomId: room.id,
            content: newMessage,
            mediaUrl,
            mediaType
        });

        setNewMessage('');
        setSelectedFile(null);
    };

    const renderMedia = (msg: Message) => {
        if (!msg.media_url) return null;
        if (msg.media_type === 'image') {
            return (
                <div className="relative mt-4 group">
                    <img src={`${API_URL}${msg.media_url}`} alt="Attached intel" className="max-w-xs rounded-3xl border border-border shadow-premium group-hover:scale-[1.02] transition-transform duration-500" />
                </div>
            );
        }
        return (
            <a
                href={`${API_URL}${msg.media_url}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center space-x-3 p-4 bg-accent/30 rounded-2xl mt-4 text-[10px] font-black text-foreground hover:bg-accent transition-colors border border-border"
            >
                <div className="w-8 h-8 rounded-lg bg-surface flex items-center justify-center">
                    <FileIcon size={14} className="text-primary" />
                </div>
                <div className="flex-1 overflow-hidden">
                    <p className="truncate uppercase tracking-widest">View Attachment Packet</p>
                    <p className="opacity-40 uppercase tracking-widest text-[8px]">Encrypted Payload</p>
                </div>
            </a>
        );
    };

    const isPending = room.member_status === 'pending' && room.type === 'private';
    const isPartnerDeleted = room.partner_is_deleted && room.type === 'private';
    const isDisabled = isPending || isPartnerDeleted;

    const handleAcceptChat = async () => {
        try {
            await axios.put(`${API_URL}/api/chat/rooms/${room.id}/accept`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            window.location.reload();
        } catch (err) {
            console.error('Accept fail:', err);
        }
    };

    return (
        <div className="flex-1 flex flex-col h-full bg-surface relative">
            {/* Header */}
            <header className="px-10 py-6 border-b border-border bg-surface/50 backdrop-blur-xl flex items-center justify-between z-30 sticky top-0 shadow-sm">
                <div className="flex items-center space-x-5">
                    <div className="w-14 h-14 rounded-[1.25rem] bg-accent border-2 border-border flex items-center justify-center font-black text-primary overflow-hidden shadow-lg shadow-black/5 hover:scale-105 transition-transform">
                        {room.type === 'private' ? (
                            room.partner_image ? (
                                <img src={`${API_URL}${room.partner_image}`} alt="" className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-xl">{(room.display_name || room.name)?.[0]?.toUpperCase()}</span>
                            )
                        ) : (
                            <span className="text-xl">{room.name?.charAt(0) || '?'}</span>
                        )}
                    </div>
                    <div>
                        <div className="flex items-center gap-3">
                            <h2 className="font-black text-foreground tracking-tighter uppercase text-xl">{room.display_name || room.name}</h2>
                            {room.partner_is_deleted && room.type === 'private' && (
                                <span className="text-[8px] font-black px-2 py-0.5 rounded-md uppercase tracking-[0.2em] bg-red-500/20 text-red-500 border border-red-500/20">
                                    DELETED USER
                                </span>
                            )}
                        </div>
                        <div className="flex items-center space-x-3">
                            <span className={`text-[8px] font-black px-2 py-0.5 rounded-md uppercase tracking-[0.2em] ${room.type === 'private' ? 'bg-indigo-500/10 text-indigo-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                                {room.type}
                            </span>
                            {room.partner_is_deleted && room.type === 'private' ? (
                                <div className="flex items-center space-x-1.5">
                                    <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
                                    <span className="text-[8px] font-black text-red-500 uppercase tracking-widest">{language === 'th' ? 'ผู้ใช้ถูกลบ' : 'User Deleted'}</span>
                                </div>
                            ) : !isSocketConnected ? (
                                <div className="flex items-center space-x-1.5">
                                    <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></div>
                                    <span className="text-[8px] font-black text-red-500 uppercase tracking-widest">{language === 'th' ? 'ออฟไลน์' : 'Offline'}</span>
                                </div>
                            ) : (
                                <div className="flex items-center space-x-1.5">
                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-glow"></div>
                                    <span className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">{language === 'th' ? 'ออนไลน์' : 'Online'}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex items-center space-x-3">
                    <button className="p-3 bg-accent/30 text-muted-foreground hover:text-primary rounded-xl transition-all"><Cpu size={18} /></button>
                </div>
            </header>

            {/* Acceptance Banner */}
            <AnimatePresence>
                {isPending && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="absolute inset-x-8 top-32 z-40 bg-foreground p-8 rounded-4xl shadow-premium flex flex-col sm:flex-row items-center justify-between gap-6 border border-white/10"
                    >
                        <div className="flex items-center space-x-6">
                            <div className="w-14 h-14 bg-primary/20 rounded-2xl flex items-center justify-center text-primary">
                                <ShieldAlert size={28} />
                            </div>
                            <div className="space-y-1">
                                <p className="text-sm font-black text-background uppercase tracking-tighter">{language === 'th' ? 'รอการยืนยัน' : 'Confirmation'}</p>
                                <p className="text-[10px] text-background/60 font-medium tracking-wide">{language === 'th' ? 'คุณต้องยืนยันการเริ่มสนทนาก่อนจึงจะส่งข้อความได้' : 'You must accept this conversation to start sending messages'}</p>
                            </div>
                        </div>
                        <button
                            onClick={handleAcceptChat}
                            className="w-full sm:w-auto px-10 py-4 bg-primary text-primary-foreground rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-primary/90 transition-all shadow-xl shadow-primary/20"
                        >
                            {language === 'th' ? 'ยืนยันการสนทนา' : 'Accept Chat'}
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Messages Area */}
            <div className={`flex-1 overflow-y-auto px-10 py-12 space-y-10 custom-scrollbar bg-accent/5 ${isPending ? 'grayscale blur-[2px] opacity-40 select-none' : ''}`}>
                {messages.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center py-20 text-center space-y-6">
                        <div className="w-20 h-20 bg-accent/30 rounded-[2.5rem] flex items-center justify-center opacity-20">
                            <CornerDownRight size={40} />
                        </div>
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em] italic leading-loose">
                            {t.chat.initial_line}<br />{t.chat.waiting}
                        </p>
                    </div>
                )}
                {messages.map((msg, index) => {
                    const isMe = msg.sender_id === user?.id;
                    const showHeader = index === 0 || messages[index - 1].sender_id !== msg.sender_id;

                    return (
                        <div key={msg.id || index} className={`flex ${isMe ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-500`}>
                            <div className={`max-w-[70%] group ${isMe ? 'items-end flex flex-col' : 'items-start flex flex-col'}`}>
                                {!isMe && showHeader && (
                                    <div className="flex items-center space-x-3 mb-3 ml-2">
                                        <div className="w-6 h-6 rounded-lg bg-primary/10 flex items-center justify-center text-[10px] font-black text-primary overflow-hidden border border-primary/20">
                                            {msg.profile_image_url ? (
                                                <img src={`${API_URL}${msg.profile_image_url}`} alt="" className="w-full h-full object-cover" />
                                            ) : (
                                                msg.username?.[0]?.toUpperCase()
                                            )}
                                        </div>
                                        <span className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.15em] opacity-60 italic">{msg.username}</span>
                                    </div>
                                )}
                                <div className={`px-6 py-5 rounded-4xl shadow-sm relative ${isMe
                                    ? 'bg-foreground text-background rounded-tr-none font-medium'
                                    : 'bg-surface text-foreground border border-border shadow-premium rounded-tl-none font-medium'
                                    }`}>
                                    <p className="text-sm leading-relaxed">{msg.content}</p>
                                    {renderMedia(msg)}

                                    <div className={`absolute bottom-[-24px] flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${isMe ? 'right-0' : 'left-0'}`}>
                                        <span className="text-[9px] font-black text-muted-foreground uppercase opacity-40">
                                            {formatDate(new Date(msg.created_at || new Date()), 'HH:mm')}
                                        </span>
                                        {isMe && <CheckCircle2 size={10} className="text-primary opacity-40" />}
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
                <div ref={scrollRef} className="h-4" />
            </div>

            {/* Input Area */}
            <div className={`px-10 py-10 bg-surface/80 backdrop-blur-xl border-t border-border z-20 ${isDisabled ? 'opacity-20 cursor-not-allowed' : ''}`}>
                <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto">
                    {selectedFile && (
                        <div className="mb-6 p-5 rounded-4xl flex items-center justify-between border border-border animate-in slide-in-from-bottom-4 shadow-premium bg-surface">
                            <div className="flex items-center space-x-5">
                                <div className="p-3 bg-surface rounded-2xl shadow-sm text-primary">
                                    {selectedFile.type.startsWith('image/') ? <ImageIcon size={20} /> : <FileIcon size={20} />}
                                </div>
                                <div className="space-y-1 overflow-hidden">
                                    <p className="text-[10px] font-black text-foreground uppercase tracking-widest truncate max-w-[300px]">{selectedFile?.name || ''}</p>
                                    <p className="text-[9px] font-black text-primary uppercase tracking-[0.3em]">{language === 'th' ? 'พร้อมส่ง' : 'Payload Ready'}</p>
                                </div>
                            </div>
                            <button type="button" onClick={() => setSelectedFile(null)} className="p-3 bg-surface hover:bg-accent rounded-xl transition-all shadow-sm">
                                <X size={18} className="text-muted-foreground" />
                            </button>
                        </div>
                    )}

                    <div className="relative flex items-center bg-accent/20 rounded-4xl px-4 py-3 border border-border focus-within:ring-[6px] focus-within:ring-primary/5 focus-within:border-primary/30 transition-all shadow-inner group">
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isDisabled}
                            className={`p-4 hover:text-primary transition-all rounded-full ${selectedFile ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:bg-accent/50'} disabled:opacity-50`}
                        >
                            <Paperclip size={24} />
                        </button>
                        <input
                            type="file"
                            ref={fileInputRef}
                            className="hidden"
                            onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                        />
                        <input
                            type="text"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            disabled={isDisabled}
                            placeholder={isPartnerDeleted ? (language === 'th' ? 'ผู้ใช้ถูกลบ - แชทถูกปิด' : 'USER DELETED - CHAT DISABLED') : isPending ? (language === 'th' ? 'โหนดถูกจำกัด' : 'NODE RESTRICTED') : t.chat.input_placeholder}
                            className="flex-1 bg-transparent border-none focus:outline-none text-sm px-4 font-bold text-foreground placeholder:text-muted-foreground/30 placeholder:uppercase placeholder:tracking-widest"
                        />
                        <button
                            type="submit"
                            disabled={((!newMessage.trim() && !selectedFile) || isUploading || isDisabled)}
                            className="p-4 bg-primary text-primary-foreground rounded-[1.75rem] shadow-xl shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-20 flex items-center justify-center min-w-[64px] min-h-[64px]"
                        >
                            {isUploading ? <Loader2 size={24} className="animate-spin" /> : <Send size={24} className="ml-1" />}
                            <span className="sr-only">{t.chat.send}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ChatWindow;
