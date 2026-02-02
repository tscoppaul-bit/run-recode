'use client';

import React, { useState, useEffect } from 'react';
import { Search, ChevronDown, ChevronRight, Calendar, User, Filter } from 'lucide-react';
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
type ViewMode = 'month' | 'week';

const statusColors: Record<string, string> = {
    '요청': 'bg-blue-500',
    '진행': 'bg-green-500',
    '완료': 'bg-gray-500',
    '보류': 'bg-yellow-500',
    '피드백': 'bg-orange-500',
};

export default function MeetingsPage() {
    const { user } = useAuth();
    const [eventTasks, setEventTasks] = useState<EventTask[]>([]);
    const [filteredTasks, setFilteredTasks] = useState<EventTask[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [taskFilter, setTaskFilter] = useState<TaskFilter>('all');
    const [statusFilters, setStatusFilters] = useState<string[]>([]);
    const [priorityFilters, setPriorityFilters] = useState<string[]>([]);
    const [expandedProjects, setExpandedProjects] = useState<Set<string>>(new Set());
    const [viewMode, setViewMode] = useState<ViewMode>('month');
    const [timelineStart, setTimelineStart] = useState<Date>(new Date());
    const [timelineEnd, setTimelineEnd] = useState<Date>(new Date());
    const taskListRef = React.useRef<HTMLDivElement>(null);
    const timelineRef = React.useRef<HTMLDivElement>(null);

    // Date filters
    const [startDateFilter, setStartDateFilter] = useState<'전체' | '지연' | '오늘' | '이번 주' | '이번 달' | '미정'>('전체');
    const [endDateFilter, setEndDateFilter] = useState<'전체' | '지연' | '오늘' | '이번 주' | '이번 달' | '미정'>('전체');



    // Sync scroll between task list and timeline
    const handleTaskListScroll = (e: React.UIEvent<HTMLDivElement>) => {
        if (timelineRef.current) {
            timelineRef.current.scrollTop = e.currentTarget.scrollTop;
        }
    };

    const handleTimelineScroll = (e: React.UIEvent<HTMLDivElement>) => {
        if (taskListRef.current) {
            taskListRef.current.scrollTop = e.currentTarget.scrollTop;
        }
    };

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
            setExpandedProjects(new Set(allEventTasks.map(et => et.eventId)));
        };

        loadAllTasks();

        const handleWorkPlanUpdate = () => {
            loadAllTasks();
        };

        window.addEventListener('workPlanUpdated', handleWorkPlanUpdate);
        return () => window.removeEventListener('workPlanUpdated', handleWorkPlanUpdate);
    }, []);

    // Calculate timeline range based on tasks
    useEffect(() => {
        const allTasks = eventTasks.flatMap(et => et.tasks);
        const tasksWithDates = allTasks.filter(t => t.startDate || t.endDate);

        if (tasksWithDates.length > 0) {
            const dates = tasksWithDates.flatMap(t => [t.startDate, t.endDate].filter(Boolean) as string[]);
            const sortedDates = dates.map(d => new Date(d)).sort((a, b) => a.getTime() - b.getTime());

            if (sortedDates.length > 0) {
                const start = new Date(sortedDates[0]);
                const end = new Date(sortedDates[sortedDates.length - 1]);

                // Add padding
                start.setDate(start.getDate() - 7);
                end.setDate(end.getDate() + 14);

                setTimelineStart(start);
                setTimelineEnd(end);
            }
        } else {
            // Default to current month
            const now = new Date();
            const start = new Date(now.getFullYear(), now.getMonth(), 1);
            const end = new Date(now.getFullYear(), now.getMonth() + 2, 0);
            setTimelineStart(start);
            setTimelineEnd(end);
        }
    }, [eventTasks]);

    // Apply filters
    useEffect(() => {
        let filtered = eventTasks.map(eventTask => {
            let tasks = eventTask.tasks;

            if (taskFilter === 'my') {
                tasks = tasks.filter(task => task.assignees?.includes(user?.role || ''));
            } else if (taskFilter === 'requested') {
                tasks = tasks.filter(task => task.requester === user?.role);
            }

            if (statusFilters.length > 0) {
                tasks = tasks.filter(task => statusFilters.includes(task.status));
            }

            if (priorityFilters.length > 0) {
                tasks = tasks.filter(task => task.priority && priorityFilters.includes(task.priority));
            }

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

    // Generate timeline dates
    const generateTimelineDates = () => {
        const dates: Date[] = [];
        const current = new Date(timelineStart);

        while (current <= timelineEnd) {
            dates.push(new Date(current));
            current.setDate(current.getDate() + 1);
        }

        return dates;
    };

    const timelineDates = generateTimelineDates();
    const totalDays = timelineDates.length;
    const dayWidth = 40; // pixels per day

    // Calculate task position and width
    const getTaskPosition = (task: SubTask) => {
        if (!task.startDate || !task.endDate) return null;

        const start = new Date(task.startDate);
        const end = new Date(task.endDate);

        const startOffset = Math.max(0, Math.floor((start.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24)));
        const duration = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1);

        return {
            left: startOffset * dayWidth,
            width: duration * dayWidth,
        };
    };

    // Get today's position
    const getTodayPosition = () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const offset = Math.floor((today.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24));
        return offset * dayWidth;
    };

    const todayPosition = getTodayPosition();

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
                                    <span className="text-sm font-bold group-hover:text-primary transition-colors">
                                        {priority}
                                    </span>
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
                                    <span className="text-sm font-bold group-hover:text-primary transition-colors">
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
                    <div className="space-y-6">
                        {/* Header */}
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-4xl font-black tracking-tighter uppercase italic">업무 일정</h1>
                                <p className="text-muted-foreground mt-2 font-bold">
                                    간트차트로 모든 업무 일정을 한눈에 확인하세요
                                </p>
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





                        {/* Gantt Chart */}
                        <div className="bg-card border border-border rounded-3xl overflow-hidden">
                            {/* Header Row */}
                            <div className="flex border-b border-border bg-muted/30">
                                <div className="w-96 flex-shrink-0 px-6 py-4 border-r border-border">
                                    <h3 className="text-xs font-black text-muted-foreground uppercase tracking-widest">업무 목록</h3>
                                </div>
                                <div className="flex-1 px-6 py-4 overflow-hidden">
                                    <h3 className="text-xs font-black text-muted-foreground uppercase tracking-widest">타임라인</h3>
                                </div>
                            </div>

                            {/* Content Area - Relative Container */}
                            <div className="relative" style={{ height: '600px' }}>
                                {/* Task List Column - Absolute Positioned */}
                                <div
                                    ref={taskListRef}
                                    onScroll={handleTaskListScroll}
                                    className="absolute left-0 top-0 w-96 h-full border-r border-border overflow-y-auto overflow-x-hidden bg-card z-10"
                                    style={{ scrollbarGutter: 'stable' }}
                                >
                                    {filteredTasks.map(eventTask => (
                                        <div key={eventTask.eventId}>
                                            {/* Project Header */}
                                            <button
                                                onClick={() => toggleProject(eventTask.eventId)}
                                                className="w-full px-6 py-3 bg-gradient-to-r from-primary/20 to-primary/5 flex items-center gap-3 hover:from-primary/30 hover:to-primary/10 transition-all border-b-2 border-border shadow-sm"
                                                style={{ height: '48px' }}
                                            >
                                                {expandedProjects.has(eventTask.eventId) ? (
                                                    <ChevronDown size={16} className="text-primary" />
                                                ) : (
                                                    <ChevronRight size={16} className="text-muted-foreground" />
                                                )}
                                                <span className="text-sm font-black truncate">{eventTask.eventName}</span>
                                                <span className="ml-auto text-xs font-black text-primary flex-shrink-0 bg-primary/10 px-2 py-0.5 rounded-full">
                                                    {eventTask.tasks.length}
                                                </span>
                                            </button>

                                            {/* Task Items */}
                                            <AnimatePresence>
                                                {expandedProjects.has(eventTask.eventId) && (
                                                    <motion.div
                                                        initial={{ height: 0, opacity: 0 }}
                                                        animate={{ height: 'auto', opacity: 1 }}
                                                        exit={{ height: 0, opacity: 0 }}
                                                        transition={{ duration: 0.2 }}
                                                    >
                                                        {eventTask.tasks.map(task => (
                                                            <Link
                                                                key={task.id}
                                                                href={`/events/${encodeURIComponent(eventTask.eventId)}?tab=plan`}
                                                                className="block px-6 py-3 border-b border-border hover:bg-muted/10 transition-colors"
                                                                style={{ height: '76px' }}
                                                            >
                                                                <div className="space-y-1 h-full flex flex-col justify-center">
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="text-sm font-bold truncate">{task.title || '제목 없음'}</span>
                                                                    </div>
                                                                    <div className="flex items-center gap-2 text-xs flex-wrap">
                                                                        <span className={`px-2 py-0.5 ${statusColors[task.status] || 'bg-gray-500'} text-white rounded-full font-black text-[10px]`}>
                                                                            {task.status}
                                                                        </span>
                                                                        {task.assignees && task.assignees.length > 0 && (
                                                                            <span className="text-muted-foreground font-bold truncate">
                                                                                {task.assignees.join(', ')}
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                    {(task.startDate || task.endDate) && (
                                                                        <div className="text-[10px] text-muted-foreground font-bold">
                                                                            {task.startDate || '-'} ~ {task.endDate || '-'}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </Link>
                                                        ))}
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    ))}
                                </div>

                                {/* Timeline Column - Absolute Positioned with Scroll */}
                                <div
                                    ref={timelineRef}
                                    onScroll={handleTimelineScroll}
                                    className="absolute left-96 top-0 right-0 h-full overflow-auto"
                                >
                                    <div style={{ width: `${totalDays * dayWidth}px`, minHeight: '100%' }}>
                                        {/* Date Headers - Sticky */}
                                        <div className="sticky top-0 bg-card border-b-2 border-border z-20">
                                            <div className="flex">
                                                {timelineDates.map((date, index) => {
                                                    const isFirstOfMonth = date.getDate() === 1;
                                                    const isMonday = date.getDay() === 1;
                                                    const prevDate = index > 0 ? timelineDates[index - 1] : null;
                                                    const isNewMonth = !prevDate || prevDate.getMonth() !== date.getMonth();

                                                    return (
                                                        <div
                                                            key={index}
                                                            className={`flex-shrink-0 px-1 py-2 text-center ${isNewMonth ? 'border-l-2 border-l-primary bg-primary/10' : 'border-r border-border'
                                                                }`}
                                                            style={{ width: `${dayWidth}px` }}
                                                        >
                                                            {isFirstOfMonth && (
                                                                <div className="text-xs font-black text-primary mb-0.5">
                                                                    {date.getMonth() + 1}월
                                                                </div>
                                                            )}
                                                            <div className={`text-[10px] font-bold ${isMonday ? 'text-foreground' : 'text-muted-foreground'
                                                                }`}>
                                                                {date.getDate()}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* Timeline Bars Container */}
                                        <div className="relative">
                                            {/* Month Separators */}
                                            {timelineDates.map((date, index) => {
                                                const isFirstOfMonth = date.getDate() === 1;
                                                if (!isFirstOfMonth) return null;

                                                return (
                                                    <div
                                                        key={`month-sep-${index}`}
                                                        className="absolute top-0 bottom-0 w-0.5 bg-primary/30 pointer-events-none"
                                                        style={{ left: `${index * dayWidth}px`, zIndex: 5 }}
                                                    />
                                                );
                                            })}

                                            {/* Today Indicator */}
                                            {todayPosition >= 0 && todayPosition <= totalDays * dayWidth && (
                                                <div
                                                    className="absolute top-0 bottom-0 w-0.5 bg-rose-500 z-10 pointer-events-none"
                                                    style={{ left: `${todayPosition}px` }}
                                                >
                                                    <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-2 h-2 bg-rose-500 rounded-full" />
                                                </div>
                                            )}

                                            {/* Task Bars */}
                                            {filteredTasks.map((eventTask, eventIndex) => (
                                                <div key={eventTask.eventId}>
                                                    {/* Project Header Row */}
                                                    <div
                                                        className={`border-b-2 border-border ${eventIndex % 2 === 0 ? 'bg-muted/30' : 'bg-muted/10'
                                                            }`}
                                                        style={{ height: '48px', width: `${totalDays * dayWidth}px` }}
                                                    />

                                                    {/* Task Rows */}
                                                    {expandedProjects.has(eventTask.eventId) && eventTask.tasks.map((task) => {
                                                        const position = getTaskPosition(task);

                                                        return (
                                                            <div
                                                                key={task.id}
                                                                className={`relative border-b border-border ${eventIndex % 2 === 0 ? 'bg-muted/5' : 'bg-transparent'
                                                                    }`}
                                                                style={{ height: '76px', width: `${totalDays * dayWidth}px` }}
                                                            >
                                                                {position && (
                                                                    <Link
                                                                        href={`/events/${encodeURIComponent(eventTask.eventId)}?tab=plan`}
                                                                        className="absolute top-1/2 -translate-y-1/2 h-8 rounded-lg shadow-sm hover:shadow-md transition-all group cursor-pointer"
                                                                        style={{
                                                                            left: `${position.left}px`,
                                                                            width: `${position.width}px`,
                                                                            backgroundColor: statusColors[task.status] || '#6b7280',
                                                                        }}
                                                                    >
                                                                        <div className="h-full flex items-center px-3 gap-2">
                                                                            <div className="flex-1 min-w-0">
                                                                                <div className="h-2 bg-white/30 rounded-full overflow-hidden">
                                                                                    <div
                                                                                        className="h-full bg-white/50 transition-all"
                                                                                        style={{ width: `${task.progress || 0}%` }}
                                                                                    />
                                                                                </div>
                                                                            </div>
                                                                            <span className="text-xs font-black text-white whitespace-nowrap">
                                                                                {task.progress || 0}%
                                                                            </span>
                                                                        </div>
                                                                    </Link>
                                                                )}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
