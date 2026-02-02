'use client';

import React, { useState, useEffect } from 'react';
import { Users, Plus, Edit2, Trash2, Save, X, ChevronDown, ChevronRight, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface TeamMember {
    id: string;
    name: string;
    position: string;
    department: string;
    level: number; // 1: 최상위, 2: 부서장, 3: 팀장, 4: 팀원
    parentId?: string;
    email?: string;
    phone?: string;
}

interface Department {
    id: string;
    name: string;
    members: TeamMember[];
    children?: Department[];
}

export default function TeamPage() {
    const [members, setMembers] = useState<TeamMember[]>([]);
    const [isAddingMember, setIsAddingMember] = useState(false);
    const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
    const [expandedDepts, setExpandedDepts] = useState<Set<string>>(new Set());
    const [editForm, setEditForm] = useState<Partial<TeamMember>>({});
    const [newMember, setNewMember] = useState<Partial<TeamMember>>({
        name: '',
        position: '',
        department: '',
        level: 4,
        email: '',
        phone: ''
    });

    // Load members from localStorage
    useEffect(() => {
        const savedMembers = localStorage.getItem('teamMembers');
        if (savedMembers) {
            setMembers(JSON.parse(savedMembers));
        } else {
            // Default sample data
            const sampleMembers: TeamMember[] = [
                { id: '1', name: '김대표', position: '대표이사', department: '경영진', level: 1 },
                { id: '2', name: '이실장', position: '실장', department: '운영본부', level: 2, parentId: '1' },
                { id: '3', name: '박팀장', position: '팀장', department: '기획팀', level: 3, parentId: '2' },
                { id: '4', name: '최팀장', position: '팀장', department: '마케팅팀', level: 3, parentId: '2' },
                { id: '5', name: '정지원', position: '주임', department: '기획팀', level: 4, parentId: '3' },
                { id: '6', name: '강지원', position: '사원', department: '기획팀', level: 4, parentId: '3' },
            ];
            setMembers(sampleMembers);
            localStorage.setItem('teamMembers', JSON.stringify(sampleMembers));
        }
    }, []);

    // Load edit form when editing member changes
    useEffect(() => {
        if (editingMemberId) {
            const member = members.find(m => m.id === editingMemberId);
            if (member) {
                setEditForm(member);
            }
        }
    }, [editingMemberId, members]);

    const saveMember = () => {
        if (!newMember.name || !newMember.position || !newMember.department) {
            alert('이름, 직책, 부서는 필수 입력 항목입니다.');
            return;
        }

        const member: TeamMember = {
            id: Date.now().toString(),
            name: newMember.name,
            position: newMember.position,
            department: newMember.department,
            level: newMember.level || 4,
            parentId: newMember.parentId,
            email: newMember.email,
            phone: newMember.phone
        };

        const updatedMembers = [...members, member];
        setMembers(updatedMembers);
        localStorage.setItem('teamMembers', JSON.stringify(updatedMembers));
        setIsAddingMember(false);
        setNewMember({ name: '', position: '', department: '', level: 4, email: '', phone: '' });
    };

    const deleteMember = (id: string) => {
        if (!confirm('이 팀원을 삭제하시겠습니까?')) return;
        const updatedMembers = members.filter(m => m.id !== id);
        setMembers(updatedMembers);
        localStorage.setItem('teamMembers', JSON.stringify(updatedMembers));
    };

    const saveEditMember = () => {
        if (!editForm.name || !editForm.position || !editForm.department) {
            alert('이름, 직책, 부서는 필수 입력 항목입니다.');
            return;
        }

        const updatedMembers = members.map(m =>
            m.id === editingMemberId ? { ...m, ...editForm } as TeamMember : m
        );
        setMembers(updatedMembers);
        localStorage.setItem('teamMembers', JSON.stringify(updatedMembers));
        setEditingMemberId(null);
        setEditForm({});
    };

    const toggleDepartment = (deptName: string) => {
        const newExpanded = new Set(expandedDepts);
        if (newExpanded.has(deptName)) {
            newExpanded.delete(deptName);
        } else {
            newExpanded.add(deptName);
        }
        setExpandedDepts(newExpanded);
    };

    // Group members by department
    const departments = members.reduce((acc, member) => {
        if (!acc[member.department]) {
            acc[member.department] = [];
        }
        acc[member.department].push(member);
        return acc;
    }, {} as Record<string, TeamMember[]>);

    // Build organization tree
    const buildOrgTree = () => {
        const topLevel = members.filter(m => m.level === 1);
        const tree: any[] = [];

        const buildNode = (member: TeamMember): any => {
            const children = members.filter(m => m.parentId === member.id).sort((a, b) => a.level - b.level);
            return {
                ...member,
                children: children.map(buildNode)
            };
        };

        topLevel.forEach(member => {
            tree.push(buildNode(member));
        });

        return tree;
    };

    const orgTree = buildOrgTree();

    // Render organization chart node with improved lines
    const renderOrgNode = (node: any, depth: number = 0) => {
        const hasChildren = node.children && node.children.length > 0;
        const childCount = hasChildren ? node.children.length : 0;
        const levelColors = {
            1: 'bg-gradient-to-r from-purple-500 to-purple-600',
            2: 'bg-gradient-to-r from-blue-500 to-blue-600',
            3: 'bg-gradient-to-r from-teal-500 to-teal-600',
            4: 'bg-gradient-to-r from-green-400 to-green-500'
        };

        return (
            <div key={node.id} className="flex flex-col items-center">
                {/* Node Card */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`${levelColors[node.level as keyof typeof levelColors]} text-white rounded-2xl p-4 shadow-lg min-w-[200px] relative z-10`}
                >
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-black opacity-80">{node.department}</span>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                setEditingMemberId(node.id);
                            }}
                            className="p-1 hover:bg-white/20 rounded transition-colors"
                        >
                            <Edit2 size={12} />
                        </button>
                    </div>
                    <h4 className="text-lg font-black mb-1">{node.name}</h4>
                    <p className="text-xs opacity-90">{node.position}</p>
                </motion.div>

                {/* Connection Lines and Children */}
                {hasChildren && (
                    <div className="relative flex flex-col items-center w-full">
                        {/* Vertical line down from parent */}
                        <div className="w-0.5 h-12 bg-gray-400" />

                        {/* Children Container */}
                        <div className="relative flex justify-center" style={{ gap: '80px' }}>
                            {/* Horizontal connecting line (only if multiple children) */}
                            {childCount > 1 && (
                                <div
                                    className="absolute h-0.5 bg-gray-400"
                                    style={{
                                        top: '0px',
                                        left: '100px',
                                        right: '100px',
                                    }}
                                />
                            )}

                            {/* Render each child */}
                            {node.children.map((child: any, index: number) => (
                                <div key={child.id} className="relative flex flex-col items-center">
                                    {/* Vertical line down to child */}
                                    <div className="w-0.5 h-12 bg-gray-400" />

                                    {/* Child node */}
                                    {renderOrgNode(child, depth + 1)}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-background pl-20">
            <main className="p-8">
                <div className="max-w-7xl mx-auto space-y-8">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-4xl font-black tracking-tighter uppercase italic">팀 조직도</h1>
                            <p className="text-muted-foreground mt-2 font-bold">
                                팀원을 관리하고 조직 구조를 시각화하세요
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setIsAddingMember(true)}
                                className="px-6 py-3 bg-primary text-white rounded-2xl font-black text-sm flex items-center gap-2 hover:opacity-90 transition-opacity shadow-lg shadow-primary/20"
                            >
                                <Plus size={18} />
                                팀원 추가
                            </button>
                        </div>
                    </div>

                    {/* Organization Chart */}
                    <div className="bg-card border border-border rounded-3xl p-8 overflow-x-auto">
                        <h2 className="text-xl font-black mb-6 flex items-center gap-2">
                            <Users size={24} className="text-primary" />
                            조직도
                        </h2>
                        <div className="min-w-max py-8">
                            {orgTree.length > 0 ? (
                                <div className="flex justify-center gap-16">
                                    {orgTree.map(node => renderOrgNode(node))}
                                </div>
                            ) : (
                                <div className="text-center py-20 text-muted-foreground">
                                    <Users size={48} className="mx-auto mb-4 opacity-20" />
                                    <p className="font-bold">팀원을 추가하여 조직도를 만들어보세요</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Team Members List */}
                    <div className="bg-card border border-border rounded-3xl overflow-hidden">
                        <div className="p-6 border-b border-border">
                            <h2 className="text-xl font-black">팀원 목록</h2>
                        </div>
                        <div className="divide-y divide-border">
                            {Object.entries(departments).map(([deptName, deptMembers]) => (
                                <div key={deptName}>
                                    <button
                                        onClick={() => toggleDepartment(deptName)}
                                        className="w-full px-6 py-4 flex items-center justify-between hover:bg-muted/20 transition-colors"
                                    >
                                        <div className="flex items-center gap-3">
                                            {expandedDepts.has(deptName) ? (
                                                <ChevronDown size={20} className="text-primary" />
                                            ) : (
                                                <ChevronRight size={20} className="text-muted-foreground" />
                                            )}
                                            <h3 className="text-lg font-black">{deptName}</h3>
                                            <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-black rounded-full">
                                                {deptMembers.length}명
                                            </span>
                                        </div>
                                    </button>
                                    <AnimatePresence>
                                        {expandedDepts.has(deptName) && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                className="overflow-hidden"
                                            >
                                                <div className="px-6 pb-4 space-y-2">
                                                    {deptMembers.map(member => (
                                                        <div
                                                            key={member.id}
                                                            className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl"
                                                        >
                                                            <div>
                                                                <h4 className="font-black">{member.name}</h4>
                                                                <p className="text-sm text-muted-foreground">{member.position}</p>
                                                                {member.email && (
                                                                    <p className="text-xs text-muted-foreground mt-1">{member.email}</p>
                                                                )}
                                                            </div>
                                                            <div className="flex gap-2">
                                                                <button
                                                                    onClick={() => setEditingMemberId(member.id)}
                                                                    className="p-2 hover:bg-muted rounded-lg transition-colors"
                                                                >
                                                                    <Edit2 size={16} className="text-primary" />
                                                                </button>
                                                                <button
                                                                    onClick={() => deleteMember(member.id)}
                                                                    className="p-2 hover:bg-destructive/10 rounded-lg transition-colors"
                                                                >
                                                                    <Trash2 size={16} className="text-destructive" />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>

            {/* Add Member Modal */}
            <AnimatePresence>
                {isAddingMember && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsAddingMember(false)}
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-card border border-border rounded-3xl p-6 z-50 shadow-2xl max-h-[90vh] overflow-y-auto"
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-2xl font-black">팀원 추가</h3>
                                <button
                                    onClick={() => setIsAddingMember(false)}
                                    className="p-2 hover:bg-muted rounded-lg transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-xs font-black text-muted-foreground uppercase tracking-wider mb-2 block">
                                        이름 *
                                    </label>
                                    <input
                                        type="text"
                                        value={newMember.name || ''}
                                        onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                                        className="w-full px-4 py-3 bg-background border border-border rounded-xl font-bold outline-none focus:ring-2 focus:ring-primary/20"
                                        placeholder="홍길동"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-black text-muted-foreground uppercase tracking-wider mb-2 block">
                                        직책 *
                                    </label>
                                    <input
                                        type="text"
                                        value={newMember.position || ''}
                                        onChange={(e) => setNewMember({ ...newMember, position: e.target.value })}
                                        className="w-full px-4 py-3 bg-background border border-border rounded-xl font-bold outline-none focus:ring-2 focus:ring-primary/20"
                                        placeholder="팀장"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-black text-muted-foreground uppercase tracking-wider mb-2 block">
                                        부서 *
                                    </label>
                                    <input
                                        type="text"
                                        value={newMember.department || ''}
                                        onChange={(e) => setNewMember({ ...newMember, department: e.target.value })}
                                        className="w-full px-4 py-3 bg-background border border-border rounded-xl font-bold outline-none focus:ring-2 focus:ring-primary/20"
                                        placeholder="기획팀"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-black text-muted-foreground uppercase tracking-wider mb-2 block">
                                        레벨
                                    </label>
                                    <select
                                        value={newMember.level || 4}
                                        onChange={(e) => setNewMember({ ...newMember, level: parseInt(e.target.value) })}
                                        className="w-full px-4 py-3 bg-background border border-border rounded-xl font-bold outline-none focus:ring-2 focus:ring-primary/20"
                                    >
                                        <option value={1}>1단계 - 최상위 (대표)</option>
                                        <option value={2}>2단계 - 부서장 (실장)</option>
                                        <option value={3}>3단계 - 팀장</option>
                                        <option value={4}>4단계 - 팀원</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-black text-muted-foreground uppercase tracking-wider mb-2 block">
                                        상위 구성원
                                    </label>
                                    <select
                                        value={newMember.parentId || ''}
                                        onChange={(e) => setNewMember({ ...newMember, parentId: e.target.value })}
                                        className="w-full px-4 py-3 bg-background border border-border rounded-xl font-bold outline-none focus:ring-2 focus:ring-primary/20"
                                    >
                                        <option value="">없음</option>
                                        {members.filter(m => m.level < (newMember.level || 4)).map(m => (
                                            <option key={m.id} value={m.id}>
                                                {m.name} ({m.position})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-black text-muted-foreground uppercase tracking-wider mb-2 block">
                                        이메일
                                    </label>
                                    <input
                                        type="email"
                                        value={newMember.email || ''}
                                        onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                                        className="w-full px-4 py-3 bg-background border border-border rounded-xl font-bold outline-none focus:ring-2 focus:ring-primary/20"
                                        placeholder="example@company.com"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-black text-muted-foreground uppercase tracking-wider mb-2 block">
                                        전화번호
                                    </label>
                                    <input
                                        type="tel"
                                        value={newMember.phone || ''}
                                        onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
                                        className="w-full px-4 py-3 bg-background border border-border rounded-xl font-bold outline-none focus:ring-2 focus:ring-primary/20"
                                        placeholder="010-1234-5678"
                                    />
                                </div>
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button
                                    onClick={() => setIsAddingMember(false)}
                                    className="flex-1 px-4 py-3 bg-muted text-foreground rounded-xl font-black hover:opacity-90 transition-opacity"
                                >
                                    취소
                                </button>
                                <button
                                    onClick={saveMember}
                                    className="flex-1 px-4 py-3 bg-primary text-white rounded-xl font-black hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                                >
                                    <Save size={18} />
                                    저장
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Edit Member Modal */}
            <AnimatePresence>
                {editingMemberId && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => {
                                setEditingMemberId(null);
                                setEditForm({});
                            }}
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-card border border-border rounded-3xl p-6 z-50 shadow-2xl max-h-[90vh] overflow-y-auto"
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-2xl font-black">팀원 수정</h3>
                                <button
                                    onClick={() => {
                                        setEditingMemberId(null);
                                        setEditForm({});
                                    }}
                                    className="p-2 hover:bg-muted rounded-lg transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-xs font-black text-muted-foreground uppercase tracking-wider mb-2 block">
                                        이름 *
                                    </label>
                                    <input
                                        type="text"
                                        value={editForm.name || ''}
                                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                        className="w-full px-4 py-3 bg-background border border-border rounded-xl font-bold outline-none focus:ring-2 focus:ring-primary/20"
                                        placeholder="홍길동"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-black text-muted-foreground uppercase tracking-wider mb-2 block">
                                        직책 *
                                    </label>
                                    <input
                                        type="text"
                                        value={editForm.position || ''}
                                        onChange={(e) => setEditForm({ ...editForm, position: e.target.value })}
                                        className="w-full px-4 py-3 bg-background border border-border rounded-xl font-bold outline-none focus:ring-2 focus:ring-primary/20"
                                        placeholder="팀장"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-black text-muted-foreground uppercase tracking-wider mb-2 block">
                                        부서 *
                                    </label>
                                    <input
                                        type="text"
                                        value={editForm.department || ''}
                                        onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                                        className="w-full px-4 py-3 bg-background border border-border rounded-xl font-bold outline-none focus:ring-2 focus:ring-primary/20"
                                        placeholder="기획팀"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-black text-muted-foreground uppercase tracking-wider mb-2 block">
                                        레벨
                                    </label>
                                    <select
                                        value={editForm.level || 4}
                                        onChange={(e) => setEditForm({ ...editForm, level: parseInt(e.target.value) })}
                                        className="w-full px-4 py-3 bg-background border border-border rounded-xl font-bold outline-none focus:ring-2 focus:ring-primary/20"
                                    >
                                        <option value={1}>1단계 - 최상위 (대표)</option>
                                        <option value={2}>2단계 - 부서장 (실장)</option>
                                        <option value={3}>3단계 - 팀장</option>
                                        <option value={4}>4단계 - 팀원</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-black text-muted-foreground uppercase tracking-wider mb-2 block">
                                        상위 구성원
                                    </label>
                                    <select
                                        value={editForm.parentId || ''}
                                        onChange={(e) => setEditForm({ ...editForm, parentId: e.target.value })}
                                        className="w-full px-4 py-3 bg-background border border-border rounded-xl font-bold outline-none focus:ring-2 focus:ring-primary/20"
                                    >
                                        <option value="">없음</option>
                                        {members.filter(m => m.id !== editingMemberId && m.level < (editForm.level || 4)).map(m => (
                                            <option key={m.id} value={m.id}>
                                                {m.name} ({m.position})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-black text-muted-foreground uppercase tracking-wider mb-2 block">
                                        이메일
                                    </label>
                                    <input
                                        type="email"
                                        value={editForm.email || ''}
                                        onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                                        className="w-full px-4 py-3 bg-background border border-border rounded-xl font-bold outline-none focus:ring-2 focus:ring-primary/20"
                                        placeholder="example@company.com"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-black text-muted-foreground uppercase tracking-wider mb-2 block">
                                        전화번호
                                    </label>
                                    <input
                                        type="tel"
                                        value={editForm.phone || ''}
                                        onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                                        className="w-full px-4 py-3 bg-background border border-border rounded-xl font-bold outline-none focus:ring-2 focus:ring-primary/20"
                                        placeholder="010-1234-5678"
                                    />
                                </div>
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button
                                    onClick={() => {
                                        setEditingMemberId(null);
                                        setEditForm({});
                                    }}
                                    className="flex-1 px-4 py-3 bg-muted text-foreground rounded-xl font-black hover:opacity-90 transition-opacity"
                                >
                                    취소
                                </button>
                                <button
                                    onClick={saveEditMember}
                                    className="flex-1 px-4 py-3 bg-primary text-white rounded-xl font-black hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                                >
                                    <Save size={18} />
                                    저장
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}
