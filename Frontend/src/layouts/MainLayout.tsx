import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { Home, Users, User, LogOut, Search, PlusSquare, Menu, X, BarChart, Shield, MessageCircle, Moon, Sun, Waves, Activity } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import { useConfigStore } from '../store/configStore';
import { translations } from '../i18n/translations';
import PostModal from '../components/PostModal';
import NotificationDropdown from '../components/NotificationDropdown';

import { API_URL } from '../api/axios';

const MainLayout: React.FC = () => {
    const { user, logout } = useAuthStore();
    const { theme, setTheme } = useThemeStore();
    const { language, setLanguage } = useConfigStore();
    const t = translations[language];
    const navigate = useNavigate();
    const location = useLocation();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isPostModalOpen, setIsPostModalOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
            setSearchQuery('');
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const getNavItems = () => {
        const items = [
            { label: t.nav.feed, path: '/', icon: Home },
            { label: t.nav.chat, path: '/chat', icon: MessageCircle },
            { label: t.nav.profile, path: '/profile', icon: User },
            { label: t.nav.stats, path: '/stats', icon: BarChart },
            { label: t.nav.departments, path: '/departments', icon: Users },
        ];

        if (user?.roleId === 3) {
            items.push({ label: t.nav.admin, path: '/admin', icon: Shield });
            items.push({ label: t.nav.history, path: '/audit-logs', icon: Activity });
        }

        return items;
    };

    const navItems = getNavItems();
    const isActive = (path: string) => location.pathname === path;

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row font-sans transition-colors duration-300">
            {/* Sidebar - Desktop */}
            <aside className="hidden md:flex w-72 bg-surface text-foreground flex-col sticky top-0 h-screen z-30 border-r border-border shadow-premium">
                <div className="p-8">
                    <h1 className="text-3xl font-black bg-linear-to-br from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent tracking-tighter">
                        SSP<span className="text-foreground">Community</span>
                    </h1>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mt-1">Sarn Sum Phun Community</p>
                </div>

                <nav className="mt-4 px-6 space-y-2 flex-1 overflow-y-auto custom-scrollbar">
                    <p className="px-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 mb-4">Core Modules</p>
                    {navItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`flex items-center space-x-4 p-4 rounded-2xl transition-all duration-300 group ${isActive(item.path)
                                ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20 translate-x-1'
                                : 'hover:bg-accent text-muted-foreground hover:text-foreground hover:translate-x-1'}`}
                        >
                            <item.icon className={`w-5 h-5 ${isActive(item.path) ? 'text-primary-foreground' : 'group-hover:text-primary transition-colors'}`} />
                            <span className="font-bold text-sm">{item.label}</span>
                        </Link>
                    ))}
                </nav>

                <div className="p-6 space-y-6">
                    {/* Theme Switcher */}
                    <div className="flex bg-accent/50 p-1.5 rounded-2xl border border-border">
                        {[
                            { id: 'light', icon: Sun, color: 'text-amber-500' },
                            { id: 'dark', icon: Moon, color: 'text-indigo-400' },
                            { id: 'ocean', icon: Waves, color: 'text-cyan-400' }
                        ].map((t_item) => (
                            <button
                                key={t_item.id}
                                onClick={() => setTheme(t_item.id as any)}
                                className={`flex-1 flex items-center justify-center p-2 rounded-xl transition-all ${theme === t_item.id ? 'bg-surface shadow-sm ring-1 ring-border -translate-y-px' : 'text-muted-foreground hover:text-foreground'}`}
                            >
                                <t_item.icon className={`w-4 h-4 ${theme === t_item.id ? t_item.color : ''}`} />
                            </button>
                        ))}
                    </div>

                    {/* Language Switcher */}
                    <div className="flex bg-accent/50 p-1.5 rounded-2xl border border-border">
                        {[
                            { id: 'en', label: 'EN' },
                            { id: 'th', label: 'TH' }
                        ].map((l) => (
                            <button
                                key={l.id}
                                onClick={() => setLanguage(l.id as any)}
                                className={`flex-1 flex items-center justify-center py-2 rounded-xl transition-all text-[10px] font-black tracking-widest ${language === l.id ? 'bg-surface shadow-sm ring-1 ring-border text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                            >
                                {l.label}
                            </button>
                        ))}
                    </div>

                    <div className="bg-accent/30 p-4 rounded-3xl border border-border/50">
                        <div className="flex items-center space-x-3 mb-4">
                            <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center font-black text-primary-foreground shadow-xl overflow-hidden shrink-0 border-2 border-surface">
                                {user?.profile_image_url ? (
                                    <img src={`${API_URL}${user.profile_image_url}`} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    user?.username?.[0]?.toUpperCase()
                                )}
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm font-black truncate">{user?.username}</p>
                                <p className="text-[10px] font-bold text-muted-foreground truncate uppercase tracking-widest">{user?.roleId === 3 ? 'Administrator' : user?.roleId === 2 ? 'Faculty' : 'Researcher'}</p>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="flex items-center justify-center space-x-2 w-full p-3 rounded-xl bg-surface hover:bg-red-500/10 text-red-500 border border-border transition-all duration-300 font-black text-[10px] uppercase tracking-widest"
                        >
                            <LogOut className="w-4 h-4" />
                            <span>{t.sidebar.logout}</span>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Mobile Header */}
            <header className="md:hidden h-20 bg-surface/80 backdrop-blur-xl border-b border-border flex items-center justify-between px-6 sticky top-0 z-30">
                <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center font-black text-primary-foreground shadow-xl">
                        {user?.username?.[0]?.toUpperCase()}
                    </div>
                    <h1 className="text-xl font-black tracking-tighter">AN</h1>
                </div>
                <div className="flex items-center space-x-2">
                    <button onClick={() => navigate('/search')} className="p-3 text-muted-foreground hover:text-foreground"><Search className="w-6 h-6" /></button>
                    <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-3 text-muted-foreground">
                        {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>
            </header>

            {/* Mobile Navigation Menu */}
            {isMobileMenuOpen && (
                <div className="md:hidden fixed inset-0 z-40 bg-background/95 backdrop-blur-md animate-in fade-in duration-300 pt-20">
                    <div className="p-8 space-y-4">
                        {navItems.map((item) => (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className={`flex items-center space-x-6 p-5 rounded-4xl text-xl font-black ${isActive(item.path) ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}
                            >
                                <item.icon className="w-7 h-7" />
                                <span>{item.label}</span>
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col min-w-0 bg-background/50">
                {/* Desktop Top Header */}
                <header className="hidden md:flex h-20 bg-surface border-b border-border items-center justify-between px-10 sticky top-0 z-20">
                    <form onSubmit={handleSearch} className="relative w-full max-w-xl group">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Scan Nexus grid for protocols or scholars..."
                            className="w-full pl-14 pr-6 py-3.5 bg-accent/50 border border-transparent rounded-[1.25rem] text-sm font-bold focus:bg-accent focus:border-primary/30 focus:ring-4 focus:ring-primary/10 outline-none transition-all placeholder:text-muted-foreground/60"
                        />
                    </form>

                    <div className="flex items-center space-x-6 ml-10">
                        <button
                            onClick={() => setIsPostModalOpen(true)}
                            className="flex items-center space-x-3 px-6 py-3 bg-primary text-primary-foreground rounded-2xl text-xs font-black shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5 active:translate-y-0 transition-all uppercase tracking-widest"
                        >
                            <PlusSquare className="w-4 h-4" />
                            <span>Broadcast Intel</span>
                        </button>
                        <NotificationDropdown />
                    </div>
                </header>

                <div className="flex-1 p-6 md:p-10 animate-fade-in">
                    <Outlet />
                </div>

                {/* Mobile Bottom Bar */}
                <nav className="md:hidden fixed bottom-8 left-1/2 -translate-x-1/2 w-[90%] h-20 bg-surface/90 backdrop-blur-2xl border border-border shadow-5xl rounded-[2.5rem] flex items-center justify-around px-6 z-40 transition-all">
                    {navItems.slice(0, 4).map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`p-4 rounded-3xl transition-all ${isActive(item.path) ? 'bg-primary text-primary-foreground shadow-xl -translate-y-3' : 'text-muted-foreground'}`}
                        >
                            <item.icon className="w-7 h-7" />
                        </Link>
                    ))}
                </nav>
            </main>

            <PostModal isOpen={isPostModalOpen} onClose={() => setIsPostModalOpen(false)} />
        </div>
    );
};

export default MainLayout;

