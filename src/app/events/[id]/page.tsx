'use client';

import React, { useState, useEffect } from 'react';
import { ChevronLeft, Share2, Printer, Save, Download, LayoutDashboard, FileText, ClipboardList, ListChecks, Calendar, MapPin, Trophy, Clock, Edit2, Check, X, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import DecisionRecord from '@/components/event/DecisionRecord';
import MeetingNotes from '@/components/event/MeetingNotes';
import WorkPlan from '@/components/event/WorkPlan';
import Stakeholders from '@/components/event/Stakeholders';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';

export default function EventDetailPage() {
    const params = useParams();
    const searchParams = useSearchParams();
    const rawId = params.id as string;
    const id = decodeURIComponent(rawId);
    const tabFromUrl = searchParams.get('tab') || 'plan';
    const [activeTab, setActiveTab] = useState(tabFromUrl); // default to work plan or URL param
    const [event, setEvent] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isEditingInfo, setIsEditingInfo] = useState(false);
    const [editForm, setEditForm] = useState({
        name: '',
        date: '',
        status: '',
        host: '',
        organizer: '',
        location: ''
    });

    const handleEditStart = () => {
        setEditForm({
            name: event.name,
            date: event.date,
            status: event.status,
            host: event.host || '',
            organizer: event.organizer || '',
            location: event.location || ''
        });
        setIsEditingInfo(true);
    };

    const handleDeleteEvent = () => {
        if (!confirm(`"${event.name}" 대회를 정말 삭제하시겠습니까?\n\n이 작업은 되돌릴 수 없습니다.`)) {
            return;
        }

        const savedEvents = localStorage.getItem('planningEvents');
        if (savedEvents) {
            const events = JSON.parse(savedEvents);
            const updatedEvents = events.filter((e: any) => e.id !== id);
            localStorage.setItem('planningEvents', JSON.stringify(updatedEvents));

            window.dispatchEvent(new CustomEvent('eventDataUpdated', {
                detail: { eventId: id, deleted: true }
            }));

            // Redirect to home page
            window.location.href = '/';
        }
    };

    const handleSaveInfo = () => {
        const savedEvents = localStorage.getItem('planningEvents');
        if (savedEvents) {
            const events = JSON.parse(savedEvents);
            const updatedEvents = events.map((e: any) =>
                e.id === id ? { ...e, ...editForm } : e
            );
            localStorage.setItem('planningEvents', JSON.stringify(updatedEvents));

            const updatedEvent = updatedEvents.find((e: any) => e.id === id);
            setEvent(updatedEvent);

            window.dispatchEvent(new CustomEvent('eventDataUpdated', {
                detail: { eventId: id, updatedEvent }
            }));
        }
        setIsEditingInfo(false);
    };

    useEffect(() => {
        const loadEvent = () => {
            const savedEvents = localStorage.getItem('planningEvents');
            if (savedEvents) {
                const events = JSON.parse(savedEvents);
                const foundEvent = events.find((e: any) => e.id === id);
                setEvent(foundEvent || null);
            }
            setLoading(false);
        };

        loadEvent();

        // Listen for internal updates (from child components like WorkPlan)
        const handleSync = (e: any) => {
            if (e.detail?.eventId === id) {
                setEvent(e.detail.updatedEvent);
            }
        };

        window.addEventListener('eventDataUpdated' as any, handleSync);
        return () => window.removeEventListener('eventDataUpdated' as any, handleSync);
    }, [id]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-background">
                <div className="text-2xl font-black italic animate-pulse text-primary uppercase">기록 로딩 중...</div>
            </div>
        );
    }

    if (!event) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-background gap-6">
                <div className="text-4xl font-black text-muted-foreground uppercase italic opacity-20">대회를 찾을 수 없습니다</div>
                <Link href="/" className="px-8 py-3 bg-primary text-white rounded-2xl font-black shadow-lg shadow-primary/20 hover:scale-105 transition-transform">
                    대시보드로 돌아가기
                </Link>
            </div>
        );
    }

    return (
        <div className="bg-background min-h-screen">
            {/* Top Header */}
            <header className="fixed top-0 left-20 right-0 h-20 bg-card/80 backdrop-blur-md border-b border-border z-40 px-8 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/" className="p-2 hover:bg-muted rounded-xl transition-colors">
                        <ChevronLeft size={24} />
                    </Link>
                    <div>
                        <h1 className="text-xl font-black tracking-tight">{event.name}</h1>
                        <p className="text-xs text-muted-foreground font-black uppercase">{event.status} • 개최일 {event.date}</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border font-bold text-sm hover:bg-muted transition-colors">
                        <Share2 size={18} /> 공유
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border font-bold text-sm hover:bg-muted transition-colors">
                        <Printer size={18} /> 인쇄
                    </button>
                    <button className="flex items-center gap-2 px-5 py-2 rounded-xl purple-gradient text-white font-bold text-sm shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform">
                        <Save size={18} /> 저장하기
                    </button>
                </div>
            </header>

            {/* Tabs Navigation */}
            <nav className="fixed top-20 left-20 right-0 h-16 bg-card border-b border-border z-30 px-8 flex items-center gap-8 font-sans">
                {[
                    { id: 'info', label: '대회 정보', icon: LayoutDashboard },
                    { id: 'plan', label: '업무 플랜', icon: ListChecks },
                    { id: 'meeting', label: '회의록', icon: ClipboardList },
                    { id: 'decision', label: '결정 기록', icon: FileText },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`h-full px-2 font-bold text-sm flex items-center gap-2 relative transition-colors ${activeTab === tab.id ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                        <tab.icon size={16} />
                        {tab.label}
                        {activeTab === tab.id && (
                            <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary rounded-t-full shadow-[0_-4px_10px_rgba(124,58,237,0.3)]" />
                        )}
                    </button>
                ))}
            </nav>

            {/* Content Area */}
            <main className="pt-44 pb-20 px-8">
                <div className="max-w-5xl mx-auto">
                    {activeTab === 'decision' && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="flex items-center justify-between px-4">
                                <div>
                                    <h2 className="text-3xl font-black tracking-tighter uppercase italic">결정 기록 요약</h2>
                                    <p className="text-muted-foreground mt-1 font-bold">대표님의 최종 승인을 위한 1페이지 요약 서식입니다.</p>
                                </div>
                                <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-secondary text-primary font-bold text-sm hover:opacity-80 transition-opacity shadow-sm border border-primary/10">
                                    <Download size={18} /> PDF 다운로드
                                </button>
                            </div>
                            <DecisionRecord />
                        </div>
                    )}

                    {activeTab === 'meeting' && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="flex items-center justify-between px-4">
                                <div>
                                    <h2 className="text-3xl font-black tracking-tighter uppercase italic">회의록 및 결정 사항</h2>
                                    <p className="text-muted-foreground mt-1 font-bold">회의 내용을 기록하고 핵심 결정 사항을 추출합니다.</p>
                                </div>
                            </div>
                            <MeetingNotes />
                        </div>
                    )}

                    {activeTab === 'info' && (
                        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="px-4">
                                <h2 className="text-3xl font-black tracking-tighter uppercase italic">대회 기본 정보</h2>
                                <p className="text-muted-foreground mt-1 font-bold">대회의 기본 구성 정보와 현재 진행 상태를 확인합니다.</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 px-4">
                                <div className="bg-card p-10 rounded-[3rem] border border-border space-y-8">
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between text-primary text-xs font-black uppercase tracking-widest">
                                            <div className="flex items-center gap-3">
                                                <Trophy size={16} /> 기본 정보
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {isEditingInfo && (
                                                    <button
                                                        onClick={() => setIsEditingInfo(false)}
                                                        className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-all"
                                                    >
                                                        <X size={16} />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={isEditingInfo ? handleSaveInfo : handleEditStart}
                                                    className={`p-1.5 rounded-lg transition-all ${isEditingInfo ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'hover:bg-muted text-muted-foreground'}`}
                                                >
                                                    {isEditingInfo ? <Check size={16} /> : <Edit2 size={16} />}
                                                </button>
                                            </div>
                                        </div>

                                        {isEditingInfo ? (
                                            <div className="space-y-4">
                                                <input
                                                    type="text"
                                                    value={editForm.name}
                                                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                                    placeholder="대회명"
                                                    className="w-full text-4xl font-black tracking-tighter leading-tight bg-transparent border-b-2 border-primary/30 outline-none focus:border-primary transition-colors"
                                                />
                                                <div className="flex flex-wrap gap-3">
                                                    <select
                                                        value={editForm.status}
                                                        onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                                                        className="px-4 py-1.5 rounded-full bg-secondary text-primary text-xs font-black uppercase tracking-widest outline-none border border-primary/20 focus:border-primary/50 cursor-pointer hover:bg-secondary/80 transition-colors"
                                                    >
                                                        <option value="기획중">기획중</option>
                                                        <option value="준비중">준비중</option>
                                                        <option value="진행중">진행중</option>
                                                        <option value="완료">완료</option>
                                                    </select>
                                                    <input
                                                        type="date"
                                                        value={editForm.date}
                                                        onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                                                        className="px-4 py-1 rounded-xl bg-muted text-muted-foreground text-xs font-black uppercase outline-none border border-border focus:border-primary/50"
                                                    />
                                                </div>
                                                <button
                                                    onClick={handleDeleteEvent}
                                                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 text-red-500 border border-red-500/20 font-bold text-sm hover:bg-red-500/20 transition-colors mt-4"
                                                >
                                                    <Trash2 size={16} />
                                                    대회 삭제
                                                </button>
                                            </div>
                                        ) : (
                                            <>
                                                <h3 className="text-4xl font-black tracking-tighter leading-tight">{event.name}</h3>
                                                <div className="flex flex-wrap gap-3">
                                                    <span className="px-4 py-1.5 rounded-full bg-secondary text-primary text-xs font-black uppercase tracking-widest">{event.status}</span>
                                                    <span className="px-4 py-1.5 rounded-full bg-muted text-muted-foreground text-xs font-black uppercase tracking-widest flex items-center gap-2">
                                                        <Calendar size={14} /> {event.date}
                                                    </span>
                                                </div>
                                            </>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-2 gap-6 pt-6 border-t border-border">
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black text-muted-foreground uppercase">주최 기관</p>
                                            {isEditingInfo ? (
                                                <input
                                                    type="text"
                                                    value={editForm.host}
                                                    onChange={(e) => setEditForm({ ...editForm, host: e.target.value })}
                                                    placeholder="주최 기관 입력"
                                                    className="w-full font-black text-lg bg-transparent border-b border-border/50 outline-none focus:border-primary/50 transition-colors"
                                                />
                                            ) : (
                                                <p className="font-black text-lg">{event.host || '정보 없음'}</p>
                                            )}
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black text-muted-foreground uppercase">주관 기관</p>
                                            {isEditingInfo ? (
                                                <input
                                                    type="text"
                                                    value={editForm.organizer}
                                                    onChange={(e) => setEditForm({ ...editForm, organizer: e.target.value })}
                                                    placeholder="주관 기관 입력"
                                                    className="w-full font-black text-lg bg-transparent border-b border-border/50 outline-none focus:border-primary/50 transition-colors"
                                                />
                                            ) : (
                                                <p className="font-black text-lg">{event.organizer || '정보 없음'}</p>
                                            )}
                                        </div>
                                        <div className="col-span-2 space-y-1">
                                            <p className="text-[10px] font-black text-muted-foreground uppercase">개최 장소</p>
                                            {isEditingInfo ? (
                                                <div className="flex items-center gap-2 border-b border-border/50 focus-within:border-primary/50 transition-colors">
                                                    <MapPin size={18} className="text-primary/50" />
                                                    <input
                                                        type="text"
                                                        value={editForm.location}
                                                        onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                                                        placeholder="개최 장소 입력"
                                                        className="w-full font-black text-lg bg-transparent outline-none py-1"
                                                    />
                                                </div>
                                            ) : (
                                                <p className="font-black text-lg flex items-center gap-2">
                                                    <MapPin size={18} className="text-primary" /> {event.location || '정보 없음'}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-card p-10 rounded-[3rem] border border-border flex flex-col justify-between">
                                    <div className="space-y-6">
                                        <div className="flex items-center gap-3 text-primary text-xs font-black uppercase tracking-widest">
                                            <Clock size={16} /> 진행 상황
                                        </div>
                                        <div className="space-y-4">
                                            <div className="flex items-end justify-between">
                                                <span className="text-4xl font-black">{event.progress}%</span>
                                                <span className="text-muted-foreground font-bold text-sm">전체 진행률</span>
                                            </div>
                                            <div className="w-full h-4 bg-muted rounded-full overflow-hidden">
                                                <motion.div
                                                    className="h-full purple-gradient"
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${event.progress}%` }}
                                                    transition={{ duration: 1 }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="mt-8 p-6 rounded-3xl bg-secondary/30 border border-primary/10">
                                        <p className="text-xs font-bold leading-relaxed opacity-70 italic">
                                            "운영 시스템은 구조에서 시작됩니다. RUN_RECODE는 복잡한 마라톤 운영을 일관된 프로세스로 정렬합니다."
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <Stakeholders eventId={event.id} />
                        </div>
                    )}

                    {activeTab === 'plan' && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="px-4">
                                <h2 className="text-3xl font-black tracking-tighter uppercase italic">업무 플랜 타임라인</h2>
                                <p className="text-muted-foreground mt-1 font-bold">기획부터 정산까지, 마라톤 운영의 모든 단계를 시각화합니다.</p>
                            </div>
                            <WorkPlan eventId={event.id} />
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
