'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, MapPin, Trophy, ChevronRight } from 'lucide-react';

interface RegisterEventModalProps {
    isOpen: boolean;
    onClose: () => void;
    onRegister: (event: any) => void;
}

export default function RegisterEventModal({ isOpen, onClose, onRegister }: RegisterEventModalProps) {
    const [formData, setFormData] = useState({
        name: '',
        date: '',
        location: '',
        host: '',
        organizer: '',
        status: '기획중',
        progress: 0
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name) return;

        onRegister({
            ...formData,
            id: formData.name.toLowerCase().replace(/\s+/g, '-'),
        });
        setFormData({ name: '', date: '', location: '', host: '', organizer: '', status: '기획중', progress: 0 });
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
                    />

                    {/* Modal Content */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="relative bg-card border border-border w-full max-w-xl rounded-[3rem] shadow-2xl overflow-hidden"
                    >
                        <div className="purple-gradient p-8 text-white relative">
                            <button
                                onClick={onClose}
                                className="absolute top-6 right-6 p-2 hover:bg-white/20 rounded-full transition-colors"
                            >
                                <X size={24} />
                            </button>
                            <h2 className="text-3xl font-black tracking-tighter italic">NEW EVENT REGISTRATION</h2>
                            <p className="opacity-80 font-bold mt-1 uppercase text-sm tracking-widest">새로운 마라톤 대회를 등록하고 운영을 시작하세요.</p>
                        </div>

                        <form onSubmit={handleSubmit} className="p-10 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
                            <div className="space-y-5">
                                {/* Event Name */}
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-primary uppercase tracking-widest flex items-center gap-2">
                                        <Trophy size={14} /> 대회 명칭
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        placeholder="예: 2026 서울 동아 마라톤"
                                        className="w-full bg-muted/30 border border-border rounded-2xl p-4 font-bold text-lg focus:ring-2 focus:ring-primary outline-none transition-all"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    {/* Date */}
                                    <div className="space-y-2">
                                        <label className="text-xs font-black text-primary uppercase tracking-widest flex items-center gap-2">
                                            <Calendar size={14} /> 개최 일자
                                        </label>
                                        <input
                                            type="date"
                                            required
                                            value={formData.date}
                                            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                            className="w-full bg-muted/30 border border-border rounded-2xl p-4 font-bold focus:ring-2 focus:ring-primary outline-none transition-all cursor-pointer"
                                        />
                                    </div>
                                    {/* Status */}
                                    <div className="space-y-2">
                                        <label className="text-xs font-black text-primary uppercase tracking-widest flex items-center gap-2">
                                            <ChevronRight size={14} /> 현재 상태
                                        </label>
                                        <select
                                            value={formData.status}
                                            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                            className="w-full bg-muted/30 border border-border rounded-2xl p-4 font-bold focus:ring-2 focus:ring-primary outline-none transition-all appearance-none cursor-pointer"
                                        >
                                            <option value="기획중">기획중</option>
                                            <option value="준비중">준비중</option>
                                            <option value="운영중">운영중</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Host and Organizer */}
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-xs font-black text-primary uppercase tracking-widest flex items-center gap-2">
                                            <ChevronRight size={14} /> 주최
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.host}
                                            onChange={(e) => setFormData({ ...formData, host: e.target.value })}
                                            placeholder="주최 기관 입력"
                                            className="w-full bg-muted/30 border border-border rounded-2xl p-4 font-bold focus:ring-2 focus:ring-primary outline-none transition-all"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black text-primary uppercase tracking-widest flex items-center gap-2">
                                            <ChevronRight size={14} /> 주관
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.organizer}
                                            onChange={(e) => setFormData({ ...formData, organizer: e.target.value })}
                                            placeholder="주관 기관 입력"
                                            className="w-full bg-muted/30 border border-border rounded-2xl p-4 font-bold focus:ring-2 focus:ring-primary outline-none transition-all"
                                        />
                                    </div>
                                </div>

                                {/* Location */}
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-primary uppercase tracking-widest flex items-center gap-2">
                                        <MapPin size={14} /> 개최 장소
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.location}
                                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                        placeholder="예: 서울 광화문 광장"
                                        className="w-full bg-muted/30 border border-border rounded-2xl p-4 font-bold focus:ring-2 focus:ring-primary outline-none transition-all"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="flex-1 px-8 py-4 rounded-2xl border border-border font-black text-muted-foreground hover:bg-muted transition-colors"
                                >
                                    취소
                                </button>
                                <button
                                    type="submit"
                                    className="flex-[2] purple-gradient text-white px-8 py-4 rounded-2xl font-black shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform flex items-center justify-center gap-2"
                                >
                                    대회 등록 완료
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
