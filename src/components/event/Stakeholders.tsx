'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Plus, Trash2, Phone, User as UserIcon, Briefcase, FileText, StickyNote, PlusCircle, Edit2, Check, X } from 'lucide-react';

interface Stakeholder {
    id: string;
    name: string;
    phone: string;
    position: string;
    role: string;
    memo: string;
}

interface StakeholderGroups {
    host: Stakeholder[];      // 주최
    organizer: Stakeholder[]; // 주관
    approval: Stakeholder[];  // 승인
}

interface StakeholdersProps {
    eventId: string;
}

const defaultGroups: StakeholderGroups = {
    host: [],
    organizer: [],
    approval: [],
};

const groupLabels = {
    host: '주최',
    organizer: '주관',
    approval: '승인',
};

export default function Stakeholders({ eventId }: StakeholdersProps) {
    const [groups, setGroups] = useState<StakeholderGroups>(defaultGroups);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editForm, setEditForm] = useState<Stakeholder | null>(null);

    // Load from LocalStorage
    useEffect(() => {
        const saved = localStorage.getItem(`stakeholders_${eventId}`);
        if (saved) {
            setGroups(JSON.parse(saved));
        } else {
            setGroups(defaultGroups);
        }
    }, [eventId]);

    const saveGroups = (newGroups: StakeholderGroups) => {
        setGroups(newGroups);
        localStorage.setItem(`stakeholders_${eventId}`, JSON.stringify(newGroups));
    };

    const addStakeholder = (groupKey: keyof StakeholderGroups) => {
        const newStakeholder: Stakeholder = {
            id: Date.now().toString(),
            name: '',
            phone: '',
            position: '',
            role: '',
            memo: '',
        };

        const newGroups = {
            ...groups,
            [groupKey]: [...groups[groupKey], newStakeholder],
        };
        saveGroups(newGroups);
    };

    const deleteStakeholder = (groupKey: keyof StakeholderGroups, id: string) => {
        if (!confirm('정말 삭제하시겠습니까?')) return;
        const newGroups = {
            ...groups,
            [groupKey]: groups[groupKey].filter((s) => s.id !== id),
        };
        saveGroups(newGroups);
    };

    const startEditing = (person: Stakeholder) => {
        setEditingId(person.id);
        setEditForm({ ...person });
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditForm(null);
    };

    const saveEdit = (groupKey: keyof StakeholderGroups) => {
        if (!editForm || !editingId) return;

        const newGroups = {
            ...groups,
            [groupKey]: groups[groupKey].map((s) => (s.id === editingId ? editForm : s)),
        };
        saveGroups(newGroups);
        setEditingId(null);
        setEditForm(null);
    };

    return (
        <div className="space-y-12">
            <div className="flex items-center gap-3 px-4">
                <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-sm">
                    <Users size={20} />
                </div>
                <div>
                    <h3 className="text-2xl font-black tracking-tighter uppercase italic">담당자 현황</h3>
                    <p className="text-xs text-muted-foreground font-black uppercase tracking-widest mt-0.5">대회 업무 담당자 관리 (주최, 주관, 승인)</p>
                </div>
            </div>

            {(Object.keys(groupLabels) as Array<keyof StakeholderGroups>).map((groupKey) => (
                <div key={groupKey} className="px-4 space-y-4">
                    <div className="flex items-center justify-between">
                        <h4 className="flex items-center gap-2 text-sm font-black text-primary uppercase tracking-widest">
                            <div className="w-1.5 h-4 bg-primary rounded-full" />
                            {groupLabels[groupKey]}
                        </h4>
                        <button
                            onClick={() => addStakeholder(groupKey)}
                            className="px-4 py-2 rounded-xl bg-secondary hover:bg-primary hover:text-white text-primary text-xs font-black transition-all flex items-center gap-2 shadow-sm"
                        >
                            <PlusCircle size={14} /> 담당자 추가
                        </button>
                    </div>

                    <div className="bg-card border border-border rounded-[2.5rem] overflow-hidden shadow-sm">
                        <div className="overflow-x-auto custom-scrollbar">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-muted/50 border-b border-border">
                                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground">이름</th>
                                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground">전화번호</th>
                                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground">직책</th>
                                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground">직무</th>
                                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground">메모</th>
                                        <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-center">관리</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    <AnimatePresence mode="popLayout">
                                        {groups[groupKey].length === 0 ? (
                                            <tr>
                                                <td colSpan={6} className="px-6 py-10 text-center text-muted-foreground/40 font-bold italic">
                                                    등록된 담당자가 없습니다. 상단의 버튼을 눌러 추가하세요.
                                                </td>
                                            </tr>
                                        ) : (
                                            groups[groupKey].map((person) => (
                                                <motion.tr
                                                    key={person.id}
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, scale: 0.95 }}
                                                    className={`group transition-colors ${editingId === person.id ? 'bg-primary/5' : 'hover:bg-muted/30'}`}
                                                >
                                                    <td className="px-6 py-4">
                                                        {editingId === person.id ? (
                                                            <input
                                                                type="text"
                                                                value={editForm?.name}
                                                                onChange={(e) => setEditForm({ ...editForm!, name: e.target.value })}
                                                                placeholder="이름 입력"
                                                                className="w-full bg-background border border-border rounded-lg px-2 py-1 font-black text-sm outline-none focus:ring-1 focus:ring-primary/30"
                                                            />
                                                        ) : (
                                                            <span className="font-black text-sm">{person.name || <span className="text-muted-foreground/30 italic">이름 없음</span>}</span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        {editingId === person.id ? (
                                                            <input
                                                                type="text"
                                                                value={editForm?.phone}
                                                                onChange={(e) => setEditForm({ ...editForm!, phone: e.target.value })}
                                                                placeholder="010-0000-0000"
                                                                className="w-full bg-background border border-border rounded-lg px-2 py-1 font-bold text-sm text-primary outline-none focus:ring-1 focus:ring-primary/30"
                                                            />
                                                        ) : (
                                                            <span className="font-bold text-sm text-primary">{person.phone || <span className="text-muted-foreground/30">-</span>}</span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        {editingId === person.id ? (
                                                            <input
                                                                type="text"
                                                                value={editForm?.position}
                                                                onChange={(e) => setEditForm({ ...editForm!, position: e.target.value })}
                                                                placeholder="직책 (예: 팀장)"
                                                                className="w-full bg-background border border-border rounded-lg px-2 py-1 font-bold text-sm outline-none focus:ring-1 focus:ring-primary/30"
                                                            />
                                                        ) : (
                                                            <span className="font-bold text-sm">{person.position || <span className="text-muted-foreground/30">-</span>}</span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        {editingId === person.id ? (
                                                            <input
                                                                type="text"
                                                                value={editForm?.role}
                                                                onChange={(e) => setEditForm({ ...editForm!, role: e.target.value })}
                                                                placeholder="직무 (예: 코스 기획)"
                                                                className="w-full bg-background border border-border rounded-lg px-2 py-1 font-bold text-xs uppercase tracking-tight outline-none focus:ring-1 focus:ring-primary/30"
                                                            />
                                                        ) : (
                                                            <span className="font-bold text-xs uppercase tracking-tight">{person.role || <span className="text-muted-foreground/30">-</span>}</span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        {editingId === person.id ? (
                                                            <input
                                                                type="text"
                                                                value={editForm?.memo}
                                                                onChange={(e) => setEditForm({ ...editForm!, memo: e.target.value })}
                                                                placeholder="특이사항 메모"
                                                                className="w-full bg-background border border-border rounded-lg px-2 py-1 font-medium text-xs text-muted-foreground outline-none focus:ring-1 focus:ring-primary/30"
                                                            />
                                                        ) : (
                                                            <span className="font-medium text-xs text-muted-foreground line-clamp-1">{person.memo || <span className="text-muted-foreground/30">-</span>}</span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center justify-center gap-1">
                                                            {editingId === person.id ? (
                                                                <>
                                                                    <button
                                                                        onClick={() => saveEdit(groupKey)}
                                                                        className="p-1.5 bg-primary text-white rounded-lg hover:opacity-80 transition-all shadow-sm shadow-primary/20"
                                                                        title="저장"
                                                                    >
                                                                        <Check size={14} />
                                                                    </button>
                                                                    <button
                                                                        onClick={cancelEditing}
                                                                        className="p-1.5 bg-muted text-muted-foreground rounded-lg hover:bg-border transition-all"
                                                                        title="취소"
                                                                    >
                                                                        <X size={14} />
                                                                    </button>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <button
                                                                        onClick={() => startEditing(person)}
                                                                        className="p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-all"
                                                                        title="수정"
                                                                    >
                                                                        <Edit2 size={14} />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => deleteStakeholder(groupKey, person.id)}
                                                                        className="p-1.5 text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition-all"
                                                                        title="삭제"
                                                                    >
                                                                        <Trash2 size={14} />
                                                                    </button>
                                                                </>
                                                            )}
                                                        </div>
                                                    </td>
                                                </motion.tr>
                                            ))
                                        )}
                                    </AnimatePresence>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
