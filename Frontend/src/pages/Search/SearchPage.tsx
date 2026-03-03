import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search as SearchIcon, Users, FileText, Layout, Loader2, ArrowRight, Hash, Building2, Command, X } from 'lucide-react';
import api, { API_URL } from '../../api/axios';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useConfigStore } from '../../store/configStore';

interface SearchResults {
    users?: any[];
    posts?: any[];
    departments?: any[];
}

const SearchPage: React.FC = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();
    const { language } = useConfigStore();
    const [query, setQuery] = useState(searchParams.get('q') || '');
    const [filter, setFilter] = useState<'all' | 'users' | 'posts' | 'departments'>(
        (searchParams.get('type') as any) || 'all'
    );

    useEffect(() => {
        const q = searchParams.get('q');
        if (q) setQuery(q);
    }, [searchParams]);

    const updateSearchParams = (newQuery: string, newFilter: string) => {
        const params: any = {};
        if (newQuery) params.q = newQuery;
        if (newFilter !== 'all') params.type = newFilter;
        setSearchParams(params);
    };

    const { data: results, isLoading, isFetching } = useQuery<SearchResults>({
        queryKey: ['search', query, filter],
        queryFn: async () => {
            if (!query.trim()) return {};
            const typeParam = filter === 'all' ? '' : `&type=${filter}`;
            const response = await api.get(`/search?q=${query}${typeParam}`);
            return response.data;
        },
        enabled: query.length > 2
    });

    const handleStartChat = (userId: number) => {
        navigate(`/chat?u=${userId}`);
    };

    return (
        <div className="max-w-6xl mx-auto space-y-12 animate-fade-in pb-32">
            {/* Header / Search Input Section */}
            <div className="space-y-8">
                <div>
                    <h1 className="text-5xl font-black tracking-tighter text-foreground mb-3">{language === 'th' ? 'ค้นหา' : 'Search'}</h1>
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground opacity-60">{language === 'th' ? 'ค้นหาผู้ใช้ โพสต์ และแผนก' : 'Search users, posts, and departments'}</p>
                </div>

                <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-8 flex items-center pointer-events-none">
                        <SearchIcon className="h-6 w-6 text-muted-foreground group-focus-within:text-primary transition-colors duration-500" />
                    </div>
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            updateSearchParams(e.target.value, filter);
                        }}
                        placeholder={language === 'th' ? 'ค้นหาผู้ใช้ โพสต์ หรือแผนก...' : 'Search users, posts, or departments...'}
                        className="block w-full pl-20 pr-10 py-8 bg-surface border border-border rounded-[2.5rem] text-xl font-black placeholder:text-muted-foreground/30 focus:outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary/50 shadow-premium transition-all tracking-tight"
                    />

                    {(isLoading || isFetching) && query.length > 2 && (
                        <div className="absolute inset-y-0 right-10 flex items-center">
                            <Loader2 className="h-6 w-6 text-primary animate-spin" />
                        </div>
                    )}
                </div>

                <div className="flex flex-wrap gap-4">
                    {[
                        { id: 'all', label: language === 'th' ? 'ทั้งหมด' : 'All', icon: Command },
                        { id: 'users', label: language === 'th' ? 'ผู้ใช้' : 'Users', icon: Users },
                        { id: 'posts', label: language === 'th' ? 'โพสต์' : 'Posts', icon: FileText },
                        { id: 'departments', label: language === 'th' ? 'แผนก' : 'Departments', icon: Layout },
                    ].map((t) => (
                        <button
                            key={t.id}
                            onClick={() => {
                                setFilter(t.id as any);
                                updateSearchParams(query, t.id);
                            }}
                            className={`flex items-center space-x-3 px-8 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${filter === t.id ? 'bg-primary text-primary-foreground shadow-xl shadow-primary/20' : 'bg-surface text-muted-foreground border border-border hover:border-primary/30 hover:text-foreground'}`}
                        >
                            <t.icon className="w-4 h-4" />
                            <span>{t.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Results Section */}
            <div className="space-y-16">
                {query.length <= 2 ? (
                    <div className="flex flex-col items-center justify-center py-32 text-center space-y-8 animate-fade-in">
                        <div className="w-24 h-24 bg-accent/30 rounded-[2.5rem] flex items-center justify-center relative group">
                            <div className="absolute inset-0 bg-primary/10 rounded-[2.5rem] scale-0 group-hover:scale-110 transition-transform duration-700"></div>
                            <SearchIcon className="w-10 h-10 text-muted-foreground/40 group-hover:text-primary transition-colors" />
                        </div>
                        <div className="space-y-3">
                            <h3 className="text-2xl font-black text-foreground uppercase tracking-tight">{language === 'th' ? 'เริ่มค้นหา' : 'Start searching'}</h3>
                            <p className="text-muted-foreground max-w-xs font-medium tracking-tight opacity-60 italic leading-relaxed">{language === 'th' ? 'ใส่อย่างน้อย 3 ตัวอักษรเพื่อค้นหาในระบบ' : 'Enter at least 3 characters to search the system'}</p>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Users Section */}
                        {(filter === 'all' || filter === 'users') && results?.users && results.users.length > 0 && (
                            <section className="space-y-8 animate-in slide-in-from-bottom-8 duration-500">
                                <div className="flex items-center space-x-4 px-4">
                                    <div className="w-1.5 h-6 bg-primary rounded-full"></div>
                                    <h2 className="text-xs font-black text-foreground uppercase tracking-[0.4em]">{language === 'th' ? 'ผู้ใช้' : 'Users'}</h2>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {results.users.map((u) => (
                                        <div key={u.id} className="bg-surface p-6 rounded-[2.5rem] border border-border flex items-center justify-between group hover:shadow-premium hover:border-primary/30 transition-all">
                                            <div className="flex items-center space-x-4 flex-1 min-w-0">
                                                <div className="w-16 h-16 rounded-2xl bg-accent border border-border flex items-center justify-center font-black text-primary overflow-hidden shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                                                    {u.profile_image_url ? (
                                                        <img src={`${API_URL}${u.profile_image_url}`} alt="" className="w-full h-full object-cover" />
                                                    ) : (
                                                        <span className="text-xl">{u.username[0].toUpperCase()}</span>
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="font-black text-foreground text-sm uppercase tracking-tighter truncate mb-1">{u.username}</h4>
                                                    <div className="flex items-center text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60">
                                                        <Building2 className="w-3 h-3 mr-1.5 opacity-40" />
                                                        {u.department_name || 'ระบบหลัก'}
                                                    </div>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => handleStartChat(u.id)}
                                                className="w-12 h-12 flex items-center justify-center bg-accent text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground rounded-2xl transition-all shadow-sm"
                                            >
                                                <ArrowRight size={20} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Posts Section */}
                        {(filter === 'all' || filter === 'posts') && results?.posts && results.posts.length > 0 && (
                            <section className="space-y-8 animate-in slide-in-from-bottom-8 duration-700">
                                <div className="flex items-center space-x-4 px-4">
                                    <div className="w-1.5 h-6 bg-primary rounded-full"></div>
                                    <h2 className="text-xs font-black text-foreground uppercase tracking-[0.4em]">{language === 'th' ? 'โพสต์' : 'Posts'}</h2>
                                </div>
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                    {results.posts.map((p) => (
                                        <div key={p.id} className="bg-surface p-10 rounded-[3rem] border border-border hover:shadow-premium hover:border-primary/20 transition-all relative overflow-hidden group">
                                            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform">
                                                <FileText size={80} />
                                            </div>
                                            <div className="relative z-10">
                                                <h4 className="text-xl font-black text-foreground mb-4 uppercase tracking-tighter group-hover:text-primary transition-colors">{p.title || (language === 'th' ? 'ไม่มีหัวข้อ' : 'No title')}</h4>
                                                <p className="text-sm text-muted-foreground line-clamp-3 font-medium mb-8 leading-relaxed italic opacity-80">{p.content}</p>
                                                <div className="flex items-center justify-between pt-6 border-t border-border/50">
                                                    <div className="flex items-center space-x-3">
                                                        <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-[10px] font-black text-primary">
                                                            {p.username[0].toUpperCase()}
                                                        </div>
                                                        <span className="text-[10px] font-black text-foreground uppercase tracking-widest">{p.username}</span>
                                                    </div>
                                                    <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border ${p.visibility === 'public' ? 'bg-primary/10 text-primary border-primary/20' : 'bg-accent text-muted-foreground border-border'}`}>
                                                        {p.visibility}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Departments Section */}
                        {(filter === 'all' || filter === 'departments') && results?.departments && results.departments.length > 0 && (
                            <section className="space-y-8 animate-in slide-in-from-bottom-8 duration-1000">
                                <div className="flex items-center space-x-4 px-4">
                                    <div className="w-1.5 h-6 bg-primary rounded-full"></div>
                                    <h2 className="text-xs font-black text-foreground uppercase tracking-[0.4em]">แผนก</h2>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {results.departments.map((d) => (
                                        <div key={d.id} className="bg-surface p-8 rounded-[2.5rem] border border-border flex items-center justify-between group hover:border-primary/40 transition-all shadow-sm">
                                            <div className="flex items-center space-x-5">
                                                <div className="w-14 h-14 bg-accent/50 text-primary rounded-[1.25rem] flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
                                                    <Layout size={24} />
                                                </div>
                                                <div>
                                                    <span className="font-black text-foreground uppercase tracking-widest text-sm">{d.name}</span>
                                                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mt-1 opacity-60">{language === 'th' ? 'แผนกที่ได้รับอนุญาต' : 'Authorized department'}</p>
                                                </div>
                                            </div>
                                            <Hash size={20} className="text-muted-foreground opacity-20" />
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* No Results */}
                        {((!results?.users?.length && !results?.posts?.length && !results?.departments?.length) && !isLoading) && (
                            <div className="py-32 text-center bg-surface/30 rounded-[3rem] border-2 border-dashed border-border flex flex-col items-center justify-center space-y-6">
                                <div className="w-20 h-20 bg-accent text-muted-foreground/20 rounded-full flex items-center justify-center">
                                    <X size={40} />
                                </div>
                                <div className="space-y-2">
                                    <p className="text-foreground font-black uppercase tracking-widest text-sm">{language === 'th' ? 'ไม่พบข้อมูล' : 'No results found'}</p>
                                    <p className="text-muted-foreground font-medium text-xs opacity-60 italic">{language === 'th' ? 'ไม่พบ' : 'No results for'} "{query}" {language === 'th' ? 'ในระบบ' : 'in the system'}</p>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default SearchPage;
