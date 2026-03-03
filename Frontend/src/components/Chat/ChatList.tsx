import React, { useState } from 'react';
import { format } from 'date-fns';
import { User, Users, Hash, ChevronRight, Trash2 } from 'lucide-react';
import { API_URL } from '../../api/axios';
import { useConfigStore } from '../../store/configStore';

interface ChatListProps {
    rooms: any[];
    selectedRoomId: number | null;
    onSelectRoom: (room: any) => void;
    onHideRoom?: (roomId: number) => void;
}

const ChatList: React.FC<ChatListProps> = ({ rooms, selectedRoomId, onSelectRoom, onHideRoom }) => {
    const [deletingRoomId, setDeletingRoomId] = useState<number | null>(null);
    const { language } = useConfigStore();
    return (
        <div className="flex flex-col space-y-1 p-4">
            {rooms.length === 0 ? (
                <div className="py-20 text-center flex flex-col items-center justify-center space-y-4">
                    <div className="w-16 h-16 bg-accent rounded-2xl flex items-center justify-center opacity-40">
                        <Hash size={32} />
                    </div>
                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] italic">
                        {language === 'th' ? 'ไม่มีห้องสนทนา' : 'No chat rooms'}
                    </p>
                </div>
            ) : (
                rooms.map((room) => {
                    const isSelected = selectedRoomId === room.id;
                    const isDeleting = deletingRoomId === room.id;
                    return (
                        <div key={room.id} className="relative">
                            {isDeleting ? (
                                <div className="flex items-center p-5 rounded-3xl transition-all bg-red-50 border border-red-200">
                                    <div className="flex-1 text-left">
                                        <p className="text-[10px] font-black text-red-500 uppercase tracking-widest mb-2">{language === 'th' ? 'ซ่อนห้องสนทนานี้?' : 'Hide this chat room?'}</p>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => {
                                                    onHideRoom?.(room.id);
                                                    setDeletingRoomId(null);
                                                }}
                                                className="px-3 py-1.5 bg-red-500 text-white rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-red-600 transition-colors"
                                            >
                                                {language === 'th' ? 'ยืนยัน' : 'Confirm'}
                                            </button>
                                            <button
                                                onClick={() => setDeletingRoomId(null)}
                                                className="px-3 py-1.5 bg-surface border border-border text-muted-foreground rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-accent transition-colors"
                                            >
                                                {language === 'th' ? 'ยกเลิก' : 'Cancel'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div
                                    onClick={() => onSelectRoom(room)}
                                    className={`w-full flex items-center p-5 rounded-3xl transition-all relative group cursor-pointer ${isSelected ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20 translate-x-1' : 'hover:bg-accent text-muted-foreground hover:text-foreground hover:translate-x-1 bg-surface/40'
                                        }`}
                                >
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mr-4 shrink-0 overflow-hidden border-2 ${isSelected ? 'bg-primary-foreground/10 border-primary-foreground/20' : 'bg-surface border-border group-hover:border-primary/30'
                                        }`}
                                    >
                                        {room.type === 'private' ? (
                                            room.partner_image ? (
                                                <img src={`${API_URL}${room.partner_image}`} alt="" className="w-full h-full object-cover" />
                                            ) : (
                                                <User size={22} />
                                            )
                                        ) : room.type === 'department' ? (
                                            <Users size={22} />
                                        ) : (
                                            <Hash size={22} />
                                        )}
                                    </div>

                                    <div className="flex-1 text-left min-w-0">
                                        <div className="flex justify-between items-center mb-1">
                                            <h3 className="font-black text-sm uppercase tracking-tighter truncate pr-2">
                                                {room.display_name || room.name}
                                            </h3>
                                            {room.last_message_at && (
                                                <div className="flex items-center gap-2">
                                                    <span className={`text-[9px] font-black tracking-widest ${isSelected ? 'text-primary-foreground/60' : 'text-muted-foreground/50'}`}>
                                                        {format(new Date(room.last_message_at), 'HH:mm')}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <p className={`text-[10px] font-medium truncate max-w-[180px] ${isSelected ? 'text-primary-foreground/70' : 'text-muted-foreground/60'}`}>
                                                {room.last_message || (language === 'th' ? 'ยังไม่มีข้อความ' : 'No messages yet')}
                                            </p>
                                            <div className="flex items-center gap-2">
                                                {room.partner_is_deleted && room.type === 'private' && (
                                                    <div className="flex items-center bg-red-500/20 text-red-500 px-2 py-0.5 rounded-lg border border-red-500/20 shrink-0">
                                                        <span className="text-[8px] font-black uppercase tracking-widest">{language === 'th' ? 'ถูกลบ' : 'Deleted'}</span>
                                                    </div>
                                                )}
                                                {room.member_status === 'pending' && room.type === 'private' && !room.partner_is_deleted && (
                                                    <div className="flex items-center bg-amber-500/20 text-amber-500 px-2 py-0.5 rounded-lg border border-amber-500/20 ml-2 shrink-0">
                                                        <span className="text-[8px] font-black uppercase tracking-widest">{language === 'th' ? 'รอยืนยัน' : 'Pending'}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 ml-2">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setDeletingRoomId(room.id);
                                            }}
                                            className={`p-2 rounded-xl transition-all opacity-0 group-hover:opacity-100 ${isSelected ? 'hover:bg-primary-foreground/20 text-primary-foreground/60 hover:text-primary-foreground' : 'hover:bg-red-100 text-muted-foreground hover:text-red-500'}`}
                                            title={language === 'th' ? 'ซ่อนแชท' : 'Hide chat'}
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                        <ChevronRight size={16} className={`transition-all ${isSelected ? 'text-primary-foreground' : 'text-primary opacity-0 group-hover:opacity-100'}`} />
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })
            )}
        </div>
    );
};

export default ChatList;
