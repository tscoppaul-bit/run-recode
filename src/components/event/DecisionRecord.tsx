import React from 'react';
import { FileCheck, Calendar, User, PenTool } from 'lucide-react';

export default function DecisionRecord() {
    return (
        <div className="bg-card rounded-[2.5rem] border-2 border-primary/20 p-12 shadow-2xl relative overflow-hidden max-w-4xl mx-auto my-8">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32 blur-3xl" />

            <div className="relative z-10">
                <div className="flex justify-between items-start mb-12">
                    <div>
                        <span className="text-primary font-bold tracking-widest text-sm uppercase mb-2 block">공식 기록 문서</span>
                        <h2 className="text-4xl font-black tracking-tight">대회 핵심 결정 요약서</h2>
                    </div>
                    <div className="w-16 h-16 bg-secondary rounded-2xl flex items-center justify-center text-primary shadow-inner">
                        <FileCheck size={32} />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-muted-foreground flex items-center gap-2">
                            <Calendar size={14} /> 대회명
                        </label>
                        <input
                            type="text"
                            className="w-full bg-muted/50 border-none rounded-xl p-4 font-bold text-lg focus:ring-2 focus:ring-primary outline-none transition-all"
                            placeholder="대회명을 입력하세요"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-muted-foreground flex items-center gap-2">
                            <Calendar size={14} /> 일자 / 장소
                        </label>
                        <input
                            type="text"
                            className="w-full bg-muted/50 border-none rounded-xl p-4 font-bold text-lg focus:ring-2 focus:ring-primary outline-none transition-all"
                            placeholder="2026.00.00 / 장소"
                        />
                    </div>
                </div>

                <div className="space-y-10">
                    <section>
                        <h3 className="text-xl font-bold mb-4 flex items-center gap-2 border-b-2 border-primary/10 pb-2">
                            1. 결정 사항
                        </h3>
                        <div className="grid gap-6">
                            {[
                                { label: "업무 범위 (우리 / 고객)", placeholder: "업무 분담 내용을 기록하세요" },
                                { label: "일정 기준", placeholder: "주요 마일스톤 및 마감 기한" },
                                { label: "예산 기준", placeholder: "지출 및 수익 정산 원칙" },
                                { label: "특이 사항", placeholder: "기타 협의 및 주의 사항" },
                            ].map((item, i) => (
                                <div key={i} className="space-y-2">
                                    <label className="text-sm font-bold text-primary/80">{item.label}</label>
                                    <textarea
                                        className="w-full bg-muted/30 border border-border/50 rounded-2xl p-4 min-h-[100px] focus:ring-2 focus:ring-primary outline-none transition-all resize-none font-medium"
                                        placeholder={item.placeholder}
                                    />
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="bg-secondary/30 p-8 rounded-[2rem] border border-primary/10">
                        <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                            2. 확인 및 승인
                        </h3>
                        <p className="text-muted-foreground mb-8 font-medium">
                            본 내용은 대표의 최종 결정 사항임을 확인하며, 이후 업무의 공식적인 기준이 됨을 승인합니다.
                        </p>

                        <div className="flex flex-col md:flex-row gap-8 items-end justify-between">
                            <div className="space-y-2 flex-1 w-full">
                                <label className="text-sm font-bold text-muted-foreground">대표 서명</label>
                                <div className="h-24 w-full bg-white dark:bg-black/50 border-2 border-dashed border-primary/20 rounded-2xl flex items-center justify-center text-muted-foreground/50 group hover:border-primary/50 cursor-pointer transition-colors">
                                    <PenTool className="group-hover:scale-110 transition-transform" />
                                    <span className="ml-2 font-medium">디지털 서명 입력</span>
                                </div>
                            </div>
                            <div className="space-y-2 w-full md:w-48">
                                <label className="text-sm font-bold text-muted-foreground">날짜</label>
                                <div className="p-4 bg-card border border-border rounded-xl font-bold text-center">
                                    2026. 01. 29
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
