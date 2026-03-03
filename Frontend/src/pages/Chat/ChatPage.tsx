import React, { useState, useEffect, useRef } from 'react';
import ChatList from '../../components/Chat/ChatList';
import ChatWindow from '../../components/Chat/ChatWindow';
import { useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useConfigStore } from '../../store/configStore';
import axios from 'axios';
import { MessageSquare, Users, Globe, Command } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { io, Socket } from 'socket.io-client';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const ChatPage: React.FC = () => {
    const { token, user } = useAuthStore();
    const { language } = useConfigStore();
    const [searchParams, setSearchParams] = useSearchParams();
    const [rooms, setRooms] = useState<any[]>([]);
    const [selectedRoom, setSelectedRoom] = useState<any>(null);
    const [activeTab, setActiveTab] = useState<'private' | 'department' | 'college'>('private');
    const [loadingNewRoom, setLoadingNewRoom] = useState(false);
    const socketRef = useRef<Socket | null>(null);

    useEffect(() => {
        fetchRooms();
    }, [token]);

    // Setup global socket for room list updates
    useEffect(() => {
        if (!token || !user?.id) return;

        socketRef.current = io(API_URL, {
            auth: { token }
        });

        const socket = socketRef.current;

        socket.on('connect', () => {
            console.log('[หน้าแชท] เชื่อมต่อสำเร็จ');
            socket.emit('join_notifications', user.id);
        });

        socket.on('new_notification', (data: any) => {
            console.log('[หน้าแชท] ได้รับการแจ้งเตือน:', data);
            // Refresh room list when new message notification arrives
            if (data.type === 'CHAT') {
                fetchRooms();
            }
        });

        socket.on('disconnect', () => {
            console.log('[หน้าแชท] การเชื่อมต่อถูกตัด');
        });

        return () => {
            socket.off('connect');
            socket.off('new_notification');
            socket.off('disconnect');
            socket.disconnect();
            socketRef.current = null;
        };
    }, [token, user?.id]);

    useEffect(() => {
        const targetUserId = searchParams.get('u');
        if (targetUserId && token) {
            startDirectChat(parseInt(targetUserId));
        }
    }, [searchParams, token]);

    const startDirectChat = async (targetUserId: number) => {
        try {
            setLoadingNewRoom(true);
            const res = await axios.post(`${API_URL}/api/chat/private-room`, { targetUserId }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Re-fetch rooms to ensure the new/existing room is in the list
            const roomsRes = await axios.get(`${API_URL}/api/chat/rooms`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setRooms(roomsRes.data);

            // Find the room in the newly fetched list to get full metadata
            const room = roomsRes.data.find((r: any) => r.id === res.data.id);
            if (room) {
                setSelectedRoom(room);
                setActiveTab('private');
            }

            // Clear the search param so we don't re-trigger
            setSearchParams({});
        } catch (err) {
            console.error('เกิดข้อผิดพลาดในการเริ่มแชทโดยตรง:', err);
        } finally {
            setLoadingNewRoom(false);
        }
    };

    const fetchRooms = async () => {
        try {
            const res = await axios.get(`${API_URL}/api/chat/rooms`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setRooms(res.data);
        } catch (err) {
            console.error('เกิดข้อผิดพลาดในการดึงข้อมูลห้อง:', err);
        }
    };

    // Hide room mutation
    const hideRoomMutation = useMutation({
        mutationFn: async (roomId: number) => {
            console.log('กำลังซ่อนห้อง:', roomId);
            console.log('URL สำหรับ API:', `${API_URL}/api/chat/rooms/${roomId}/hide`);
            console.log('Token:', token ? 'มี Token' : 'ไม่มี Token');
            const response = await axios.delete(`${API_URL}/api/chat/rooms/${roomId}/hide`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('ผลการซ่อนห้อง:', response.data);
            return response.data;
        },
        onSuccess: (_, roomId) => {
            console.log('ซ่อนห้องสำเร็จสำหรับห้อง:', roomId);
            // Remove room from local state
            setRooms(prev => prev.filter(r => r.id !== roomId));
            // Clear selected room if it was the hidden one
            if (selectedRoom?.id === roomId) {
                setSelectedRoom(null);
            }
        },
        onError: (error: any) => {
            console.error('เกิดข้อผิดพลาดในการซ่อนห้อง:', error);
            console.error('ข้อมูลการตอบกลับที่ผิดพลาด:', error.response?.data);
            console.error('สถานะการตอบกลับที่ผิดพลาด:', error.response?.status);
            alert(error.response?.data?.error || error.response?.data?.message || 'ไม่สามารถซ่อนแชทได้');
        }
    });

    const filteredRooms = rooms.filter(room => room.type === activeTab);

    return (
        <div className="flex flex-col h-[calc(100vh-140px)] space-y-8 animate-fade-in">
            {/* Header Section */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 px-2">
                <div>
                    <h1 className="text-4xl font-black tracking-tighter text-foreground mb-1 uppercase">{language === 'th' ? 'แชท' : 'Chat'}</h1>
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground opacity-60">{language === 'th' ? 'ระบบส่งข้อความภายในวิทยาลัย' : 'Internal messaging system'}</p>
                </div>

                <div className="flex bg-surface p-1.5 rounded-2xl border border-border shadow-premium">
                    {[
                        { id: 'private', label: language === 'th' ? 'ส่วนตัว' : 'Private', icon: MessageSquare },
                        { id: 'department', label: language === 'th' ? 'แผนก' : 'Department', icon: Users },
                        { id: 'college', label: language === 'th' ? 'ทั้งวิทยาลัย' : 'College', icon: Globe }
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={`flex items-center space-x-3 px-6 py-2.5 rounded-3xl text-[10px] font-black tracking-widest transition-all ${activeTab === tab.id ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' : 'text-muted-foreground hover:text-foreground'}`}
                        >
                            <tab.icon size={14} />
                            <span>{tab.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Chat Interface */}
            <div className="flex-1 flex bg-surface rounded-[3rem] shadow-premium-hover border border-border overflow-hidden relative">
                {/* Sidebar - Room List */}
                <div className="w-96 border-r border-border flex flex-col bg-accent/10">
                    <div className="p-8 border-b border-border bg-surface/50">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-xs font-black text-foreground uppercase tracking-[0.3em]">รายการแชท</h3>
                            <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-glow"></div>
                                <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">ออนไลน์</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar">
                        <ChatList
                            rooms={filteredRooms}
                            selectedRoomId={selectedRoom?.id}
                            onSelectRoom={(room) => {
                                setSelectedRoom(room);
                            }}
                            onHideRoom={(roomId) => {
                                console.log('onHideRoom ถูกเรียกด้วย roomId:', roomId, 'type:', typeof roomId);
                                const numericRoomId = typeof roomId === 'string' ? parseInt(roomId, 10) : roomId;
                                console.log(' roomId ที่แปลงแล้ว:', numericRoomId);
                                hideRoomMutation.mutate(numericRoomId);
                            }}
                        />
                    </div>
                </div>

                {/* Main Chat Window */}
                <div className="flex-1 flex flex-col bg-surface relative">
                    {loadingNewRoom ? (
                        <div className="flex-1 flex flex-col items-center justify-center space-y-6">
                            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                            <p className="font-black text-muted-foreground uppercase tracking-[0.4em] text-xs">{language === 'th' ? 'กำลังสร้างห้องสนทนา...' : 'Creating chat room...'}</p>
                        </div>
                    ) : selectedRoom ? (
                        <ChatWindow 
                            room={selectedRoom} 
                            onNewMessage={fetchRooms}
                        />
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center p-20 text-center space-y-8 animate-fade-in group">
                            <div className="w-28 h-28 bg-accent/50 rounded-4xl flex items-center justify-center group-hover:scale-110 transition-transform duration-700">
                                <Command size={56} className="text-muted-foreground opacity-10" />
                            </div>
                            <div className="space-y-4 max-w-sm">
                                <h3 className="text-3xl font-black text-foreground uppercase tracking-tighter">{language === 'th' ? 'ยังไม่ได้เลือกแชท' : 'No chat selected'}</h3>
                                <p className="text-muted-foreground font-medium text-sm leading-relaxed opacity-60 italic">{language === 'th' ? 'เลือกห้องสนทนาจากรายการด้านซ้ายเพื่อเริ่มต้นพูดคุย' : 'Select a chat room from the left list to start conversation'}</p>
                            </div>
                            <div className="grid grid-cols-2 gap-4 w-full max-w-xs">
                                <div className="h-1 bg-border rounded-full opacity-30"></div>
                                <div className="h-1 bg-border rounded-full opacity-30"></div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ChatPage;
