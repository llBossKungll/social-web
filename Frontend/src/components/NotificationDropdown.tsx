import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, Heart, MessageSquare, Shield, Clock, Check, Loader2 } from 'lucide-react';
import api from '../api/axios';
import { formatDistanceToNow } from 'date-fns';
import { createAuthenticatedSocket } from '../api/socket';
import { useAuthStore } from '../store/authStore';
import { useNavigate } from 'react-router-dom';

interface Notification {
    id: number;
    type: string;
    message: string;
    is_read: boolean;
    created_at: string;
    related_id?: number;
}

const NotificationDropdown: React.FC = () => {
    const { user, token } = useAuthStore();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = React.useState(false);
    const queryClient = useQueryClient();
    const dropdownRef = React.useRef<HTMLDivElement>(null);
    const socketRef = React.useRef<any>(null);

    const { data: notifications, isLoading } = useQuery<Notification[]>({
        queryKey: ['notifications'],
        queryFn: async () => {
            const response = await api.get('/notifications');
            return response.data;
        },
    });

    React.useEffect(() => {
        if (user?.id && token) {
            // Create authenticated socket
            const socket = createAuthenticatedSocket(token);
            socketRef.current = socket;
            
            socket.connect();
            socket.emit('join_notifications', user.id);

            socket.on('new_notification', () => {
                queryClient.invalidateQueries({ queryKey: ['notifications'] });
            });

            return () => {
                socket.off('new_notification');
                socket.disconnect();
            };
        }
    }, [user?.id, token, queryClient]);

    const markAsReadMutation = useMutation({
        mutationFn: async (id: number) => {
            await api.put(`/notifications/${id}/read`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
        },
    });

    const handleNotificationClick = (notification: Notification) => {
        // Mark as read first
        if (!notification.is_read) {
            markAsReadMutation.mutate(notification.id);
        }
        
        // Navigate based on notification type
        switch (notification.type) {
            case 'CHAT':
                if (notification.related_id) {
                    navigate(`/chat?room=${notification.related_id}`);
                } else {
                    navigate('/chat');
                }
                break;
            case 'POST':
                if (notification.related_id) {
                    navigate(`/posts/${notification.related_id}`);
                } else {
                    navigate('/feed');
                }
                break;
            case 'SYSTEM':
                // System notifications might have different behaviors
                if (notification.related_id) {
                    navigate('/dashboard');
                }
                break;
            default:
                // Default behavior - just mark as read
                break;
        }
        
        setIsOpen(false);
    };

    const unreadCount = notifications?.filter(n => !n.is_read).length || 0;

    const getIcon = (type: string) => {
        switch (type) {
            case 'CHAT': return <MessageSquare className="w-4 h-4 text-blue-500" />;
            case 'POST': return <Heart className="w-4 h-4 text-rose-500" />;
            case 'SYSTEM': return <Shield className="w-4 h-4 text-amber-500" />;
            default: return <Bell className="w-4 h-4 text-slate-500" />;
        }
    };

    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2.5 text-slate-500 hover:bg-slate-100 rounded-xl relative transition-all group"
            >
                <Bell className="w-6 h-6 group-hover:scale-110" />
                {unreadCount > 0 && (
                    <span className="absolute top-2.5 right-2.5 w-4 h-4 bg-red-500 text-white text-[10px] font-black flex items-center justify-center rounded-full border-2 border-white animate-in zoom-in duration-300">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-4 w-80 md:w-96 bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-4 duration-300">
                    <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                        <h3 className="font-black text-slate-900">Notifications</h3>
                        <span className="text-[10px] font-black bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full uppercase tracking-widest">
                            {notifications?.length || 0} Total
                        </span>
                    </div>

                    <div className="max-h-[70vh] overflow-y-auto">
                        {isLoading ? (
                            <div className="p-10 flex flex-col items-center justify-center space-y-3">
                                <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
                                <p className="text-sm font-bold text-slate-400">Fetching alerts...</p>
                            </div>
                        ) : notifications?.length === 0 ? (
                            <div className="p-10 text-center space-y-3">
                                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-300">
                                    <Bell className="w-8 h-8" />
                                </div>
                                <p className="text-sm font-bold text-slate-400 italic">No notifications yet</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-50">
                                {notifications?.map((n) => (
                                    <div
                                        key={n.id}
                                        onClick={() => handleNotificationClick(n)}
                                        className={`p-4 flex items-start space-x-4 transition-colors hover:bg-slate-50 relative group cursor-pointer ${!n.is_read ? 'bg-indigo-50/20' : ''}`}
                                    >
                                        <div className={`mt-1 p-2 rounded-xl shrink-0 ${!n.is_read ? 'bg-white shadow-sm' : 'bg-slate-50'}`}>
                                            {getIcon(n.type)}
                                        </div>
                                        <div className="flex-1 min-w-0 pr-6">
                                            <p className={`text-sm tracking-tight leading-relaxed ${!n.is_read ? 'font-bold text-slate-900' : 'text-slate-600 font-medium'}`}>
                                                {n.message}
                                            </p>
                                            <div className="flex items-center space-x-2 mt-1">
                                                <Clock className="w-3 h-3 text-slate-300" />
                                                <span className="text-[10px] font-black text-slate-400 uppercase">
                                                    {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                                                </span>
                                            </div>
                                        </div>
                                        {!n.is_read && (
                                            <button
                                                onClick={() => markAsReadMutation.mutate(n.id)}
                                                className="absolute top-4 right-4 p-1 text-slate-300 hover:text-emerald-500 transition-colors opacity-0 group-hover:opacity-100"
                                                title="Mark as read"
                                            >
                                                <Check className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <button className="w-full p-4 text-xs font-black text-slate-400 hover:bg-slate-50 border-t border-slate-100 transition-colors uppercase tracking-widest">
                        View all activity
                    </button>
                </div>
            )}
        </div>
    );
};

export default NotificationDropdown;
