import React from 'react';
import { Type, Users, Save, Sparkles, MessageSquareQuote } from 'lucide-react';

export default function MeetingNotes() {
    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-card p-6 rounded-3xl border border-border space-y-2">
                    <label className="text-xs font-black text-primary uppercase tracking-tighter">회의 주제</label>
                    <input className="w-full bg-transparent border-none p-0 text-xl font-bold focus:ring-0 outline-none" placeholder="주제를 입력하세요" />
                </div>
                <div className="bg-card p-6 rounded-3xl border border-border space-y-2">
                    <label className="text-xs font-black text-primary uppercase tracking-tighter">참석자</label>
                    <div className="flex items-center gap-2">
                        <Users size={18} className="text-muted-foreground" />
                        <input className="w-full bg-transparent border-none p-0 text-lg font-bold focus:ring-0 outline-none" placeholder="이름, 이름..." />
                    </div>
                </div>
                <div className="bg-card p-6 rounded-3xl border border-border space-y-2">
                    <label className="text-xs font-black text-primary uppercase tracking-tighter">날짜</label>
                    <input type="date" className="w-full bg-transparent border-none p-0 text-lg font-bold focus:ring-0 outline-none" />
                </div>
            </div>

            <div className="bg-card rounded-[2.5rem] border border-border overflow-hidden shadow-sm">
                <div className="p-6 border-b border-border flex items-center justify-between bg-muted/30">
                    <h3 className="font-bold flex items-center gap-2">
                        <Type size={20} className="text-primary" /> 회의 상세 기록
                    </h3>
                    <div className="flex gap-2">
                        <button className="p-2 hover:bg-white dark:hover:bg-black rounded-lg transition-colors">
                            <Sparkles size={18} className="text-primary" />
                        </button>
                    </div>
                </div>
                <textarea
                    className="w-full min-h-[400px] p-8 bg-transparent border-none focus:ring-0 outline-none resize-none text-lg leading-relaxed font-medium"
                    placeholder="회의 내용을 자유롭게 기록하세요. 인공지능이 결정 사항을 자동으로 추출해 드립니다."
                />
            </div>

            <div className="bg-secondary/50 p-8 rounded-[2.5rem] border border-primary/10">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="font-black text-xl flex items-center gap-2 italic tracking-tight uppercase">
                        <MessageSquareQuote size={24} className="text-primary" /> 필수 결정 사항 추출
                    </h3>
                    <span className="text-xs font-bold text-primary bg-white dark:bg-black/50 px-3 py-1 rounded-full px-3">AI 자동 분석 및 추출</span>
                </div>

                <div className="space-y-4">
                    <div className="flex items-start gap-4 p-5 bg-card rounded-2xl border border-border shadow-sm hover:border-primary/30 transition-colors cursor-pointer group">
                        <div className="w-6 h-6 rounded-full border-2 border-primary/30 flex items-center justify-center group-hover:bg-primary transition-colors">
                            <div className="w-2 h-2 rounded-full bg-primary group-hover:bg-white" />
                        </div>
                        <p className="font-bold text-lg">대표님의 현장 지시사항: 뚝섬 구간 안전요원 10명 추가 배치</p>
                    </div>
                    <div className="flex items-start gap-4 p-5 bg-card rounded-2xl border border-border shadow-sm opacity-50 italic">
                        <p className="font-medium text-muted-foreground">내용을 입력하면 주요 결정 사항이 이곳에 실시간으로 요약됩니다...</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
