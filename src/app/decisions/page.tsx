'use client';

import React, { useState, useEffect } from 'react';
import { Search, ChevronDown, ChevronRight, Calendar, User, AlertCircle, CheckCircle2, Clock, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

interface SubTask {
    id: string;
    title: string;
    status: string;
    assignees?: string[];
    requester?: string;
    startDate?: string;
    endDate?: string;
    priority?: string;
    progress?: number;
}

interface EventTask {
    eventId: string;
    eventName: string;
    tasks: SubTask[];
}

type TaskFilter = 'my' | 'requested' | 'all';

const statusColors: Record<string, string> = {
    '요청': 'bg-blue-500',
    '진행': 'bg-green-500',
    '완료': 'bg-gray-500',
    '보류': 'bg-yellow-500',
    '피드백': 'bg-orange-500',
};

const priorityColors: Record<string, string> = {
    '긴급': 'text-rose-500',
    '높음': 'text-orange-500',
    '보통': 'text-blue-500',
    '낮음': 'text-gray-500',
};

export default function DecisionsPage() {
    const { user } = useAuth();
    const [eventTasks, setEventTasks] = useState<EventTask[]>([]);
    const [filteredTasks, setFilteredTasks] = useState<EventTask[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [taskFilter, setTaskFilter] = useState<TaskFilter>('all');
    const [statusFilters, setStatusFilters] = useState<string[]>([]);
    const [priorityFilters, setPriorityFilters] = useState<string[]>([]);
    const [expandedProjects, setExpandedProjects] = useState<Set<string>>(new Set());

    // Date filters
    const [startDateFilter, setStartDateFilter] = useState<'전체' | '지연' | '오늘' | '이번 주' | '이번 달' | '미정'>('전체');
    const [endDateFilter, setEndDateFilter] = useState<'전체' | '지연' | '오늘' | '이번 주' | '이번 달' | '미정'>('전체');



    // Load all tasks from all events
    useEffect(() => {
        const loadAllTasks = () => {
            const savedEvents = localStorage.getItem('planningEvents');

            if (!savedEvents) {
                setEventTasks([]);
                return;
            }

            const events = JSON.parse(savedEvents);
            const allEventTasks: EventTask[] = [];

            events.forEach((event: any) => {
                const workPlanData = localStorage.getItem(`workPlan_${event.id}`);

                if (workPlanData) {
                    const stages = JSON.parse(workPlanData);
                    const tasks: SubTask[] = [];

                    // Extract tasks from all stages
                    if (Array.isArray(stages)) {
                        stages.forEach((stage: any) => {
                            if (stage.subtasks && Array.isArray(stage.subtasks)) {
                                tasks.push(...stage.subtasks);
                            }
                        });
                    }

                    if (tasks.length > 0) {
                        allEventTasks.push({
                            eventId: event.id,
                            eventName: event.name,
                            tasks,
                        });
                    }
                }
            });

            setEventTasks(allEventTasks);
            // Expand all projects by default
            setExpandedProjects(new Set(allEventTasks.map(et => et.eventId)));
        };

        loadAllTasks();

        // Listen for workplan updates
        const handleWorkPlanUpdate = () => {
            loadAllTasks();
        };

        window.addEventListener('workPlanUpdated', handleWorkPlanUpdate);
        return () => window.removeEventListener('workPlanUpdated', handleWorkPlanUpdate);
    }, []);

    // Apply filters
    useEffect(() => {
        let filtered = eventTasks.map(eventTask => {
            let tasks = eventTask.tasks;

            // Filter by task ownership
            if (taskFilter === 'my') {
                tasks = tasks.filter(task => task.assignees?.includes(user?.role || ''));
            } else if (taskFilter === 'requested') {
                tasks = tasks.filter(task => task.requester === user?.role);
            }

            // Filter by status
            if (statusFilters.length > 0) {
                tasks = tasks.filter(task => statusFilters.includes(task.status));
            }

            // Filter by priority
            if (priorityFilters.length > 0) {
                tasks = tasks.filter(task => task.priority && priorityFilters.includes(task.priority));
            }

            // Filter by search query
            if (searchQuery) {
                tasks = tasks.filter(task =>
                    task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    task.assignees?.some(a => a.toLowerCase().includes(searchQuery.toLowerCase()))
                );
            }

            // Date filters
            tasks = tasks.filter(task => {
                const matchesStart = matchesDateFilter(task.startDate, startDateFilter);
                const matchesEnd = matchesDateFilter(task.endDate, endDateFilter);
                return matchesStart && matchesEnd;
            });



            return {
                ...eventTask,
                tasks,
            };
        }).filter(eventTask => eventTask.tasks.length > 0);

        setFilteredTasks(filtered);
    }, [eventTasks, taskFilter, statusFilters, priorityFilters, searchQuery, startDateFilter, endDateFilter, user]);

    // Date filtering logic
    const matchesDateFilter = (date: string | undefined, filterType: typeof startDateFilter | typeof endDateFilter) => {
        if (filterType === '전체') return true;
        if (filterType === '미정') return !date;
        if (!date) return false;

        const taskDate = new Date(date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (filterType === '지연') {
            return taskDate < today;
        } else if (filterType === '오늘') {
            return taskDate.toDateString() === today.toDateString();
        } else if (filterType === '이번 주') {
            const weekStart = new Date(today);
            weekStart.setDate(today.getDate() - today.getDay());
            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekStart.getDate() + 6);
            return taskDate >= weekStart && taskDate <= weekEnd;
        } else if (filterType === '이번 달') {
            return taskDate.getMonth() === today.getMonth() && taskDate.getFullYear() === today.getFullYear();
        }
        return true;
    };



    const toggleProject = (eventId: string) => {
        const newExpanded = new Set(expandedProjects);
        if (newExpanded.has(eventId)) {
            newExpanded.delete(eventId);
        } else {
            newExpanded.add(eventId);
        }
        setExpandedProjects(newExpanded);
    };

    const toggleStatusFilter = (status: string) => {
        setStatusFilters(prev =>
            prev.includes(status) ? prev.filter(s => s !== status) : [...prev, status]
        );
    };

    const togglePriorityFilter = (priority: string) => {
        setPriorityFilters(prev =>
            prev.includes(priority) ? prev.filter(p => p !== priority) : [...prev, priority]
        );
    };

    const totalTasks = filteredTasks.reduce((sum, et) => sum + et.tasks.length, 0);

    return (
        <div className="min-h-screen bg-background pl-20">
            <div className="flex">
                {/* Left Sidebar - Filters */}
                <aside className="w-64 border-r border-border bg-card p-6 space-y-8 fixed left-20 top-0 h-screen overflow-y-auto custom-scrollbar">
                    <div>
                        <h3 className="text-sm font-black text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
                            <div className="w-1 h-4 bg-primary rounded-full" />
                            업무 구분
                        </h3>
                        <div className="space-y-2">
                            {[
                                { id: 'my', label: '내 업무' },
                                { id: 'requested', label: '요청한 업무' },
                                { id: 'all', label: '전체' },
                            ].map(option => (
                                <label key={option.id} className="flex items-center gap-3 cursor-pointer group">
                                    <input
                                        type="radio"
                                        name="taskFilter"
                                        checked={taskFilter === option.id}
                                        onChange={() => setTaskFilter(option.id as TaskFilter)}
                                        className="w-4 h-4 text-primary focus:ring-primary/20"
                                    />
                                    <span className="text-sm font-bold group-hover:text-primary transition-colors">
                                        {option.label}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm font-black text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
                            <div className="w-1 h-4 bg-primary rounded-full" />
                            상태
                        </h3>
                        <div className="space-y-2">
                            {['요청', '진행', '완료', '보류', '피드백'].map(status => (
                                <label key={status} className="flex items-center gap-3 cursor-pointer group">
                                    <input
                                        type="checkbox"
                                        checked={statusFilters.includes(status)}
                                        onChange={() => toggleStatusFilter(status)}
                                        className="w-4 h-4 rounded text-primary focus:ring-primary/20"
                                    />
                                    <div className="flex items-center gap-2">
                                        <div className={`w-2 h-2 rounded-full ${statusColors[status]}`} />
                                        <span className="text-sm font-bold group-hover:text-primary transition-colors">
                                            {status}
                                        </span>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm font-black text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
                            <div className="w-1 h-4 bg-primary rounded-full" />
                            우선순위
                        </h3>
                        <div className="space-y-2">
                            {['긴급', '높음', '보통', '낮음'].map(priority => (
                                <label key={priority} className="flex items-center gap-3 cursor-pointer group">
                                    <input
                                        type="checkbox"
                                        checked={priorityFilters.includes(priority)}
                                        onChange={() => togglePriorityFilter(priority)}
                                        className="w-4 h-4 rounded text-primary focus:ring-primary/20"
                                    />
                                    <span className={`text-sm font-bold group-hover:text-primary transition-colors ${priorityColors[priority]}`}>
                                        {priority}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm font-black text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
                            <div className="w-1 h-4 bg-primary rounded-full" />
                            시작일
                        </h3>
                        <div className="space-y-2">
                            {(['전체', '지연', '오늘', '이번 주', '이번 달', '미정'] as const).map(option => (
                                <label key={option} className="flex items-center gap-3 cursor-pointer group">
                                    <input
                                        type="radio"
                                        name="startDateFilter"
                                        checked={startDateFilter === option}
                                        onChange={() => setStartDateFilter(option)}
                                        className="w-4 h-4 text-primary focus:ring-primary/20"
                                    />
                                    <span className="text-sm font-bold group-hover:text-primary transition-colors">
                                        {option}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm font-black text-muted-foreground uppercase tracking-widest mb-4 flex items-center gap-2">
                            <div className="w-1 h-4 bg-primary rounded-full" />
                            마감일
                        </h3>
                        <div className="space-y-2">
                            {(['전체', '지연', '오늘', '이번 주', '이번 달', '미정'] as const).map(option => (
                                <label key={option} className="flex items-center gap-3 cursor-pointer group">
                                    <input
                                        type="radio"
                                        name="endDateFilter"
                                        checked={endDateFilter === option}
                                        onChange={() => setEndDateFilter(option)}
                                        className="w-4 h-4 text-primary focus:ring-primary/20"
                                    />
                                    <span className="text-sm font-bold group-hover:text-primary transition-colors">
                                        {option}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex-1 ml-64 p-8">
                    <div className="max-w-7xl mx-auto space-y-6">
                        {/* Header */}
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-4xl font-black tracking-tighter uppercase italic">전체 업무</h1>
                                <p className="text-muted-foreground mt-2 font-bold">
                                    참여 중인 모든 프로젝트의 업무를 한눈에 확인하세요
                                </p>
                            </div>
                            <div className="px-6 py-3 bg-secondary rounded-2xl border border-primary/10">
                                <span className="text-xs font-black text-muted-foreground uppercase tracking-widest">총 업무</span>
                                <p className="text-3xl font-black text-primary mt-1">{totalTasks}</p>
                            </div>
                        </div>

                        {/* Search Bar */}
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                            <input
                                type="text"
                                placeholder="업무명 또는 담당자로 검색하세요..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-12 pr-4 py-4 bg-card border border-border rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                            />
                        </div>



                        {/* Tasks Table */}
                        <div className="space-y-4">
                            {filteredTasks.length === 0 ? (
                                <div className="bg-card border border-border rounded-3xl p-20 text-center">
                                    <AlertCircle size={48} className="mx-auto text-muted-foreground/30 mb-4" />
                                    <p className="text-lg font-black text-muted-foreground/50 italic">
                                        조건에 맞는 업무가 없습니다
                                    </p>
                                </div>
                            ) : (
                                filteredTasks.map(eventTask => (
                                    <div key={eventTask.eventId} className="bg-card border border-border rounded-3xl overflow-hidden shadow-sm">
                                        {/* Project Header */}
                                        <button
                                            onClick={() => toggleProject(eventTask.eventId)}
                                            className="w-full px-6 py-4 bg-muted/30 flex items-center justify-between hover:bg-muted/50 transition-colors"
                                        >
                                            <div className="flex items-center gap-3">
                                                {expandedProjects.has(eventTask.eventId) ? (
                                                    <ChevronDown size={20} className="text-primary" />
                                                ) : (
                                                    <ChevronRight size={20} className="text-muted-foreground" />
                                                )}
                                                <h3 className="text-lg font-black">{eventTask.eventName}</h3>
                                                <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-black rounded-full">
                                                    {eventTask.tasks.length}개 업무
                                                </span>
                                            </div>
                                            <Link
                                                href={`/events/${encodeURIComponent(eventTask.eventId)}`}
                                                onClick={(e) => e.stopPropagation()}
                                                className="px-4 py-2 bg-secondary hover:bg-primary hover:text-white text-primary text-xs font-black rounded-xl transition-all"
                                            >
                                                프로젝트 보기
                                            </Link>
                                        </button>

                                        {/* Tasks List */}
                                        <AnimatePresence>
                                            {expandedProjects.has(eventTask.eventId) && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: 'auto', opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{ duration: 0.2 }}
                                                    className="overflow-hidden"
                                                >
                                                    <div className="overflow-x-auto">
                                                        <table className="w-full">
                                                            <thead>
                                                                <tr className="border-b border-border bg-muted/20">
                                                                    <th className="px-6 py-3 text-left text-[10px] font-black text-muted-foreground uppercase tracking-widest">업무명</th>
                                                                    <th className="px-6 py-3 text-left text-[10px] font-black text-muted-foreground uppercase tracking-widest">번호</th>
                                                                    <th className="px-6 py-3 text-left text-[10px] font-black text-muted-foreground uppercase tracking-widest">상태</th>
                                                                    <th className="px-6 py-3 text-left text-[10px] font-black text-muted-foreground uppercase tracking-widest">담당자</th>
                                                                    <th className="px-6 py-3 text-left text-[10px] font-black text-muted-foreground uppercase tracking-widest">마감일</th>
                                                                    <th className="px-6 py-3 text-left text-[10px] font-black text-muted-foreground uppercase tracking-widest">진척도</th>
                                                                    <th className="px-6 py-3 text-left text-[10px] font-black text-muted-foreground uppercase tracking-widest">요청자</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody className="divide-y divide-border">
                                                                {eventTask.tasks.map(task => (
                                                                    <tr key={task.id} className="hover:bg-muted/20 transition-colors group">
                                                                        <td className="px-6 py-4">
                                                                            <Link
                                                                                href={`/events/${encodeURIComponent(eventTask.eventId)}?tab=plan&taskId=${task.id}`}
                                                                                className="flex items-center gap-2 hover:text-primary transition-colors"
                                                                            >
                                                                                {task.priority === '긴급' && <Zap size={14} className="text-rose-500" />}
                                                                                <span className="font-bold text-sm">{task.title || '제목 없음'}</span>
                                                                            </Link>
                                                                        </td>
                                                                        <td className="px-6 py-4">
                                                                            <span className="text-xs font-bold text-muted-foreground">{task.id.slice(-4)}</span>
                                                                        </td>
                                                                        <td className="px-6 py-4">
                                                                            <span className={`px-3 py-1 ${statusColors[task.status] || 'bg-gray-500'} text-white text-xs font-black rounded-full`}>
                                                                                {task.status}
                                                                            </span>
                                                                        </td>
                                                                        <td className="px-6 py-4">
                                                                            <div className="flex flex-wrap gap-1">
                                                                                {task.assignees && task.assignees.length > 0 ? (
                                                                                    task.assignees.map(assignee => (
                                                                                        <span key={assignee} className="px-2 py-0.5 bg-primary/10 text-primary text-[10px] font-black rounded-md">
                                                                                            {assignee}
                                                                                        </span>
                                                                                    ))
                                                                                ) : (
                                                                                    <span className="text-xs text-muted-foreground/40">-</span>
                                                                                )}
                                                                            </div>
                                                                        </td>
                                                                        <td className="px-6 py-4">
                                                                            {task.endDate ? (
                                                                                <div className="flex items-center gap-2 text-xs font-bold text-rose-500">
                                                                                    <Calendar size={12} />
                                                                                    {task.endDate}
                                                                                </div>
                                                                            ) : (
                                                                                <span className="text-xs text-muted-foreground/40">-</span>
                                                                            )}
                                                                        </td>
                                                                        <td className="px-6 py-4">
                                                                            <div className="flex items-center gap-2">
                                                                                <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                                                                                    <div
                                                                                        className="h-full bg-primary transition-all"
                                                                                        style={{ width: `${task.progress || 0}%` }}
                                                                                    />
                                                                                </div>
                                                                                <span className="text-xs font-black text-muted-foreground min-w-[32px]">
                                                                                    {task.progress || 0}%
                                                                                </span>
                                                                            </div>
                                                                        </td>
                                                                        <td className="px-6 py-4">
                                                                            <span className="text-xs font-bold text-muted-foreground">
                                                                                {task.requester || '-'}
                                                                            </span>
                                                                        </td>
                                                                    </tr>
                                                                ))}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
