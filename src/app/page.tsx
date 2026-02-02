'use client';

import React, { useState, useEffect } from 'react';
import { Plus, LayoutDashboard, FileText, ClipboardList, Settings, Users, ArrowRight, CheckCircle2, Clock, Calendar as CalendarIcon, ChevronRight } from "lucide-react";
import Link from 'next/link';
import { motion } from 'framer-motion';
import RegisterEventModal from '@/components/dashboard/RegisterEventModal';

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [planningEvents, setPlanningEvents] = useState<any[]>([]);
  const [viewDate, setViewDate] = useState(new Date());

  // Load from LocalStorage
  useEffect(() => {
    const savedEvents = localStorage.getItem('planningEvents');
    if (savedEvents) {
      setPlanningEvents(JSON.parse(savedEvents));
    } else {
      // Default initial data
      const initialData = [
        { id: "seoul-half-2026", name: "2026 서울 하프 마라톤", date: "2026-03-15", status: "기획중", progress: 35, host: "서울특별시", location: "광화문 광장" },
        { id: "chuncheon-2026", name: "제 15회 춘천 마라톤", date: "2026-05-22", status: "준비중", progress: 12, host: "춘천시", location: "춘천 공지천" },
      ];
      setPlanningEvents(initialData);
      localStorage.setItem('planningEvents', JSON.stringify(initialData));
    }
  }, []);

  const handleRegister = (newEvent: any) => {
    const updatedEvents = [...planningEvents, { ...newEvent, progress: 0 }];
    setPlanningEvents(updatedEvents);
    localStorage.setItem('planningEvents', JSON.stringify(updatedEvents));
  };

  const changeMonth = (offset: number) => {
    const newDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + offset, 1);
    setViewDate(newDate);
  };

  return (
    <div className="bg-background min-h-screen">
      {/* Registration Modal */}
      <RegisterEventModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onRegister={handleRegister}
      />

      {/* Main Content */}
      <main className="max-w-[1600px] mx-auto">
        {/* Header */}
        <header className="p-8 pb-4 flex items-center justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-4xl font-black tracking-tighter">RUN_RECODE</h1>
            <p className="text-muted-foreground mt-1 text-lg font-medium">구조와 기록으로 완성하는 마라톤 운영 시스템</p>
          </motion.div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="purple-gradient text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform"
          >
            <Plus size={20} /> 새 대회 등록
          </button>
        </header>

        <section className="p-8 pt-4 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Events */}
          <div className="lg:col-span-2 space-y-12">

            {/* Planning Events */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-black tracking-tight flex items-center gap-3">
                  <div className="w-2 h-8 bg-primary rounded-full" /> 기획 중인 대회
                </h2>
                <Link href="/events" className="text-primary font-bold hover:underline text-sm uppercase tracking-wider">전체보기</Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {planningEvents.filter(e => e.status === '기획중').map((event, i) => (
                  <Link key={i} href={`/events/${event.id}`}>
                    <motion.div
                      layoutId={event.id}
                      whileHover={{ y: -5 }}
                      className="bg-card p-6 rounded-[2.5rem] border border-border hover:border-primary/50 transition-all group cursor-pointer shadow-sm hover:shadow-2xl hover:shadow-primary/5"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <span className="px-4 py-1.5 rounded-full bg-secondary text-primary text-xs font-black uppercase tracking-widest">
                          {event.status}
                        </span>
                        <div className="w-10 h-10 rounded-full border border-border flex items-center justify-center text-muted-foreground group-hover:bg-primary group-hover:text-white transition-all">
                          <ArrowRight size={18} />
                        </div>
                      </div>
                      <h3 className="text-2xl font-black mb-1 tracking-tight truncate">{event.name}</h3>
                      <p className="text-muted-foreground mb-6 font-medium">{event.date}</p>

                      <div className="space-y-2">
                        <div className="flex justify-between text-sm font-bold">
                          <span>업무 진행률</span>
                          <span className="text-primary">{event.progress}%</span>
                        </div>
                        <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                          <motion.div
                            className="h-full purple-gradient"
                            initial={{ width: 0 }}
                            animate={{ width: `${event.progress}%` }}
                            transition={{ duration: 1, delay: i * 0.1 }}
                          ></motion.div>
                        </div>
                      </div>
                    </motion.div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Preparing Events */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-black tracking-tight flex items-center gap-3">
                  <div className="w-2 h-8 bg-indigo-500 rounded-full" /> 준비 중인 대회
                </h2>
              </div>
              {planningEvents.filter(e => e.status === '준비중').length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {planningEvents.filter(e => e.status === '준비중').map((event, i) => (
                    <Link key={i} href={`/events/${event.id}`}>
                      <motion.div
                        layoutId={event.id}
                        whileHover={{ y: -5 }}
                        className="bg-card p-6 rounded-[2.5rem] border border-border hover:border-primary/50 transition-all group cursor-pointer shadow-sm hover:shadow-2xl hover:shadow-primary/5"
                      >
                        <div className="flex justify-between items-start mb-4">
                          <span className="px-4 py-1.5 rounded-full bg-indigo-50 text-indigo-500 text-xs font-black uppercase tracking-widest border border-indigo-100">
                            {event.status}
                          </span>
                          <div className="w-10 h-10 rounded-full border border-border flex items-center justify-center text-muted-foreground group-hover:bg-indigo-500 group-hover:text-white transition-all">
                            <ArrowRight size={18} />
                          </div>
                        </div>
                        <h3 className="text-2xl font-black mb-1 tracking-tight truncate">{event.name}</h3>
                        <p className="text-muted-foreground mb-6 font-medium">{event.date}</p>

                        <div className="space-y-2">
                          <div className="flex justify-between text-sm font-bold">
                            <span>실행 진행률</span>
                            <span className="text-indigo-500">{event.progress}%</span>
                          </div>
                          <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                            <motion.div
                              className="h-full bg-indigo-500"
                              initial={{ width: 0 }}
                              animate={{ width: `${event.progress}%` }}
                              transition={{ duration: 1, delay: i * 0.1 }}
                            ></motion.div>
                          </div>
                        </div>
                      </motion.div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="bg-card/50 rounded-[2.5rem] border border-border border-dashed p-10 text-center text-muted-foreground font-bold italic">
                  본격적인 준비 단계인 대회가 없습니다.
                </div>
              )}
            </div>

            {/* Ongoing (Field) Events */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-black tracking-tight flex items-center gap-3">
                  <div className="w-2 h-8 bg-emerald-500 rounded-full" /> 진행 중인 대회 (현장)
                </h2>
              </div>
              <div className="bg-card rounded-[2.5rem] border border-border border-dashed p-12 flex flex-col items-center justify-center text-center opacity-80">
                <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-4">
                  <Clock size={32} />
                </div>
                <h3 className="text-xl font-bold mb-2">현재 현장에서 운영 중인 대회가 없습니다.</h3>
                <p className="text-muted-foreground max-w-sm">대회 당일 현장 상황 관제 및 실시간 결정 기록을 위한 공간입니다.</p>
              </div>
            </div>

            {/* Recent Decisions Feed */}
            <div className="mt-12">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-black tracking-tight flex items-center gap-3">
                  <div className="w-2 h-8 bg-orange-500 rounded-full" /> 최근 핵심 결정 사항
                </h2>
              </div>
              <div className="bg-card rounded-[2.5rem] border border-border overflow-hidden shadow-sm">
                {[
                  { title: "현수막 시안 최종 확정", event: "서울 하프", date: "2시간 전" },
                  { title: "코스 변경 승인 (뚝섬유원지 구간)", event: "서울 하프", date: "어제" },
                  { title: "중계 방송사 파트너십 체결", event: "춘천 마라톤", date: "3일 전" },
                ].map((decision, i) => (
                  <div key={i} className="p-6 flex items-center gap-6 hover:bg-muted/50 transition-colors border-b border-border last:border-0 cursor-pointer group">
                    <div className="w-12 h-12 rounded-2xl bg-secondary flex items-center justify-center text-primary shadow-inner">
                      <FileText size={20} />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-black text-lg tracking-tight">{decision.title}</h4>
                      <p className="text-muted-foreground font-medium text-sm">{decision.event} • {decision.date}</p>
                    </div>
                    <ChevronRight className="text-muted-foreground transition-transform group-hover:translate-x-1" size={20} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Calendar & Info */}
          <aside className="space-y-8">
            {/* Calendar Section */}
            <div className="bg-card p-8 rounded-[3rem] border border-border shadow-sm">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-black flex items-center gap-2 uppercase tracking-tighter">
                  <CalendarIcon className="text-primary" size={24} /> 대회 일정 ({viewDate.getFullYear()}.{String(viewDate.getMonth() + 1).padStart(2, '0')})
                </h3>
                <div className="flex gap-1">
                  <button
                    onClick={() => changeMonth(-1)}
                    className="p-2 hover:bg-muted rounded-lg transition-colors"
                  >
                    <ArrowRight size={16} className="rotate-180" />
                  </button>
                  <button
                    onClick={() => changeMonth(1)}
                    className="p-2 hover:bg-muted rounded-lg transition-colors"
                  >
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-2 text-center mb-4">
                {['일', '월', '화', '수', '목', '금', '토'].map((d, i) => (
                  <div key={i} className="text-[10px] font-black text-muted-foreground uppercase">{d}</div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-2">
                {(() => {
                  const now = new Date();
                  const year = viewDate.getFullYear();
                  const month = viewDate.getMonth();
                  const firstDay = new Date(year, month, 1).getDay();
                  const lastDate = new Date(year, month + 1, 0).getDate();

                  const currentMonthEvents = planningEvents.filter(e => {
                    const eDate = new Date(e.date);
                    return eDate.getFullYear() === year && eDate.getMonth() === month;
                  });

                  return (
                    <>
                      {Array.from({ length: firstDay }).map((_, i) => (
                        <div key={`empty-${i}`} className="aspect-square" />
                      ))}
                      {Array.from({ length: lastDate }).map((_, i) => {
                        const day = i + 1;
                        const dayEvents = currentMonthEvents.filter(e => new Date(e.date).getDate() === day);
                        const hasEvent = dayEvents.length > 0;
                        const isToday = now.getFullYear() === year && now.getMonth() === month && now.getDate() === day;

                        return (
                          <div
                            key={day}
                            className={`aspect-square rounded-xl flex items-center justify-center text-xs font-bold transition-all relative
                              ${isToday ? 'bg-primary text-white shadow-lg shadow-primary/20 scale-110 z-10' : 'hover:bg-muted text-foreground'}
                              ${hasEvent ? 'border border-primary/30' : ''}
                            `}
                          >
                            {day}
                            {hasEvent && (
                              <div className={`absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full ${isToday ? 'bg-white' : 'bg-primary'}`} />
                            )}
                          </div>
                        );
                      })}
                    </>
                  );
                })()}
              </div>

              <div className="mt-8 space-y-3">
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-4">Upcoming in {viewDate.toLocaleString('default', { month: 'long' })}</p>
                {planningEvents
                  .filter(e => {
                    const eDate = new Date(e.date);
                    return eDate.getFullYear() === viewDate.getFullYear() && eDate.getMonth() === viewDate.getMonth();
                  })
                  .slice(0, 5).map((event, i) => (
                    <Link key={i} href={`/events/${event.id}`}>
                      <div className="p-4 rounded-2xl bg-secondary/50 border border-primary/10 flex items-center gap-4 hover:scale-[1.02] transition-transform cursor-pointer mb-2">
                        <div className="w-2 h-2 rounded-full bg-primary" />
                        <div className="flex-1">
                          <p className="text-[10px] font-black uppercase text-primary/70">
                            {event.date.replace(/-/g, '. ')}
                          </p>
                          <p className="text-sm font-bold truncate">{event.name}</p>
                        </div>
                        <ChevronRight size={14} className="text-muted-foreground" />
                      </div>
                    </Link>
                  ))}
                {planningEvents.filter(e => {
                  const eDate = new Date(e.date);
                  return eDate.getFullYear() === viewDate.getFullYear() && eDate.getMonth() === viewDate.getMonth();
                }).length === 0 && (
                    <p className="text-center text-xs text-muted-foreground font-bold py-8 italic">이 달에 등록된 대회가 없습니다.</p>
                  )}
              </div>
            </div>

            {/* Quick Actions / Tips */}
            <div className="purple-gradient p-8 rounded-[3rem] text-white shadow-2xl shadow-primary/30 relative overflow-hidden">
              <div className="relative z-10">
                <h3 className="text-xl font-black mb-4 italic tracking-tighter">SUCCESS CRITERIA</h3>
                <ul className="space-y-4 text-white/90 font-bold text-sm">
                  <li className="flex items-center gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-white" /> 일이 밀리지 않는다
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-white" /> 실장이 밤에 연락하지 않는다
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-white" /> 누가 빠져도 대회는 돌아간다
                  </li>
                </ul>
              </div>
              <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}
