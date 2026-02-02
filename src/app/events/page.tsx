'use client';

import React, { useState, useEffect } from 'react';
import { Search, Filter, ArrowRight, Calendar, MapPin, Trophy, ChevronRight, LayoutGrid, List } from "lucide-react";
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function EventsPage() {
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [searchQuery, setSearchQuery] = useState('');
    const [allEvents, setAllEvents] = useState<any[]>([]);

    // Load from LocalStorage
    useEffect(() => {
        const savedEvents = localStorage.getItem('planningEvents');
        if (savedEvents) {
            setAllEvents(JSON.parse(savedEvents));
        } else {
            const initialData = [
                { id: "seoul-half-2026", name: "2026 서울 하프 마라톤", date: "2026-03-15", status: "기획중", progress: 35, host: "서울특별시", location: "광화문 광장" },
                { id: "chuncheon-2026", name: "제 15회 춘천 마라톤", date: "2026-05-22", status: "준비중", progress: 12, host: "춘천시", location: "춘천 공지천" },
            ];
            setAllEvents(initialData);
        }
    }, []);

    const filteredEvents = allEvents.filter(event =>
        event.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        event.host.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-background p-8">
            <div className="max-w-[1400px] mx-auto space-y-8">
                {/* Header */}
                <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <h1 className="text-4xl font-black tracking-tighter uppercase italic">All Events Archive</h1>
                        <p className="text-muted-foreground mt-1 font-bold text-lg uppercase tracking-widest text-primary/80">등록된 모든 대회 리스트</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex bg-card border border-border rounded-xl p-1 shadow-sm">
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-primary text-white shadow-md' : 'text-muted-foreground hover:text-foreground'}`}
                            >
                                <LayoutGrid size={18} />
                            </button>
                            <button
                                onClick={() => setViewMode('list')}
                                className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-primary text-white shadow-md' : 'text-muted-foreground hover:text-foreground'}`}
                            >
                                <List size={18} />
                            </button>
                        </div>
                        <Link href="/" className="px-6 py-2 rounded-xl border border-border font-bold hover:bg-muted transition-colors flex items-center gap-2">
                            <ArrowRight size={16} className="rotate-180" /> 대시보드로 돌아가기
                        </Link>
                    </div>
                </header>

                {/* Search & Filter Bar */}
                <div className="flex flex-col md:flex-row gap-4 items-center">
                    <div className="relative flex-1 group w-full">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={20} />
                        <input
                            type="text"
                            placeholder="대회명 또는 주최 기관명으로 검색..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-card border border-border rounded-[1.5rem] py-4 pl-12 pr-6 font-bold outline-none ring-primary/20 focus:ring-4 transition-all"
                        />
                    </div>
                    <button className="h-full px-6 py-4 bg-card border border-border rounded-[1.5rem] font-black flex items-center gap-2 hover:bg-muted transition-colors w-full md:w-auto">
                        <Filter size={18} /> 필터링
                    </button>
                </div>

                {/* Categories Tabs */}
                <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    {['전체', '기획중', '준비중', '운영중', '완료'].map((cat) => (
                        <button key={cat} className={`whitespace-nowrap px-6 py-2.5 rounded-full font-black text-sm transition-all ${cat === '전체' ? 'bg-primary text-white shadow-lg' : 'bg-card border border-border text-muted-foreground hover:border-primary/50'}`}>
                            {cat}
                        </button>
                    ))}
                </div>

                {/* Events Grid/List */}
                {viewMode === 'grid' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredEvents.map((event, i) => (
                            <Link key={i} href={`/events/${event.id}`}>
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    whileHover={{ y: -5 }}
                                    className="bg-card p-6 rounded-[2.5rem] border border-border hover:border-primary/50 transition-all group flex flex-col h-full shadow-sm hover:shadow-2xl hover:shadow-primary/5"
                                >
                                    <div className="flex justify-between items-start mb-6">
                                        <span className="px-4 py-1.5 rounded-full bg-secondary text-primary text-[10px] font-black uppercase tracking-widest border border-primary/10">
                                            {event.status}
                                        </span>
                                        <div className="w-10 h-10 rounded-2xl border border-border flex items-center justify-center text-muted-foreground group-hover:bg-primary group-hover:text-white transition-all shadow-inner">
                                            <ArrowRight size={18} />
                                        </div>
                                    </div>

                                    <div className="flex-1 space-y-2">
                                        <h3 className="text-xl font-black tracking-tight leading-tight group-hover:text-primary transition-colors">{event.name}</h3>
                                        <div className="flex items-center gap-2 text-muted-foreground font-bold text-xs uppercase tracking-tight">
                                            <Calendar size={14} className="text-primary/50" /> {event.date}
                                        </div>
                                        <div className="flex items-center gap-2 text-muted-foreground font-bold text-xs uppercase tracking-tight">
                                            <MapPin size={14} className="text-secondary-foreground/50" /> {event.location}
                                        </div>
                                    </div>

                                    <div className="mt-8 pt-6 border-t border-border flex items-center justify-between text-xs font-black">
                                        <div className="flex items-center gap-2 text-primary">
                                            <Trophy size={14} /> {event.host}
                                        </div>
                                        <div className="text-muted-foreground">{event.progress}%</div>
                                    </div>
                                    <div className="w-full h-1.5 bg-muted rounded-full mt-2 overflow-hidden">
                                        <motion.div
                                            className="h-full purple-gradient"
                                            initial={{ width: 0 }}
                                            animate={{ width: `${event.progress}%` }}
                                            transition={{ duration: 1, delay: 0.5 }}
                                        />
                                    </div>
                                </motion.div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredEvents.map((event, i) => (
                            <Link key={i} href={`/events/${event.id}`}>
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="bg-card p-4 px-8 rounded-[1.5rem] border border-border hover:border-primary/50 transition-all group flex items-center gap-8 shadow-sm"
                                >
                                    <div className="w-12 h-12 rounded-2xl bg-secondary flex items-center justify-center text-primary font-black shadow-inner">
                                        {i + 1}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-lg font-black truncate">{event.name}</h3>
                                        <p className="text-muted-foreground text-xs font-bold uppercase tracking-widest">{event.host} • {event.location}</p>
                                    </div>
                                    <div className="hidden md:block text-right">
                                        <p className="text-sm font-black">{event.date}</p>
                                        <p className="text-primary text-xs font-bold uppercase">{event.status}</p>
                                    </div>
                                    <div className="w-32 hidden lg:block">
                                        <div className="flex justify-between text-[10px] font-black mb-1">
                                            <span>PROGRESS</span>
                                            <span>{event.progress}%</span>
                                        </div>
                                        <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                                            <div className="h-full purple-gradient" style={{ width: `${event.progress}%` }} />
                                        </div>
                                    </div>
                                    <div className="w-10 h-10 rounded-full border border-border flex items-center justify-center text-muted-foreground group-hover:bg-primary group-hover:text-white transition-all shadow-inner">
                                        <ChevronRight size={18} />
                                    </div>
                                </motion.div>
                            </Link>
                        ))}
                    </div>
                )}

                {filteredEvents.length === 0 && (
                    <div className="py-20 text-center space-y-4">
                        <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto text-muted-foreground opacity-50">
                            <Search size={40} />
                        </div>
                        <h3 className="text-2xl font-black">검색 결과가 없습니다.</h3>
                        <p className="text-muted-foreground font-medium">검색어를 확인하거나 다른 조건으로 필터링해 보세요.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
