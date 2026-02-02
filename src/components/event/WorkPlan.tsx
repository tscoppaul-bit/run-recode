'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    CheckCircle2, Circle, Clock, AlertCircle, ChevronRight, MoreHorizontal,
    PauseCircle, MessageSquare, Edit3, History, X, HelpCircle, ArrowRight,
    Paperclip, Download, User, Calendar, Flag, BarChart3, Layout, MessageCircle,
    Bell, CheckSquare
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/lib/auth';
import { useSearchParams } from 'next/navigation';

const dateInputStyles = `
  .custom-date-input::-webkit-calendar-picker-indicator {
    cursor: pointer;
    border-radius: 4px;
    padding: 2px;
  }
  .dark .invert-calendar-icon::-webkit-calendar-picker-indicator {
    filter: invert(1);
  }
`;

interface Comment {
    id: string;
    content: string;
    author: UserRole;
    timestamp: string;
}

interface LogItem {
    id: string;
    date: string;
    title: string;
    description: string;
    from: UserRole;
    requester?: string;
    status?: string;
    assignees?: string[];
    startDate?: string;
    endDate?: string;
    priority?: '낮음' | '보통' | '높음' | '긴급';
    progress?: number;
    attachments?: { name: string, size: string, type: string, dataUrl?: string, uploadedBy: UserRole }[];
    comments?: Comment[];
}

interface FeedbackItem {
    id: string;
    title: string;
    from: UserRole;
    target: UserRole;
    question: string;
    answer: string;
    date: string;
}

interface SubTask {
    id: string;
    title: string;
    status: '요청' | '진행' | '피드백' | '완료' | '보류' | string;
    assignees?: string[];
    requester?: string;
    startDate?: string;
    endDate?: string;
    priority?: '낮음' | '보통' | '높음' | '긴급';
    progress?: number;
    requestDetail?: string;
    history: LogItem[];
    meetingNotes: LogItem[];
    feedback?: FeedbackItem[];
}

interface Stage {
    id: string;
    label: string;
    subtasks: SubTask[];
}

const defaultStages: Stage[] = [
    {
        id: 'planning',
        label: '기획 단계',
        subtasks: [
            { id: '1-1', title: '대회 운영 방식 결정', status: '완료', history: [], meetingNotes: [] },
            { id: '1-2', title: '예산 승인 요청', status: '진행', history: [], meetingNotes: [] },
            { id: '1-3', title: '개최 일자 확정', status: '대기', history: [], meetingNotes: [] },
        ]
    },
    {
        id: 'approval',
        label: '승인 단계',
        subtasks: [
            { id: '2-1', title: '도로 점용 허가 신청', status: '피드백', history: [], meetingNotes: [] },
            { id: '2-2', title: '지자체 협조 요청', status: '대기', history: [], meetingNotes: [] },
            { id: '2-3', title: '안전 관리 계획 제출', status: '대기', history: [], meetingNotes: [] },
        ]
    },
    {
        id: 'registration',
        label: '접수 단계',
        subtasks: [
            { id: '3-1', title: '접수 기간 시스템 설정', status: '대기', history: [], meetingNotes: [] },
            { id: '3-2', title: '연령별 부문 정의', status: '대기', history: [], meetingNotes: [] },
            { id: '3-3', title: '운영 정책 및 약관 초안', status: '대기', history: [], meetingNotes: [] },
        ]
    },
    {
        id: 'production',
        label: '제작 단계',
        subtasks: [
            { id: '4-1', title: '기념품 및 물품 선정', status: '대기', history: [], meetingNotes: [] },
            { id: '4-2', title: '코스 맵 최종 확정', status: '대기', history: [], meetingNotes: [] },
            { id: '4-3', title: '협력 업체 계약 체결', status: '대기', history: [], meetingNotes: [] },
        ]
    },
    {
        id: 'event-day',
        label: '대회 당일',
        subtasks: [
            { id: '5-1', title: '대회 출발 프로토콜 점검', status: '대기', history: [], meetingNotes: [] },
            { id: '5-2', title: '의료 및 수송 지원 계획', status: '대기', history: [], meetingNotes: [] },
            { id: '5-3', title: '미디어 및 현장 중계 설정', status: '대기', history: [], meetingNotes: [] },
        ]
    },
    {
        id: 'settlement',
        label: '정산 단계',
        subtasks: [
            { id: '6-1', title: '회계 정산 및 비용 처리', status: '대기', history: [], meetingNotes: [] },
            { id: '6-2', title: '참가자 만족도 설문 조사', status: '대기', history: [], meetingNotes: [] },
            { id: '6-3', title: '최종 결과 보고서 작성', status: '대기', history: [], meetingNotes: [] },
        ]
    }
];

const statusOptions = [
    { label: '요청', value: '요청', color: 'bg-blue-500/20', border: 'border-blue-500/30', textColor: 'text-blue-500', icon: Bell },
    { label: '진행', value: '진행', color: 'bg-primary', border: 'border-primary/20', textColor: 'text-primary', icon: Clock },
    { label: '피드백', value: '피드백', color: 'bg-amber-500', border: 'border-amber-500/20', textColor: 'text-amber-600', icon: MessageSquare },
    { label: '완료', value: '완료', color: 'bg-emerald-500', border: 'border-emerald-500/20', textColor: 'text-emerald-600', icon: CheckCircle2 },
    { label: '보류', value: '보류', color: 'bg-rose-500', border: 'border-rose-500/20', textColor: 'text-rose-600', icon: PauseCircle },
];

const priorityOptions = [
    { label: '낮음', value: '낮음', color: 'bg-slate-500/10', textColor: 'text-slate-500', icon: Flag },
    { label: '보통', value: '보통', color: 'bg-blue-500/10', textColor: 'text-blue-500', icon: Flag },
    { label: '높음', value: '높음', color: 'bg-orange-500/10', textColor: 'text-orange-500', icon: Flag },
    { label: '긴급', value: '긴급', color: 'bg-rose-500/10', textColor: 'text-rose-500', icon: AlertCircle },
];

interface WorkPlanProps {
    eventId: string;
}

export default function WorkPlan({ eventId }: WorkPlanProps) {
    const [stages, setStages] = useState<Stage[]>(defaultStages);
    const { user } = useAuth();
    const [activeTaskMenu, setActiveTaskMenu] = useState<string | null>(null);
    const [selectedTask, setSelectedTask] = useState<{ stageId: string, task: SubTask } | null>(null);
    const [isRenaming, setIsRenaming] = useState(false);
    const [tempTitle, setTempTitle] = useState('');
    const [expandedLogId, setExpandedLogId] = useState<string | null>(null);
    const [pendingFeedback, setPendingFeedback] = useState<Record<string, { title?: string, question?: string, answer?: string, target?: UserRole }>>({});
    const [pendingLog, setPendingLog] = useState<Record<string, Partial<LogItem>>>({});
    const [isSummaryOpen, setIsSummaryOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<'전체' | '내업무' | '긴급'>('전체');
    const [availableAssignees, setAvailableAssignees] = useState<string[]>(['대표', '실장', '팀장', '지원']);
    const [isMainAssigneeDropdownOpen, setIsMainAssigneeDropdownOpen] = useState(false);
    const [openSubAssigneeLogId, setOpenSubAssigneeLogId] = useState<string | null>(null);
    const searchParams = useSearchParams();

    // Effect to handle deep linking to a specific task
    useEffect(() => {
        const taskId = searchParams.get('taskId');
        if (taskId && stages.length > 0) {
            // Find the task across all stages
            for (const stage of stages) {
                const foundTask = stage.subtasks.find(t => t.id === taskId);
                if (foundTask) {
                    setSelectedTask({ stageId: stage.id, task: foundTask });
                    break;
                }
            }
        }
    }, [searchParams, stages]);


    // Load available assignees from stakeholders
    useEffect(() => {
        const savedStakeholders = localStorage.getItem(`stakeholders_${eventId}`);
        if (savedStakeholders) {
            try {
                const groups = JSON.parse(savedStakeholders);
                const allNames = Object.values(groups).flatMap((g: any) => g.map((p: any) => p.name)).filter(name => name && name.trim());
                if (allNames.length > 0) {
                    // Unique names + default roles
                    const uniqueNames = Array.from(new Set([...['대표', '실장', '팀장', '지원'], ...allNames]));
                    setAvailableAssignees(uniqueNames);
                }
            } catch (e) {
                console.error('Failed to parse stakeholders:', e);
            }
        }
    }, [eventId]);

    // Load from LocalStorage
    useEffect(() => {
        const savedPlans = localStorage.getItem(`workPlan_${eventId}`);
        if (savedPlans) {
            let loadedStages = JSON.parse(savedPlans);

            // Migration: Check if labels are English and update to Korean if they match default IDs
            const migratedStages = loadedStages.map((stage: any) => {
                const defaultMatch = defaultStages.find(ds => ds.id === stage.id);
                // If the label is English or matches old default, update it
                const migratedSubtasks = stage.subtasks.map((task: any) => {
                    const defaultTask = defaultMatch?.subtasks.find(dt => dt.id === task.id);

                    // Safe conversion for history/meetingNotes
                    const normalizeLogs = (logs: any) => {
                        if (Array.isArray(logs)) {
                            return logs.map((log: any) => ({
                                id: log.id,
                                date: log.date,
                                title: log.title,
                                description: log.content || log.description || '', // Migrate 'content' to 'description'
                                from: log.from || '지원',
                                requester: log.requester,
                                status: log.status,
                                assignees: log.assignees || [],
                                startDate: log.startDate,
                                endDate: log.endDate,
                                priority: log.priority,
                                progress: log.progress,
                                attachments: (log.attachments || []).map((att: any) => ({
                                    ...att,
                                    uploadedBy: att.uploadedBy || log.from || '지원'
                                })),
                                comments: log.comments || []
                            }));
                        }
                        if (typeof logs === 'string' && logs.trim()) {
                            return [{ id: 'migrated-1', date: new Date().toISOString().split('T')[0], title: '기존 기록', description: logs, from: '지원', attachments: [], comments: [] }];
                        }
                        return [];
                    };

                    return {
                        ...task,
                        title: (defaultTask && /^[A-Za-z\s&]+$/.test(task.title)) ? defaultTask.title : task.title,
                        history: normalizeLogs(task.history),
                        meetingNotes: normalizeLogs(task.meetingNotes),
                        feedback: Array.isArray(task.feedback) ? task.feedback : []
                    };
                });

                return {
                    ...stage,
                    label: defaultMatch ? defaultMatch.label : stage.label,
                    subtasks: migratedSubtasks
                };
            });

            setStages(migratedStages);
        } else {
            setStages(defaultStages);
        }
    }, [eventId]);

    useEffect(() => {
        if (selectedTask) {
            setTempTitle(selectedTask.task.title);
            // Initialize pendingLog for all existing log items when modal opens
            const initialPendingLog: Record<string, Partial<LogItem>> = {};
            selectedTask.task.history.forEach(log => {
                initialPendingLog[log.id] = { ...log };
            });
            selectedTask.task.meetingNotes.forEach(log => {
                initialPendingLog[log.id] = { ...log };
            });
            setPendingLog(initialPendingLog);
        } else {
            setPendingLog({}); // Clear pendingLog when modal closes
        }
    }, [selectedTask]);

    // Helper to sync with main dashboard data (planningEvents)
    const syncWithDashboard = (currentStages: Stage[]) => {
        const savedEvents = localStorage.getItem('planningEvents');
        if (!savedEvents) return;

        try {
            const events = JSON.parse(savedEvents);
            const eventIndex = events.findIndex((e: any) => e.id === eventId);
            if (eventIndex === -1) return;

            // 1. Calculate Overall Progress
            const allSubtasks = currentStages.flatMap(s => s.subtasks);
            const total = allSubtasks.length;
            const completed = allSubtasks.filter(t => t.status === '완료').length;
            const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

            // 2. Check Planning Stage Completion (기획 단계 완료 여부)
            const planningStage = currentStages.find(s => s.id === 'planning');
            const isPlanningDone = planningStage?.subtasks.every(t => t.status === '완료') && (planningStage?.subtasks.length || 0) > 0;

            // 3. Determine New Status - Only auto-upgrade to 준비중, never downgrade
            let newStatus = events[eventIndex].status;
            if (isPlanningDone && (newStatus === '기획중' || !newStatus)) {
                newStatus = '준비중';
            }
            // Removed: Don't automatically revert to 기획중 if planning is incomplete
            // This allows manual status changes to persist

            const updatedEvent = { ...events[eventIndex], progress, status: newStatus };

            // Only update and dispatch if something actually changed
            if (JSON.stringify(events[eventIndex]) !== JSON.stringify(updatedEvent)) {
                events[eventIndex] = updatedEvent;
                localStorage.setItem('planningEvents', JSON.stringify(events));
                // Custom event to notify other components in the same tab (like EventDetailPage header)
                window.dispatchEvent(new CustomEvent('eventDataUpdated', { detail: { eventId, updatedEvent } }));
            }
        } catch (error) {
            console.error('Failed to sync with dashboard:', error);
        }
    };

    // Auto-sync whenever stages change
    useEffect(() => {
        if (stages.length > 0) {
            syncWithDashboard(stages);
        }
    }, [stages, eventId]);

    const updateTaskStatus = (stageId: string, taskId: string, newStatus: string) => {
        const updatedStages = stages.map(stage => {
            if (stage.id === stageId) {
                return {
                    ...stage,
                    subtasks: stage.subtasks.map(task =>
                        task.id === taskId ? { ...task, status: newStatus } : task
                    )
                };
            }
            return stage;
        });
        setStages(updatedStages);
        localStorage.setItem(`workPlan_${eventId}`, JSON.stringify(updatedStages));
        window.dispatchEvent(new Event('workPlanUpdated'));

        // Sync with selectedTask if modal is open
        if (selectedTask && selectedTask.task.id === taskId) {
            setSelectedTask({
                ...selectedTask,
                task: { ...selectedTask.task, status: newStatus }
            });
        }
    };


    const addTask = (stageId: string) => {
        const newTask: SubTask = {
            id: `${stageId}-${Date.now()}`,
            title: '',
            status: '요청',
            assignees: [],
            requester: user?.role || '지원',
            requestDetail: '',
            history: [],
            meetingNotes: [],
            priority: '보통',
            progress: 0
        };

        const updatedStages = stages.map(stage => {
            if (stage.id === stageId) {
                return {
                    ...stage,
                    subtasks: [...stage.subtasks, newTask]
                };
            }
            return stage;
        });

        setStages(updatedStages);
        localStorage.setItem(`workPlan_${eventId}`, JSON.stringify(updatedStages));
        window.dispatchEvent(new Event('workPlanUpdated'));

        // Automatically trigger rename for the new task
        setSelectedTask({ stageId, task: newTask });
        setIsRenaming(true);
    };

    const updateTaskDetail = useCallback((stageId: string, taskId: string, updates: Partial<SubTask>) => {
        const updatedStages = stages.map(stage => {
            if (stage.id === stageId) {
                return {
                    ...stage,
                    subtasks: stage.subtasks.map(task =>
                        task.id === taskId ? { ...task, ...updates } : task
                    )
                };
            }
            return stage;
        });

        try {
            localStorage.setItem(`workPlan_${eventId}`, JSON.stringify(updatedStages));
            window.dispatchEvent(new Event('workPlanUpdated'));
            setStages(updatedStages);

            if (selectedTask && selectedTask.task.id === taskId) {
                setSelectedTask({
                    ...selectedTask,
                    task: { ...selectedTask.task, ...updates }
                });
            }
        } catch (error) {
            console.error('Storage failed:', error);
            if (error instanceof Error && (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
                alert('저장 공간이 부족하여 데이터를 저장할 수 없습니다.\n불필요한 첨부파일을 삭제하거나 브라우저 캐시를 비워주세요.');
            } else {
                alert('데이터 저장 중 오류가 발생했습니다.');
            }
        }
    }, [stages, eventId, selectedTask]);

    const handleRename = () => {
        if (!selectedTask || !tempTitle.trim()) return;
        updateTaskDetail(selectedTask.stageId, selectedTask.task.id, { title: tempTitle });
        setIsRenaming(false);
    };

    const addLogItem = (type: 'history' | 'meetingNotes') => {
        if (!selectedTask) return;

        const newItem: LogItem = {
            id: `log-${Date.now()}`,
            date: new Date().toISOString().split('T')[0],
            from: user?.role || '지원',
            requester: user?.role || '지원',
            status: type === 'history' ? '요청' : '진행',
            title: '',
            description: '',
            priority: '보통',
            progress: 0,
            assignees: [],
            attachments: []
        };

        const currentLogs = selectedTask.task[type] || [];
        updateTaskDetail(selectedTask.stageId, selectedTask.task.id, {
            [type]: [newItem, ...currentLogs]
        });

        // Automatically expand for immediate in-line editing
        setExpandedLogId(newItem.id);
        setPendingLog(prev => ({ ...prev, [newItem.id]: { ...newItem } }));
    };

    const updateLogItem = useCallback((logId: string, updates: Partial<LogItem>) => {
        if (!selectedTask) return;
        const type = selectedTask.task.history.some(log => log.id === logId) ? 'history' : 'meetingNotes';
        const currentLogs = selectedTask.task[type] || [];
        const targetLog = currentLogs.find(l => l.id === logId);

        // Ownership check - Skip if only updating comments (anyone can add comments)
        const isOnlyCommentsUpdate = Object.keys(updates).length === 1 && 'comments' in updates;
        if (targetLog && targetLog.from !== user?.role && !isOnlyCommentsUpdate) {
            alert('작성자만 수정할 수 있습니다.');
            return;
        }

        const newLogs = currentLogs.map(item =>
            item.id === logId ? { ...item, ...updates } : item
        );
        updateTaskDetail(selectedTask.stageId, selectedTask.task.id, { [type]: newLogs });
        setPendingLog(prev => {
            const newState = { ...prev };
            delete newState[logId]; // Remove from pending after saving
            return newState;
        });
    }, [selectedTask, updateTaskDetail, user?.role]);

    const deleteLogItem = (type: 'history' | 'meetingNotes', logId: string) => {
        if (!selectedTask) return;

        const currentLogs = selectedTask.task[type] || [];
        const targetLog = currentLogs.find(l => l.id === logId);

        // Ownership check
        if (targetLog && targetLog.from !== user?.role) {
            alert('작성자만 삭제할 수 있습니다.');
            return;
        }

        if (!confirm('이 항목을 삭제하시겠습니까?')) return;

        updateTaskDetail(selectedTask.stageId, selectedTask.task.id, {
            [type]: currentLogs.filter(item => item.id !== logId)
        });
        setPendingLog(prev => {
            const newState = { ...prev };
            delete newState[logId];
            return newState;
        });
    };

    const addFeedback = useCallback(() => {
        if (!selectedTask) return;
        const newItem: FeedbackItem = {
            id: `fb-${Date.now()}`,
            title: '',
            from: user?.role || '지원',
            target: '실장',
            question: '',
            answer: '',
            date: new Date().toISOString().split('T')[0]
        };
        const currentFeedback = selectedTask.task.feedback || [];
        updateTaskDetail(selectedTask.stageId, selectedTask.task.id, {
            feedback: [...currentFeedback, newItem]
        });
    }, [selectedTask, updateTaskDetail, user?.role]);

    const handleDownloadAll = useCallback((attachments?: LogItem['attachments']) => {
        if (!attachments || attachments.length === 0) return;

        const filesWithData = attachments.filter(f => f.dataUrl);
        if (filesWithData.length === 0) {
            alert('다운로드할 파일 데이터가 없습니다. (브라우저 저장 장치 용량 제한으로 인해 데이터가 손실되었을 수 있습니다.)');
            return;
        }

        filesWithData.forEach((file, index) => {
            const triggerDownload = () => {
                const link = document.createElement('a');
                link.href = file.dataUrl!;
                link.download = file.name;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            };

            // Trigger the first file immediately to satisfy browser security (user-initiated action)
            if (index === 0) {
                triggerDownload();
            } else {
                // Subsequent files need a delay to bypass some browser blocks
                setTimeout(triggerDownload, index * 300);
            }
        });
    }, []);

    const updateFeedback = (id: string, updates: Partial<FeedbackItem>) => {
        if (!selectedTask) return;
        const currentFeedback = selectedTask.task.feedback || [];
        const newFeedback = currentFeedback.map(item =>
            item.id === id ? { ...item, ...updates } : item
        );
        updateTaskDetail(selectedTask.stageId, selectedTask.task.id, { feedback: newFeedback });
    };

    const deleteFeedback = (id: string) => {
        if (!selectedTask || !confirm('이 피드백을 삭제하시겠습니까?')) return;
        const currentFeedback = selectedTask.task.feedback || [];
        updateTaskDetail(selectedTask.stageId, selectedTask.task.id, {
            feedback: currentFeedback.filter(item => item.id !== id)
        });
    };

    // Date filtering logic removed

    const filterTasks = (tasks: SubTask[]) => {
        return tasks;
    };

    const getStatusConfig = (status: string) => {
        return statusOptions.find(opt => opt.value === status) || statusOptions[0];
    };

    const getStageStatus = (stage: any) => {
        const total = stage.subtasks.length;
        const completed = stage.subtasks.filter((t: any) => t.status === '완료').length;
        const inProgress = stage.subtasks.filter((t: any) => t.status === '진행' || t.status === '피드백').length;

        if (completed === total && total > 0) return '완료';
        if (completed > 0 || inProgress > 0) return '진행';
        return '대기';
    };

    return (
        <div className="space-y-12 pb-20 overflow-x-auto custom-scrollbar">
            <style>{dateInputStyles}</style>
            {/* Filtering Tabs */}
            <div className="flex items-center gap-2 px-4 mb-2">
                {(['전체', '내업무', '긴급'] as const).map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 rounded-2xl text-xs font-black transition-all border-2 ${activeTab === tab
                            ? 'bg-primary border-primary text-white shadow-lg shadow-primary/20 scale-105'
                            : 'bg-muted/50 border-transparent text-muted-foreground hover:bg-muted opacity-60'}`}
                    >
                        {tab === '긴급' && <AlertCircle size={12} className="inline mr-1 mb-0.5" />}
                        {tab}
                    </button>
                ))}
            </div>


            {/* Timeline Header */}
            <div className="relative pt-10 min-w-[1200px] px-4">
                <div className="absolute top-[calc(2.5rem+24px)] left-0 right-0 h-1 bg-muted rounded-full mx-10" />
                <div className="flex justify-between relative z-10">
                    {stages.map((stage) => {
                        const status = getStageStatus(stage);
                        const config = getStatusConfig(status);
                        return (
                            <div key={stage.id} className="flex flex-col items-center gap-4 w-40 text-center">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-all scale-100 hover:scale-110 ${config.color} text-white`}>
                                    <config.icon size={24} className={status === '진행' ? 'animate-spin-slow' : ''} />
                                </div>
                                <div>
                                    <h4 className="font-black text-sm uppercase tracking-tighter">{stage.label}</h4>
                                    <p className={`text-[10px] font-black uppercase tracking-widest mt-0.5 ${config.textColor}`}>
                                        {status}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Grid of Tasks */}
            <div className="grid grid-cols-6 gap-6 min-w-[1200px] px-4">
                {stages.map((stage) => {
                    const filteredSubtasks = filterTasks(stage.subtasks).filter(task => {
                        if (activeTab === '내업무') return task.assignees?.includes(user?.role || '');
                        if (activeTab === '긴급') return task.priority === '긴급';
                        return true;
                    });

                    return (
                        <div key={stage.id} className="space-y-4">
                            {filteredSubtasks.length === 0 ? (
                                <div className="p-10 border border-dashed border-border rounded-3xl text-center text-muted-foreground/20 text-[10px] font-bold">
                                    업무 없음
                                </div>
                            ) : (
                                filteredSubtasks.map((task) => {
                                    const config = getStatusConfig(task.status);
                                    return (
                                        <div key={task.id} className="relative">
                                            {/* (rest of the task card rendering remains same) */}
                                            <motion.div
                                                whileHover={{ y: -3 }}
                                                className={`p-5 rounded-3xl border shadow-sm group hover:shadow-xl transition-all cursor-pointer bg-card flex flex-col min-h-[160px] ${activeTaskMenu === task.id || selectedTask?.task.id === task.id ? 'border-primary ring-2 ring-primary/10' : 'border-border'}`}
                                                onClick={() => setSelectedTask({ stageId: stage.id, task })}
                                            >
                                                <div className="flex justify-between items-start mb-3">
                                                    <div className="flex items-center gap-2">
                                                        <div className={`w-2 h-2 rounded-full ${config.color}`} />
                                                        {task.priority === '긴급' && <AlertCircle size={10} className="text-rose-500 animate-pulse" />}
                                                    </div>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setActiveTaskMenu(activeTaskMenu === task.id ? null : task.id);
                                                        }}
                                                        className="p-1 hover:bg-muted rounded-lg transition-colors"
                                                    >
                                                        <MoreHorizontal size={14} className="text-muted-foreground group-hover:text-foreground transition-colors" />
                                                    </button>
                                                </div>
                                                <h5 className="font-black text-sm leading-tight tracking-tight mb-3 group-hover:text-primary transition-colors line-clamp-2 min-h-[2.5rem]">
                                                    {task.title || '(제목 없음)'}
                                                </h5>

                                                <div className="space-y-3 mt-auto pt-3 border-t border-border/40">
                                                    {/* Progress Bar Mini */}
                                                    <div className="w-full h-1 bg-muted rounded-full overflow-hidden">
                                                        <div
                                                            className={`h-full transition-all duration-500 ${task.status === '완료' ? 'bg-emerald-500' : 'bg-primary'}`}
                                                            style={{ width: `${task.progress || 0}%` }}
                                                        />
                                                    </div>

                                                    <div className="flex items-center justify-between">
                                                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest bg-muted ${config.textColor}`}>
                                                            {task.status}
                                                        </span>
                                                        <div className="flex items-baseline gap-0.5">
                                                            <span className="text-[11px] font-black text-primary">{task.progress || 0}</span>
                                                            <span className="text-[8px] font-bold opacity-40">%</span>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center justify-between text-[10px] font-bold text-muted-foreground">
                                                        <div className="flex items-center gap-1 overflow-hidden max-w-[100px]">
                                                            {task.assignees && task.assignees.length > 0 ? (
                                                                <div className="flex -space-x-1.5 overflow-hidden">
                                                                    {task.assignees.slice(0, 3).map((name, i) => (
                                                                        <div key={i} className="w-5 h-5 rounded-full bg-primary/20 border border-background flex items-center justify-center text-primary text-[7px] font-black" title={name}>
                                                                            {name[0]}
                                                                        </div>
                                                                    ))}
                                                                    {task.assignees.length > 3 && (
                                                                        <div className="w-5 h-5 rounded-full bg-muted border border-background flex items-center justify-center text-[7px] font-black">
                                                                            +{task.assignees.length - 3}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            ) : (
                                                                <div className="flex items-center gap-1.5 opacity-40">
                                                                    <div className="w-4 h-4 rounded-full bg-muted flex items-center justify-center text-[8px] font-black">
                                                                        ?
                                                                    </div>
                                                                    <span>미배정</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="flex items-center gap-1 opacity-60">
                                                            <Calendar size={10} />
                                                            <span>{task.endDate ? task.endDate.split('-').slice(1).join('/') : '--/--'}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </motion.div>

                                            {/* Status Selection Menu */}
                                            <AnimatePresence>
                                                {activeTaskMenu === task.id && (
                                                    <>
                                                        <div
                                                            className="fixed inset-0 z-40"
                                                            onClick={() => setActiveTaskMenu(null)}
                                                        />
                                                        <motion.div
                                                            initial={{ opacity: 0, scale: 0.9, y: 10 }}
                                                            animate={{ opacity: 1, scale: 1, y: 0 }}
                                                            exit={{ opacity: 0, scale: 0.9, y: 10 }}
                                                            className="absolute top-full left-0 right-0 mt-3 p-2 bg-card border border-border rounded-3xl shadow-2xl z-50 overflow-hidden"
                                                        >
                                                            {statusOptions.map((opt) => (
                                                                <button
                                                                    key={opt.value}
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        updateTaskStatus(stage.id, task.id, opt.value);
                                                                    }}
                                                                    className={`w-full flex items-center justify-between p-3 hover:bg-muted rounded-2xl transition-all group/opt ${task.status === opt.value ? 'bg-secondary/50' : ''}`}
                                                                >
                                                                    <div className="flex items-center gap-3">
                                                                        <div className={`w-2 h-2 rounded-full ${opt.color} group-hover/opt:scale-125 transition-transform`} />
                                                                        <span className={`text-xs font-black ${opt.textColor}`}>{opt.label}</span>
                                                                    </div>
                                                                    {task.status === opt.value && <CheckCircle2 size={14} className="text-primary" />}
                                                                </button>
                                                            ))}
                                                        </motion.div>
                                                    </>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    );
                                })
                            )}
                            <button
                                onClick={() => addTask(stage.id)}
                                className="w-full py-4 rounded-3xl border-2 border-dashed border-border text-muted-foreground text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:border-primary/50 hover:text-primary hover:bg-primary/5 transition-all"
                            >
                                + 업무 추가
                            </button>
                        </div>
                    );
                })}
            </div>
            {/* Task Detail Modal */}
            <AnimatePresence>
                {selectedTask && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedTask(null)}
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
                        />
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="fixed right-0 top-0 bottom-0 w-full max-w-2xl bg-card border-l border-border shadow-2xl z-[101] overflow-hidden flex flex-col"
                        >
                            {/* Modal Header */}
                            <div className="p-8 border-b border-border flex items-center justify-between bg-muted/20">
                                <div className="flex items-center gap-4 flex-1">
                                    <div className={`w-3 h-3 rounded-full ${getStatusConfig(selectedTask.task.status).color}`} />
                                    {isRenaming ? (
                                        <div className="flex items-center gap-2 flex-1">
                                            <input
                                                autoFocus
                                                value={tempTitle || ''}
                                                onChange={(e) => setTempTitle(e.target.value)}
                                                onKeyDown={(e) => e.key === 'Enter' && handleRename()}
                                                className="bg-background border border-primary rounded-xl px-4 py-2 font-black text-xl w-full focus:ring-2 focus:ring-primary/20 outline-none"
                                            />
                                            <button onClick={handleRename} className="p-2 bg-primary text-white rounded-lg hover:opacity-90 transition-opacity">
                                                <CheckCircle2 size={20} />
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-3">
                                            <h3 className="text-2xl font-black tracking-tight">{selectedTask.task.title}</h3>
                                            <button
                                                onClick={() => setIsRenaming(true)}
                                                className="p-2 hover:bg-muted rounded-lg text-muted-foreground hover:text-primary transition-all"
                                            >
                                                <Edit3 size={18} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                                <button
                                    onClick={() => setSelectedTask(null)}
                                    className="p-2 hover:bg-muted rounded-full text-muted-foreground transition-colors"
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            {/* Modal Content */}
                            <div className="flex-1 overflow-y-auto p-0 custom-scrollbar bg-card">

                                <div className="p-8 space-y-10">
                                    {/* Status Selection (Chips) */}
                                    <div className="flex flex-wrap gap-2 pb-6 border-b border-border">
                                        {statusOptions.map((opt) => (
                                            <button
                                                key={opt.value}
                                                onClick={() => updateTaskStatus(selectedTask.stageId, selectedTask.task.id, opt.value)}
                                                className={`px-5 py-2.5 rounded-full transition-all flex items-center gap-2 font-black text-[11px] ${selectedTask.task.status === opt.value
                                                    ? `${opt.color} text-white shadow-lg shadow-purple-500/20 scale-105`
                                                    : 'bg-muted/30 border border-border/50 text-muted-foreground hover:bg-muted'
                                                    }`}
                                            >
                                                {selectedTask.task.status === opt.value && <opt.icon size={12} />}
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>

                                    {/* Task Metadata Fields */}
                                    <div className="grid gap-6 bg-muted/20 p-6 rounded-3xl border border-border/50">
                                        {/* Requester Selection (Dropdown) */}
                                        <div className="flex items-start gap-6">
                                            <div className="w-24 flex items-center gap-2 text-sm font-black text-muted-foreground/60 py-3">
                                                <User size={16} /> 요청자
                                            </div>
                                            <div className="flex-1">
                                                <div className="relative max-w-[400px]">
                                                    <select
                                                        value={selectedTask.task.requester || ''}
                                                        onChange={(e) => updateTaskDetail(selectedTask.stageId, selectedTask.task.id, { requester: e.target.value })}
                                                        className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm font-bold outline-none appearance-none cursor-pointer hover:border-primary/30 transition-all text-primary"
                                                    >
                                                        <option value="" className="bg-background text-foreground">선택 안함</option>
                                                        {availableAssignees.map(name => (
                                                            <option key={name} value={name} className="bg-background text-foreground">{name}</option>
                                                        ))}
                                                    </select>
                                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none opacity-40">
                                                        <ChevronRight size={16} className="rotate-90" />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        {/* Assignee Selection (Custom Multi-select Dropdown) */}
                                        <div className="flex items-start gap-6">
                                            <div className="w-24 flex items-center gap-2 text-sm font-black text-muted-foreground/60 py-3">
                                                <User size={16} /> 담당자
                                            </div>
                                            <div className="flex-1 space-y-3">
                                                <div className="relative max-w-[400px]">
                                                    <button
                                                        onClick={() => setIsMainAssigneeDropdownOpen(!isMainAssigneeDropdownOpen)}
                                                        className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm font-bold flex items-center justify-between outline-none focus:ring-2 focus:ring-primary/20 transition-all hover:border-primary/30"
                                                    >
                                                        <div className="flex flex-wrap gap-1">
                                                            {selectedTask.task.assignees && selectedTask.task.assignees.length > 0 ? (
                                                                selectedTask.task.assignees.map(name => (
                                                                    <span key={name} className="px-2 py-0.5 bg-primary/10 text-primary text-[10px] rounded-md font-black">
                                                                        {name}
                                                                    </span>
                                                                ))
                                                            ) : (
                                                                <span className="text-muted-foreground/40 font-medium text-xs">담당자를 선택하세요...</span>
                                                            )}
                                                        </div>
                                                        <ChevronRight size={16} className={`text-muted-foreground/40 transition-transform ${isMainAssigneeDropdownOpen ? 'rotate-90' : 'rotate-0'}`} />
                                                    </button>

                                                    <AnimatePresence>
                                                        {isMainAssigneeDropdownOpen && (
                                                            <>
                                                                <div className="fixed inset-0 z-[60]" onClick={() => setIsMainAssigneeDropdownOpen(false)} />
                                                                <motion.div
                                                                    initial={{ opacity: 0, scale: 0.95, y: -10 }}
                                                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                                                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                                                                    className="absolute left-0 right-0 top-full mt-2 bg-card border border-border rounded-2xl shadow-2xl z-[70] overflow-hidden"
                                                                >
                                                                    <div className="p-2 grid grid-cols-2 gap-1 max-h-[220px] overflow-y-auto custom-scrollbar bg-background/95 backdrop-blur-md">
                                                                        {availableAssignees.map(name => {
                                                                            const isSelected = selectedTask.task.assignees?.includes(name);
                                                                            return (
                                                                                <button
                                                                                    key={name}
                                                                                    onClick={() => {
                                                                                        const current = selectedTask.task.assignees || [];
                                                                                        const updated = isSelected
                                                                                            ? current.filter(a => a !== name)
                                                                                            : [...current, name];
                                                                                        updateTaskDetail(selectedTask.stageId, selectedTask.task.id, { assignees: updated });
                                                                                    }}
                                                                                    className={`flex items-center gap-2 px-3 py-2 text-[11px] font-black transition-all ${isSelected
                                                                                        ? 'bg-primary text-white shadow-lg shadow-primary/20'
                                                                                        : 'hover:bg-muted text-muted-foreground hover:text-foreground'
                                                                                        }`}
                                                                                >
                                                                                    <div className={`w-3.5 h-3.5 rounded-lg border-2 flex items-center justify-center transition-colors ${isSelected ? 'border-primary/20 bg-white/20' : 'border-muted-foreground/20'}`}>
                                                                                        {isSelected && <CheckCircle2 size={10} className="text-white" />}
                                                                                    </div>
                                                                                    {name}
                                                                                </button>
                                                                            );
                                                                        })}
                                                                    </div>
                                                                </motion.div>
                                                            </>
                                                        )}
                                                    </AnimatePresence>
                                                </div>
                                                {(!selectedTask.task.assignees || selectedTask.task.assignees.length === 0) && (
                                                    <p className="text-[10px] font-black text-rose-500 animate-pulse bg-rose-500/10 px-3 py-1.5 rounded-lg inline-flex items-center gap-2">
                                                        <AlertCircle size={12} /> 담당자 배정이 필요합니다.
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        {/* Request Details */}
                                        <div className="flex items-start gap-6">
                                            <div className="w-24 flex items-center gap-2 text-sm font-black text-muted-foreground/60 py-3">
                                                <MessageSquare size={16} /> 요청사항
                                            </div>
                                            <div className="flex-1">
                                                <textarea
                                                    value={selectedTask.task.requestDetail || ''}
                                                    onChange={(e) => updateTaskDetail(selectedTask.stageId, selectedTask.task.id, { requestDetail: e.target.value })}
                                                    placeholder="요청자가 전달하는 상세 내용을 입력하세요..."
                                                    className="w-full min-h-[100px] bg-background border border-border rounded-xl p-4 text-sm font-medium outline-none resize-none focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-muted-foreground/30 leading-relaxed"
                                                />
                                            </div>
                                        </div>

                                        {/* Dates */}
                                        <div className="flex items-center gap-6">
                                            <div className="w-24 flex items-center gap-2 text-sm font-black text-muted-foreground/60">
                                                <Calendar size={16} /> 시작일
                                            </div>
                                            <input
                                                type="date"
                                                value={selectedTask.task.startDate || ''}
                                                onChange={(e) => updateTaskDetail(selectedTask.stageId, selectedTask.task.id, { startDate: e.target.value })}
                                                onClick={(e) => (e.target as any).showPicker?.()}
                                                className="flex-1 max-w-[240px] bg-background border border-border rounded-2xl px-5 py-3 text-sm font-black outline-none focus:ring-2 focus:ring-primary/20 transition-all custom-date-input invert-calendar-icon cursor-pointer"
                                            />
                                        </div>

                                        <div className="flex items-center gap-6">
                                            <div className="w-24 flex items-center gap-2 text-sm font-black text-muted-foreground/60">
                                                <Calendar size={16} /> 마감일
                                            </div>
                                            <div className="flex-1 relative max-w-[200px]">
                                                <input
                                                    type="date"
                                                    value={selectedTask.task.endDate || ''}
                                                    onChange={(e) => updateTaskDetail(selectedTask.stageId, selectedTask.task.id, { endDate: e.target.value })}
                                                    onClick={(e) => (e.target as any).showPicker?.()}
                                                    className="w-full bg-background border border-border rounded-2xl px-5 py-3 text-sm font-black outline-none focus:ring-2 focus:ring-primary/20 transition-all custom-date-input invert-calendar-icon cursor-pointer"
                                                />
                                                {!selectedTask.task.endDate && <span className="absolute right-[-40px] top-1/2 -translate-y-1/2 text-rose-500 text-[10px] font-black animate-pulse whitespace-nowrap">기한 필요</span>}
                                            </div>
                                        </div>

                                        {/* Priority */}
                                        <div className="flex items-center gap-6">
                                            <div className="w-24 flex items-center gap-2 text-sm font-black text-muted-foreground/60">
                                                <Flag size={16} /> 우선순위
                                            </div>
                                            <div className="flex-1 flex gap-2">
                                                {priorityOptions.map(opt => (
                                                    <button
                                                        key={opt.value}
                                                        onClick={() => updateTaskDetail(selectedTask.stageId, selectedTask.task.id, { priority: opt.value as any })}
                                                        className={`px-3 py-1.5 rounded-xl text-[10px] font-black border transition-all ${selectedTask.task.priority === opt.value
                                                            ? `${opt.color} ${opt.textColor} border-current shadow-sm`
                                                            : 'bg-background border-transparent text-muted-foreground hover:bg-muted/50'
                                                            }`}
                                                    >
                                                        {opt.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Progress */}
                                        <div className="flex items-center gap-6">
                                            <div className="w-24 flex items-center gap-2 text-sm font-black text-muted-foreground/60">
                                                <BarChart3 size={16} /> 진척도
                                            </div>
                                            <div className="flex-1 flex items-center gap-4">
                                                <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden flex items-center px-1">
                                                    <input
                                                        type="range"
                                                        min="0"
                                                        max="100"
                                                        step="10"
                                                        value={selectedTask.task.progress || 0}
                                                        onChange={(e) => updateTaskDetail(selectedTask.stageId, selectedTask.task.id, { progress: parseInt(e.target.value) })}
                                                        className="w-full h-1 bg-transparent appearance-none cursor-pointer accent-primary"
                                                    />
                                                </div>
                                                <span className="text-sm font-black text-primary w-12 text-center">
                                                    {selectedTask.task.progress || 0}%
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Structured Log Sections */}
                                    {[
                                        { type: 'history' as const, label: '하위 업무', icon: CheckSquare, placeholder: '진행 상황 및 상세 업무를 기록하세요...', canAuto: false }
                                    ].map((section) => (
                                        <section key={section.type} className="space-y-6">
                                            <div className="flex items-center justify-between">
                                                <h4 className="text-xs font-black text-primary uppercase tracking-widest flex items-center gap-2">
                                                    <section.icon size={14} /> {section.label} <span className="opacity-40">{selectedTask.task[section.type].length}</span>
                                                </h4>
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => addLogItem(section.type)}
                                                        className="px-3 py-1 rounded-lg bg-primary/10 text-primary text-[10px] font-black hover:bg-primary hover:text-white transition-all"
                                                    >
                                                        + 추가
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="space-y-3">
                                                {selectedTask.task[section.type].length === 0 ? (
                                                    <div className="p-10 border-2 border-dashed border-border rounded-3xl text-center text-muted-foreground/40 text-xs font-bold italic">
                                                        기록된 내용이 없습니다. 추가 버튼을 눌러 기록을 시작하세요.
                                                    </div>
                                                ) : (
                                                    selectedTask.task[section.type].map((log, index) => (
                                                        <div key={log.id} className={`border border-border/60 rounded-xl overflow-hidden transition-all ${expandedLogId === log.id ? 'bg-muted/40 ring-1 ring-primary/20' : 'bg-muted/10 hover:border-primary/30 hover:bg-muted/20'}`}>
                                                            <div
                                                                className="px-4 py-3 flex items-center gap-4 cursor-pointer transition-colors"
                                                                onClick={() => {
                                                                    // Auto-save when collapsing
                                                                    if (expandedLogId === log.id) {
                                                                        if (pendingLog[log.id]) {
                                                                            updateLogItem(log.id, pendingLog[log.id]);
                                                                        }
                                                                        setExpandedLogId(null);
                                                                    } else {
                                                                        setExpandedLogId(log.id);
                                                                        setPendingLog(prev => ({ ...prev, [log.id]: { ...log } }));
                                                                    }
                                                                }}
                                                            >
                                                                <div className="text-[10px] font-black text-primary/40 w-8 text-center">
                                                                    {selectedTask.task[section.type].length - index}
                                                                </div>
                                                                <div className="flex-1 flex items-center gap-3 min-w-0">
                                                                    {expandedLogId === log.id ? (
                                                                        <>
                                                                            <div className="relative shrink-0">
                                                                                <button
                                                                                    disabled={user?.role !== log.from}
                                                                                    onClick={(e) => {
                                                                                        e.stopPropagation();
                                                                                        const input = e.currentTarget.nextElementSibling as HTMLInputElement;
                                                                                        if (input) input.showPicker();
                                                                                    }}
                                                                                    className={`flex items-center gap-2 bg-primary/10 border-2 border-primary/20 px-3 py-1.5 rounded-xl transition-all group/date ${user?.role === log.from ? 'hover:bg-primary/20' : 'cursor-default opacity-60'}`}
                                                                                >
                                                                                    <span className="text-[11px] font-black text-primary/80">
                                                                                        {pendingLog[log.id]?.date ?? log.date}
                                                                                    </span>
                                                                                    <Circle className="w-2 h-2 fill-primary/30 text-primary" />
                                                                                </button>
                                                                                <input
                                                                                    type="date"
                                                                                    value={pendingLog[log.id]?.date ?? log.date}
                                                                                    onChange={(e) => {
                                                                                        setPendingLog({
                                                                                            ...pendingLog,
                                                                                            [log.id]: { ...pendingLog[log.id], date: e.target.value }
                                                                                        });
                                                                                    }}
                                                                                    className="absolute opacity-0 pointer-events-none w-0 h-0"
                                                                                />
                                                                            </div>
                                                                            <input
                                                                                autoFocus={log.title === ''}
                                                                                readOnly={user?.role !== log.from}
                                                                                value={pendingLog[log.id]?.title ?? log.title ?? ''}
                                                                                placeholder="제목 입력..."
                                                                                onClick={(e) => e.stopPropagation()}
                                                                                onChange={(e) => {
                                                                                    setPendingLog({
                                                                                        ...pendingLog,
                                                                                        [log.id]: { ...pendingLog[log.id], title: e.target.value }
                                                                                    });
                                                                                }}
                                                                                onKeyDown={(e) => {
                                                                                    if (e.key === 'Enter') {
                                                                                        if (pendingLog[log.id]) {
                                                                                            updateLogItem(log.id, pendingLog[log.id]);
                                                                                        }
                                                                                        setExpandedLogId(null);
                                                                                    }
                                                                                }}
                                                                                className={`flex-1 font-extrabold text-sm bg-background/50 border border-border/50 rounded-lg px-3 py-1 outline-none transition-all placeholder:text-primary/20 ${user?.role === log.from ? 'focus:ring-1 focus:ring-primary/30' : 'cursor-default'}`}
                                                                            />
                                                                        </>
                                                                    ) : (
                                                                        <>
                                                                            {section.type === 'history' && (
                                                                                <div className={`px-2.5 py-1 rounded-full text-[9px] font-black shadow-sm shrink-0 ${(pendingLog[log.id]?.status ?? log.status) === '완료' ? 'bg-emerald-500 text-white' :
                                                                                    (pendingLog[log.id]?.status ?? log.status) === '진행' ? 'bg-blue-600 text-white' :
                                                                                        'bg-sky-400 text-white'
                                                                                    }`}>
                                                                                    {pendingLog[log.id]?.status ?? log.status ?? '요청'}
                                                                                </div>
                                                                            )}
                                                                            <h6 className="flex-1 font-bold text-sm truncate tracking-tight text-foreground/90 flex items-center gap-2">
                                                                                {log.title || '(제목 없음)'}
                                                                                <div className="flex items-center gap-1 px-1.5 py-0.5 bg-muted text-muted-foreground/40 rounded-md text-[8px] font-bold">
                                                                                    {log.date}
                                                                                </div>
                                                                                <div className="flex items-center gap-1 px-1.5 py-0.5 text-muted-foreground/30 text-[8px] font-black uppercase tracking-tighter">
                                                                                    <User size={8} className="opacity-40" />
                                                                                    {log.from}
                                                                                </div>
                                                                                {(log.attachments || []).length > 0 && (
                                                                                    <button
                                                                                        onClick={(e) => {
                                                                                            e.stopPropagation();
                                                                                            handleDownloadAll(log.attachments);
                                                                                        }}
                                                                                        className="flex items-center gap-1.5 px-2 py-1 bg-primary/10 text-primary rounded-lg text-[9px] font-black border border-primary/20 hover:bg-primary/20 hover:border-primary/30 transition-all group/dl-all"
                                                                                        title={`${(log.attachments || []).length}개 파일 전체 다운로드`}
                                                                                    >
                                                                                        <Download size={10} className="group-hover/dl-all:scale-110 transition-transform" />
                                                                                        <span className="opacity-80">파일 다운로드</span>
                                                                                        <span className="bg-primary text-white w-3 h-3 flex items-center justify-center rounded-full text-[7px] ml-0.5">
                                                                                            {(log.attachments || []).length}
                                                                                        </span>
                                                                                    </button>
                                                                                )}
                                                                            </h6>
                                                                        </>
                                                                    )}
                                                                </div>
                                                                <div className="flex items-center gap-2">
                                                                    <button
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            if (user?.role === log.from) {
                                                                                deleteLogItem(section.type, log.id);
                                                                            }
                                                                        }}
                                                                        className={`p-1.5 rounded-md transition-all ${user?.role === log.from ? 'text-muted-foreground/40 hover:text-rose-500 hover:bg-rose-500/10' : 'text-muted-foreground/20 cursor-not-allowed'}`}
                                                                    >
                                                                        <X size={14} />
                                                                    </button>
                                                                    <ChevronRight size={14} className={`text-primary/40 transition-transform ${expandedLogId === log.id ? 'rotate-90' : ''}`} />
                                                                </div>
                                                            </div>

                                                            <AnimatePresence>
                                                                {expandedLogId === log.id && (
                                                                    <motion.div
                                                                        initial={{ height: 0, opacity: 0 }}
                                                                        animate={{ height: 'auto', opacity: 1 }}
                                                                        exit={{ height: 0, opacity: 0 }}
                                                                        className="overflow-hidden"
                                                                    >
                                                                        <div className="px-5 pb-5 ml-14 space-y-8">
                                                                            <div className="relative pt-4 border-t border-border/50">
                                                                                <div className="absolute top-0 left-0 w-8 h-[1px] bg-primary" />

                                                                                {/* Metadata Grid (from image 2) */}
                                                                                <div className="grid gap-6 bg-muted/20 p-6 rounded-3xl border border-border/50 mb-6 w-full">
                                                                                    {/* Requester */}
                                                                                    <div className="flex items-start gap-6">
                                                                                        <div className="w-24 flex items-center gap-2 text-xs font-black text-muted-foreground/60 py-2">
                                                                                            <User size={14} /> 요청자
                                                                                        </div>
                                                                                        <div className="flex-1">
                                                                                            <div className="relative">
                                                                                                <select
                                                                                                    disabled={user?.role !== log.from}
                                                                                                    value={pendingLog[log.id]?.requester ?? log.requester ?? ''}
                                                                                                    onChange={(e) => {
                                                                                                        setPendingLog({
                                                                                                            ...pendingLog,
                                                                                                            [log.id]: { ...pendingLog[log.id], requester: e.target.value }
                                                                                                        });
                                                                                                    }}
                                                                                                    className="w-full bg-background/50 border border-border/50 rounded-xl px-3 py-2 text-[11px] font-black outline-none appearance-none cursor-pointer hover:bg-muted/50 transition-all text-primary"
                                                                                                >
                                                                                                    <option value="" className="bg-background text-foreground">선택 안함</option>
                                                                                                    {availableAssignees.map(name => (
                                                                                                        <option key={name} value={name} className="bg-background text-foreground">{name}</option>
                                                                                                    ))}
                                                                                                </select>
                                                                                                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none opacity-40">
                                                                                                    <ChevronRight size={14} className="rotate-90" />
                                                                                                </div>
                                                                                            </div>
                                                                                        </div>
                                                                                    </div>
                                                                                    {/* Assignee */}
                                                                                    <div className="flex items-start gap-6">
                                                                                        <div className="w-24 flex items-center gap-2 text-xs font-black text-muted-foreground/60 py-2">
                                                                                            <User size={14} /> 담당자
                                                                                        </div>
                                                                                        <div className="flex-1">
                                                                                            <div className="relative">
                                                                                                <button
                                                                                                    disabled={user?.role !== log.from}
                                                                                                    onClick={() => setOpenSubAssigneeLogId(openSubAssigneeLogId === log.id ? null : log.id)}
                                                                                                    className="w-full bg-background/50 border border-border/50 rounded-xl px-3 py-2 text-[11px] font-black flex items-center justify-between outline-none focus:ring-1 focus:ring-primary/20 transition-all hover:bg-muted/50 text-primary disabled:opacity-50 disabled:cursor-not-allowed"
                                                                                                >
                                                                                                    <div className="flex flex-wrap gap-1">
                                                                                                        {(pendingLog[log.id]?.assignees ?? log.assignees ?? []).length > 0 ? (
                                                                                                            (pendingLog[log.id]?.assignees ?? log.assignees ?? []).map(name => (
                                                                                                                <span key={name} className="px-1.5 py-0.5 bg-primary/10 text-primary text-[9px] rounded-md font-black">
                                                                                                                    {name}
                                                                                                                </span>
                                                                                                            ))
                                                                                                        ) : (
                                                                                                            <span className="text-muted-foreground/40 font-medium font-sans">담당자 선택...</span>
                                                                                                        )}
                                                                                                    </div>
                                                                                                    <ChevronRight size={12} className={`text-muted-foreground/40 transition-transform ${openSubAssigneeLogId === log.id ? 'rotate-90' : 'rotate-0'}`} />
                                                                                                </button>

                                                                                                <AnimatePresence>
                                                                                                    {openSubAssigneeLogId === log.id && (
                                                                                                        <>
                                                                                                            <div className="fixed inset-0 z-[60]" onClick={() => setOpenSubAssigneeLogId(null)} />
                                                                                                            <motion.div
                                                                                                                initial={{ opacity: 0, scale: 0.95, y: -5 }}
                                                                                                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                                                                                                exit={{ opacity: 0, scale: 0.95, y: -5 }}
                                                                                                                className="absolute left-0 right-0 top-full mt-1 bg-card border border-border rounded-xl shadow-xl z-[70] overflow-hidden"
                                                                                                            >
                                                                                                                <div className="p-1 grid grid-cols-2 gap-0.5 max-h-[160px] overflow-y-auto custom-scrollbar bg-background/95 backdrop-blur-md">
                                                                                                                    {availableAssignees.map(name => {
                                                                                                                        const isSelected = (pendingLog[log.id]?.assignees ?? log.assignees ?? []).includes(name);
                                                                                                                        return (
                                                                                                                            <button
                                                                                                                                key={name}
                                                                                                                                onClick={() => {
                                                                                                                                    const current = pendingLog[log.id]?.assignees ?? log.assignees ?? [];
                                                                                                                                    const updated = isSelected
                                                                                                                                        ? current.filter(a => a !== name)
                                                                                                                                        : [...current, name];
                                                                                                                                    setPendingLog({
                                                                                                                                        ...pendingLog,
                                                                                                                                        [log.id]: { ...pendingLog[log.id], assignees: updated }
                                                                                                                                    });
                                                                                                                                }}
                                                                                                                                className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[9px] font-black transition-all ${isSelected
                                                                                                                                    ? 'bg-primary text-white'
                                                                                                                                    : 'hover:bg-muted text-muted-foreground hover:text-foreground'
                                                                                                                                    }`}
                                                                                                                            >
                                                                                                                                <div className={`w-3 h-3 rounded-md border flex items-center justify-center transition-colors ${isSelected ? 'border-primary/20 bg-white/20' : 'border-muted-foreground/20'}`}>
                                                                                                                                    {isSelected && <CheckCircle2 size={8} className="text-white" />}
                                                                                                                                </div>
                                                                                                                                {name}
                                                                                                                            </button>
                                                                                                                        );
                                                                                                                    })}
                                                                                                                </div>
                                                                                                            </motion.div>
                                                                                                        </>
                                                                                                    )}
                                                                                                </AnimatePresence>
                                                                                            </div>
                                                                                        </div>
                                                                                    </div>

                                                                                    {/* Request Details (Content) */}
                                                                                    <div className="flex items-start gap-6">
                                                                                        <div className="w-24 flex items-center gap-2 text-xs font-black text-muted-foreground/60 py-2">
                                                                                            <MessageSquare size={14} /> 요청사항
                                                                                        </div>
                                                                                        <div className="flex-1">
                                                                                            <textarea
                                                                                                readOnly={user?.role !== log.from}
                                                                                                value={pendingLog[log.id]?.description ?? log.description ?? ''}
                                                                                                onChange={(e) => {
                                                                                                    setPendingLog({
                                                                                                        ...pendingLog,
                                                                                                        [log.id]: { ...pendingLog[log.id], description: e.target.value }
                                                                                                    });
                                                                                                }}
                                                                                                placeholder="상세 요청 내용을 입력하세요..."
                                                                                                className="w-full min-h-[80px] bg-background/50 border border-border/50 rounded-xl p-3 text-xs font-medium outline-none resize-none focus:ring-1 focus:ring-primary/20 transition-all leading-relaxed"
                                                                                            />
                                                                                        </div>
                                                                                    </div>

                                                                                    {/* Dates */}
                                                                                    <div className="grid grid-cols-2 gap-4">
                                                                                        <div className="flex items-center gap-6">
                                                                                            <div className="w-24 flex items-center gap-2 text-xs font-black text-muted-foreground/60">
                                                                                                <Calendar size={14} /> 시작일
                                                                                            </div>
                                                                                            <input
                                                                                                type="date"
                                                                                                readOnly={user?.role !== log.from}
                                                                                                value={pendingLog[log.id]?.startDate ?? log.startDate ?? ''}
                                                                                                onChange={(e) => {
                                                                                                    setPendingLog({
                                                                                                        ...pendingLog,
                                                                                                        [log.id]: { ...pendingLog[log.id], startDate: e.target.value }
                                                                                                    });
                                                                                                }}
                                                                                                onClick={(e) => (e.target as any).showPicker?.()}
                                                                                                className="flex-1 bg-background/50 border border-border/50 rounded-xl px-3 py-2 text-xs font-black outline-none custom-date-input invert-calendar-icon cursor-pointer"
                                                                                            />
                                                                                        </div>
                                                                                        <div className="flex items-center gap-6">
                                                                                            <div className="w-24 flex items-center gap-2 text-xs font-black text-muted-foreground/60">
                                                                                                <Calendar size={14} /> 마감일
                                                                                            </div>
                                                                                            <input
                                                                                                type="date"
                                                                                                readOnly={user?.role !== log.from}
                                                                                                value={pendingLog[log.id]?.endDate ?? log.endDate ?? ''}
                                                                                                onChange={(e) => {
                                                                                                    setPendingLog({
                                                                                                        ...pendingLog,
                                                                                                        [log.id]: { ...pendingLog[log.id], endDate: e.target.value }
                                                                                                    });
                                                                                                }}
                                                                                                onClick={(e) => (e.target as any).showPicker?.()}
                                                                                                className="flex-1 bg-background/50 border border-border/50 rounded-xl px-3 py-2 text-xs font-black outline-none custom-date-input invert-calendar-icon cursor-pointer"
                                                                                            />
                                                                                        </div>
                                                                                    </div>

                                                                                    {/* Priority */}
                                                                                    <div className="flex items-center gap-6">
                                                                                        <div className="w-24 flex items-center gap-2 text-xs font-black text-muted-foreground/60">
                                                                                            <Flag size={14} /> 우선순위
                                                                                        </div>
                                                                                        <div className="flex-1 flex gap-2">
                                                                                            {priorityOptions.map(opt => (
                                                                                                <button
                                                                                                    key={opt.value}
                                                                                                    disabled={user?.role !== log.from}
                                                                                                    onClick={() => {
                                                                                                        setPendingLog({
                                                                                                            ...pendingLog,
                                                                                                            [log.id]: { ...pendingLog[log.id], priority: opt.value as any }
                                                                                                        });
                                                                                                    }}
                                                                                                    className={`px-3 py-1 rounded-lg text-[9px] font-black border transition-all ${(pendingLog[log.id]?.priority ?? log.priority ?? '보통') === opt.value
                                                                                                        ? `${opt.color} ${opt.textColor} border-current shadow-sm`
                                                                                                        : 'bg-background/50 border-transparent text-muted-foreground hover:bg-muted'
                                                                                                        }`}
                                                                                                >
                                                                                                    {opt.label}
                                                                                                </button>
                                                                                            ))}
                                                                                        </div>
                                                                                    </div>

                                                                                    {/* Progress */}
                                                                                    <div className="flex items-center gap-6">
                                                                                        <div className="w-24 flex items-center gap-2 text-xs font-black text-muted-foreground/60">
                                                                                            <BarChart3 size={14} /> 진척도
                                                                                        </div>
                                                                                        <div className="flex-1 flex items-center gap-4">
                                                                                            <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden flex items-center px-1">
                                                                                                <input
                                                                                                    type="range"
                                                                                                    min="0"
                                                                                                    max="100"
                                                                                                    step="10"
                                                                                                    disabled={user?.role !== log.from}
                                                                                                    value={pendingLog[log.id]?.progress ?? log.progress ?? 0}
                                                                                                    onChange={(e) => {
                                                                                                        setPendingLog({
                                                                                                            ...pendingLog,
                                                                                                            [log.id]: { ...pendingLog[log.id], progress: parseInt(e.target.value) }
                                                                                                        });
                                                                                                    }}
                                                                                                    className="w-full h-1 bg-transparent appearance-none cursor-pointer accent-primary"
                                                                                                />
                                                                                            </div>
                                                                                            <span className="text-xs font-black text-primary w-8 text-center">
                                                                                                {pendingLog[log.id]?.progress ?? log.progress ?? 0}%
                                                                                            </span>
                                                                                        </div>
                                                                                    </div>
                                                                                </div>

                                                                                <div className="flex items-center justify-between mb-4">
                                                                                    <div className="flex items-center gap-3">
                                                                                        <span className="text-[10px] font-black text-foreground/40 uppercase tracking-tight">상태 및 관리</span>
                                                                                        {section.type === 'history' && (
                                                                                            <div className="flex bg-background/50 rounded-lg p-0.5 border border-border/50 shrink-0">
                                                                                                {(['요청', '진행', '완료'] as const).map(s => (
                                                                                                    <button
                                                                                                        key={s}
                                                                                                        disabled={user?.role !== log.from}
                                                                                                        onClick={(e) => {
                                                                                                            e.stopPropagation();
                                                                                                            setPendingLog({
                                                                                                                ...pendingLog,
                                                                                                                [log.id]: { ...pendingLog[log.id], status: s }
                                                                                                            });
                                                                                                        }}
                                                                                                        className={`px-2 py-1 text-[9px] font-black rounded-md transition-all ${(pendingLog[log.id]?.status ?? log.status) === s ? 'bg-primary text-white shadow-sm scale-105' : 'text-primary/40 hover:bg-primary/10 hover:text-primary'} ${user?.role !== log.from ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                                                                    >
                                                                                                        {s}
                                                                                                    </button>
                                                                                                ))}
                                                                                            </div>
                                                                                        )}
                                                                                    </div>
                                                                                    <div className="flex items-center gap-2">
                                                                                        {user?.role === log.from && log.id in pendingLog && (
                                                                                            <button
                                                                                                onClick={() => {
                                                                                                    updateLogItem(log.id, pendingLog[log.id]);
                                                                                                    const { [log.id]: _, ...rest } = pendingLog;
                                                                                                    setPendingLog(rest);
                                                                                                }}
                                                                                                className="px-3 py-1 bg-purple-500 text-white rounded-lg text-[10px] font-black hover:bg-purple-600 transition-all flex items-center gap-1 shadow-sm"
                                                                                            >
                                                                                                <CheckCircle2 size={10} /> 기록 등록
                                                                                            </button>
                                                                                        )}
                                                                                        {user?.role !== log.from && (
                                                                                            <span className="text-[9px] text-muted-foreground opacity-60 font-bold italic">작성자만 수정 가능</span>
                                                                                        )}
                                                                                    </div>
                                                                                </div>

                                                                                {/* Attachments Section */}
                                                                                <div className="mt-4 pt-4 border-t border-border/50">
                                                                                    <div className="flex items-center justify-between mb-2">
                                                                                        <div className="flex items-center gap-2">
                                                                                            <div className="text-[10px] font-black text-primary uppercase tracking-tighter">첨부파일</div>
                                                                                            {(pendingLog[log.id]?.attachments ?? log.attachments ?? []).length > 0 && (
                                                                                                <button
                                                                                                    onClick={() => handleDownloadAll(pendingLog[log.id]?.attachments ?? log.attachments)}
                                                                                                    className="flex items-center gap-1 text-[9px] font-bold text-primary/60 hover:text-primary transition-colors ml-2 px-1.5 py-0.5 hover:bg-primary/5 rounded"
                                                                                                >
                                                                                                    <Download size={10} /> 전체 다운로드 ({(pendingLog[log.id]?.attachments ?? log.attachments ?? []).length})
                                                                                                </button>
                                                                                            )}
                                                                                        </div>
                                                                                        {user?.role === log.from && (
                                                                                            <label className="cursor-pointer px-2 py-1 bg-primary/10 text-primary rounded-md text-[9px] font-black hover:bg-primary/20 transition-all">
                                                                                                + 파일 추가
                                                                                                <input
                                                                                                    type="file"
                                                                                                    className="hidden"
                                                                                                    onChange={(e) => {
                                                                                                        const file = e.target.files?.[0];
                                                                                                        if (file) {
                                                                                                            const reader = new FileReader();
                                                                                                            reader.onload = (event) => {
                                                                                                                const newAttachment: LogItem['attachments'] extends undefined ? never : NonNullable<LogItem['attachments']>[number] = {
                                                                                                                    name: file.name,
                                                                                                                    size: `${(file.size / 1024).toFixed(1)} KB`,
                                                                                                                    type: file.type,
                                                                                                                    dataUrl: event.target?.result as string,
                                                                                                                    uploadedBy: user?.role || '지원'
                                                                                                                };
                                                                                                                const currentAttachments = pendingLog[log.id]?.attachments ?? log.attachments ?? [];
                                                                                                                setPendingLog({
                                                                                                                    ...pendingLog,
                                                                                                                    [log.id]: { ...pendingLog[log.id], attachments: [...currentAttachments, newAttachment] }
                                                                                                                });
                                                                                                            };
                                                                                                            reader.readAsDataURL(file);
                                                                                                        }
                                                                                                    }}
                                                                                                />
                                                                                            </label>
                                                                                        )}
                                                                                    </div>
                                                                                    <div className="flex flex-wrap gap-2">
                                                                                        {(pendingLog[log.id]?.attachments ?? log.attachments ?? []).length === 0 ? (
                                                                                            <p className="text-[10px] text-muted-foreground/50 italic">첨부된 파일이 없습니다.</p>
                                                                                        ) : (
                                                                                            (pendingLog[log.id]?.attachments ?? log.attachments ?? []).map((file, fidx) => (
                                                                                                <div key={fidx} className="flex items-center gap-2 px-3 py-1.5 bg-background/80 border border-border/50 rounded-xl group">
                                                                                                    <div className="w-6 h-6 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                                                                                                        <span className="text-[8px] font-black uppercase">{file.name.split('.').pop()}</span>
                                                                                                    </div>
                                                                                                    <div className="flex flex-col">
                                                                                                        <div className="flex items-center gap-1.5">
                                                                                                            <span className="text-[10px] font-bold text-foreground/80 leading-tight">{file.name}</span>
                                                                                                            <span className="text-[8px] font-black text-primary/50">BY {file.uploadedBy}</span>
                                                                                                        </div>
                                                                                                        <span className="text-[8px] text-muted-foreground">{file.size}</span>
                                                                                                    </div>
                                                                                                    <div className="flex items-center gap-1 ml-auto">
                                                                                                        {file.dataUrl ? (
                                                                                                            <button
                                                                                                                onClick={() => {
                                                                                                                    const link = document.createElement('a');
                                                                                                                    link.href = file.dataUrl!;
                                                                                                                    link.download = file.name;
                                                                                                                    document.body.appendChild(link);
                                                                                                                    link.click();
                                                                                                                    document.body.removeChild(link);
                                                                                                                }}
                                                                                                                className="p-1 text-muted-foreground/40 hover:text-primary hover:bg-primary/10 rounded transition-all"
                                                                                                                title="다운로드"
                                                                                                            >
                                                                                                                <Download size={12} />
                                                                                                            </button>
                                                                                                        ) : (
                                                                                                            <div className="p-1 text-rose-500/40" title="데이터 손실됨 (용량 초과)">
                                                                                                                <AlertCircle size={10} />
                                                                                                            </div>
                                                                                                        )}
                                                                                                        {user?.role === file.uploadedBy && (
                                                                                                            <button
                                                                                                                onClick={() => {
                                                                                                                    const currentAttachments = pendingLog[log.id]?.attachments ?? log.attachments ?? [];
                                                                                                                    setPendingLog({
                                                                                                                        ...pendingLog,
                                                                                                                        [log.id]: { ...pendingLog[log.id], attachments: currentAttachments.filter((_, i) => i !== fidx) }
                                                                                                                    });
                                                                                                                }}
                                                                                                                className="p-1 text-muted-foreground/40 hover:text-rose-500 hover:bg-rose-500/10 rounded transition-all"
                                                                                                                title="삭제"
                                                                                                            >
                                                                                                                <X size={12} />
                                                                                                            </button>
                                                                                                        )}
                                                                                                    </div>
                                                                                                </div>
                                                                                            ))
                                                                                        )}
                                                                                    </div>
                                                                                </div>

                                                                                {/* Comments Section */}
                                                                                <div className="mt-6 pt-6 border-t border-border/50">
                                                                                    <div className="flex items-center justify-between mb-4">
                                                                                        <div className="flex items-center gap-2">
                                                                                            <MessageCircle size={14} className="text-primary" />
                                                                                            <div className="text-[10px] font-black text-primary uppercase tracking-tighter">진행상황 댓글</div>
                                                                                            <span className="text-[9px] font-bold text-muted-foreground/40">({(log.comments || []).length})</span>
                                                                                        </div>
                                                                                    </div>

                                                                                    {/* Comment List */}
                                                                                    <div className="space-y-3 mb-4">
                                                                                        {(log.comments || []).length === 0 ? (
                                                                                            <p className="text-[10px] text-muted-foreground/50 italic text-center py-4">아직 댓글이 없습니다. 진행상황을 공유해보세요.</p>
                                                                                        ) : (
                                                                                            (log.comments || []).map((comment) => (
                                                                                                <div key={comment.id} className="bg-background/50 border border-border/50 rounded-xl p-3 group hover:border-primary/20 transition-all">
                                                                                                    <div className="flex items-start justify-between mb-2">
                                                                                                        <div className="flex items-center gap-2">
                                                                                                            <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                                                                                                                <span className="text-[9px] font-black text-primary">{comment.author[0]}</span>
                                                                                                            </div>
                                                                                                            <div className="flex flex-col">
                                                                                                                <span className="text-[10px] font-black text-foreground">{comment.author}</span>
                                                                                                                <span className="text-[8px] text-muted-foreground/60">{comment.timestamp}</span>
                                                                                                            </div>
                                                                                                        </div>
                                                                                                        {user?.role === comment.author && (
                                                                                                            <button
                                                                                                                onClick={() => {
                                                                                                                    if (confirm('이 댓글을 삭제하시겠습니까?')) {
                                                                                                                        const updatedComments = (log.comments || []).filter(c => c.id !== comment.id);
                                                                                                                        updateLogItem(log.id, { comments: updatedComments });
                                                                                                                    }
                                                                                                                }}
                                                                                                                className="opacity-0 group-hover:opacity-100 p-1 text-muted-foreground/40 hover:text-rose-500 hover:bg-rose-500/10 rounded transition-all"
                                                                                                            >
                                                                                                                <X size={12} />
                                                                                                            </button>
                                                                                                        )}
                                                                                                    </div>
                                                                                                    <p className="text-[11px] text-foreground/80 leading-relaxed whitespace-pre-wrap">{comment.content}</p>
                                                                                                </div>
                                                                                            ))
                                                                                        )}
                                                                                    </div>

                                                                                    {/* Add Comment Form */}
                                                                                    <div className="bg-muted/30 border border-border/50 rounded-xl p-3">
                                                                                        <textarea
                                                                                            placeholder={`${user?.role || '담당자'}님, 진행상황을 공유해주세요...`}
                                                                                            className="w-full min-h-[60px] bg-background/50 border border-border/50 rounded-lg p-2 text-[11px] font-medium outline-none resize-none focus:ring-1 focus:ring-primary/20 transition-all leading-relaxed placeholder:text-muted-foreground/40"
                                                                                            onKeyDown={(e) => {
                                                                                                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                                                                                                    const content = e.currentTarget.value.trim();
                                                                                                    if (content) {
                                                                                                        const newComment: Comment = {
                                                                                                            id: `comment-${Date.now()}`,
                                                                                                            content,
                                                                                                            author: user?.role || '지원',
                                                                                                            timestamp: new Date().toLocaleString('ko-KR', {
                                                                                                                year: 'numeric',
                                                                                                                month: '2-digit',
                                                                                                                day: '2-digit',
                                                                                                                hour: '2-digit',
                                                                                                                minute: '2-digit'
                                                                                                            })
                                                                                                        };
                                                                                                        const updatedComments = [...(log.comments || []), newComment];
                                                                                                        updateLogItem(log.id, { comments: updatedComments });
                                                                                                        e.currentTarget.value = '';
                                                                                                    }
                                                                                                }
                                                                                            }}
                                                                                        />
                                                                                        <div className="flex items-center justify-between mt-2">
                                                                                            <span className="text-[9px] text-muted-foreground/50 font-medium">Ctrl + Enter로 등록</span>
                                                                                            <button
                                                                                                onClick={(e) => {
                                                                                                    const textarea = e.currentTarget.parentElement?.previousElementSibling as HTMLTextAreaElement;
                                                                                                    const content = textarea?.value.trim();
                                                                                                    if (content) {
                                                                                                        const newComment: Comment = {
                                                                                                            id: `comment-${Date.now()}`,
                                                                                                            content,
                                                                                                            author: user?.role || '지원',
                                                                                                            timestamp: new Date().toLocaleString('ko-KR', {
                                                                                                                year: 'numeric',
                                                                                                                month: '2-digit',
                                                                                                                day: '2-digit',
                                                                                                                hour: '2-digit',
                                                                                                                minute: '2-digit'
                                                                                                            })
                                                                                                        };
                                                                                                        const updatedComments = [...(log.comments || []), newComment];
                                                                                                        updateLogItem(log.id, { comments: updatedComments });
                                                                                                        if (textarea) textarea.value = '';
                                                                                                    }
                                                                                                }}
                                                                                                className="px-3 py-1.5 bg-primary text-white rounded-lg text-[10px] font-black hover:bg-primary/90 transition-all flex items-center gap-1.5"
                                                                                            >
                                                                                                <MessageCircle size={10} />
                                                                                                댓글 등록
                                                                                            </button>
                                                                                        </div>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </motion.div>
                                                                )}
                                                            </AnimatePresence>
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        </section>
                                    ))}

                                    {/* Feedback Q&A Section - Only visible when status is '피드백' */}
                                    {selectedTask.task.status === '피드백' && (
                                        <section className="space-y-6 pt-6 border-t-2 border-dashed border-amber-500/20">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => setIsSummaryOpen(!isSummaryOpen)}
                                                    className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-black transition-all border-2 ${isSummaryOpen ? 'bg-amber-500 text-white border-amber-500 shadow-lg shadow-amber-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20 hover:bg-amber-500/20'}`}
                                                >
                                                    <History size={14} /> 피드백 요약보기
                                                </button>
                                                <button
                                                    onClick={addFeedback}
                                                    className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 text-white rounded-full text-xs font-bold hover:bg-amber-600 transition-all shadow-lg shadow-amber-500/20"
                                                >
                                                    <X size={14} className="rotate-45" /> 질문 추가
                                                </button>
                                            </div>

                                            {/* Inline Summary Area */}
                                            <AnimatePresence>
                                                {isSummaryOpen && (
                                                    <motion.div
                                                        initial={{ height: 0, opacity: 0 }}
                                                        animate={{ height: 'auto', opacity: 1 }}
                                                        exit={{ height: 0, opacity: 0 }}
                                                        className="overflow-hidden"
                                                    >
                                                        <div className="bg-amber-500/5 rounded-3xl border-2 border-amber-500/20 p-8 mb-8 relative">
                                                            <div className="absolute top-4 right-4 flex gap-2">
                                                                <button
                                                                    onClick={() => {
                                                                        const summary = (selectedTask.task.feedback || []).map(fb => (
                                                                            `[${fb.from} → ${fb.target}] ${fb.title}\nQ: ${fb.question}\nA: ${fb.answer || '(미답변)'}\n`
                                                                        )).join('\n---\n\n');
                                                                        navigator.clipboard.writeText(summary);
                                                                        alert('클립보드에 요약이 복사되었습니다.');
                                                                    }}
                                                                    className="p-2 bg-amber-500/10 text-amber-600 rounded-xl hover:bg-amber-500/20 transition-all"
                                                                    title="전체 복사"
                                                                >
                                                                    <History size={16} />
                                                                </button>
                                                            </div>
                                                            <h4 className="text-sm font-black text-amber-600 mb-6 flex items-center gap-2">
                                                                <History size={16} /> Q&A 피드백 전체 요약
                                                            </h4>
                                                            <div className="grid gap-4">
                                                                {(selectedTask.task.feedback || []).length === 0 ? (
                                                                    <p className="text-center py-8 text-amber-600/40 font-bold text-sm">등록된 피드백 내역이 없습니다.</p>
                                                                ) : (
                                                                    (selectedTask.task.feedback || []).slice().reverse().map((fb) => (
                                                                        <div key={fb.id} className="bg-background/40 rounded-2xl p-4 border border-amber-500/10">
                                                                            <div className="flex items-center gap-2 mb-2">
                                                                                <span className="text-[9px] font-black bg-amber-500 text-white px-1.5 py-0.5 rounded cursor-default">
                                                                                    {fb.from} → {fb.target}
                                                                                </span>
                                                                                <span className="font-bold text-xs text-amber-900/80 dark:text-amber-100/80">{fb.title || '(제목 없음)'}</span>
                                                                            </div>
                                                                            <div className="pl-2 border-l-2 border-amber-500/10 space-y-1">
                                                                                <p className="text-xs text-muted-foreground line-clamp-1 italic"><span className="text-amber-500 font-bold not-italic">Q:</span> {fb.question || '질문 없음'}</p>
                                                                                {fb.answer && <p className="text-xs text-muted-foreground line-clamp-1"><span className="text-emerald-500 font-bold">A:</span> {fb.answer}</p>}
                                                                            </div>
                                                                        </div>
                                                                    ))
                                                                )}
                                                            </div>
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>


                                            <div className="space-y-3">
                                                {(selectedTask.task.feedback || []).length === 0 ? (
                                                    <div className="p-10 border-2 border-dashed border-amber-500/10 rounded-3xl text-center text-amber-600/30 text-xs font-bold italic">
                                                        등록된 피드백 질문이 없습니다. 질문 대상을 선택하고 궁금한 점을 기록해 보세요.
                                                    </div>
                                                ) : (
                                                    (selectedTask.task.feedback || []).map((fb, index) => (
                                                        <div key={fb.id} className={`border border-amber-500/20 rounded-xl overflow-hidden transition-all ${expandedLogId === fb.id ? 'bg-amber-500/10 ring-1 ring-amber-500/30' : 'bg-amber-500/5 hover:border-amber-500/40 hover:bg-amber-500/10'}`}>
                                                            <div
                                                                className="px-4 py-3 flex items-center gap-4 cursor-pointer transition-colors"
                                                                onClick={() => {
                                                                    if (expandedLogId === fb.id) {
                                                                        if (pendingFeedback[fb.id]) {
                                                                            updateFeedback(fb.id, pendingFeedback[fb.id]);
                                                                            // Manually clear pending since updateFeedback might not clean up if we change implementation details
                                                                            setPendingFeedback(prev => {
                                                                                const next = { ...prev };
                                                                                delete next[fb.id];
                                                                                return next;
                                                                            });
                                                                        }
                                                                        setExpandedLogId(null);
                                                                    } else {
                                                                        setExpandedLogId(fb.id);
                                                                    }
                                                                }}
                                                            >
                                                                <div className="text-[10px] font-black text-amber-600/40 w-8 text-center">
                                                                    {(selectedTask.task.feedback || []).length - index}
                                                                </div>
                                                                <div className="flex-1 flex items-center gap-3 min-w-0">
                                                                    {expandedLogId === fb.id ? (
                                                                        <>
                                                                            <div className="flex flex-col gap-2 flex-1">
                                                                                <div className="flex items-center gap-2">
                                                                                    <span className="text-[10px] font-black text-muted-foreground uppercase">답변 대상:</span>
                                                                                    <div className="flex bg-background/50 rounded-lg p-0.5 border border-border/50 shrink-0">
                                                                                        {(['대표', '실장', '팀장', '지원'] as const).map(role => (
                                                                                            <button
                                                                                                key={role}
                                                                                                disabled={user?.role !== fb.from}
                                                                                                onClick={(e) => {
                                                                                                    e.stopPropagation();
                                                                                                    setPendingFeedback({
                                                                                                        ...pendingFeedback,
                                                                                                        [fb.id]: { ...pendingFeedback[fb.id], target: role }
                                                                                                    });
                                                                                                }}
                                                                                                className={`px-2 py-1 text-[10px] font-black rounded-md transition-all ${(pendingFeedback[fb.id]?.target ?? fb.target) === role ? 'bg-amber-500 text-white shadow-sm scale-105' : 'text-amber-600/40 hover:bg-amber-500/10 hover:text-amber-600'} ${user?.role !== fb.from ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                                                            >
                                                                                                {role}
                                                                                            </button>
                                                                                        ))}
                                                                                    </div>
                                                                                </div>
                                                                                <input
                                                                                    autoFocus={fb.title === ''}
                                                                                    readOnly={user?.role !== fb.from}
                                                                                    value={pendingFeedback[fb.id]?.title ?? fb.title ?? ''}
                                                                                    placeholder="요청 제목 입력..."
                                                                                    onClick={(e) => e.stopPropagation()}
                                                                                    onChange={(e) => {
                                                                                        setPendingFeedback({
                                                                                            ...pendingFeedback,
                                                                                            [fb.id]: { ...pendingFeedback[fb.id], title: e.target.value }
                                                                                        });
                                                                                    }}
                                                                                    onKeyDown={(e) => {
                                                                                        if (e.key === 'Enter') {
                                                                                            if (pendingFeedback[fb.id]) {
                                                                                                updateFeedback(fb.id, pendingFeedback[fb.id]);
                                                                                                setPendingFeedback(prev => {
                                                                                                    const next = { ...prev };
                                                                                                    delete next[fb.id];
                                                                                                    return next;
                                                                                                });
                                                                                            }
                                                                                            setExpandedLogId(null);
                                                                                        }
                                                                                    }}
                                                                                    className={`flex-1 font-extrabold text-sm bg-background/50 border border-border/50 rounded-lg px-3 py-1 outline-none transition-all placeholder:text-amber-600/20 ${user?.role === fb.from ? 'focus:ring-1 focus:ring-amber-500/30' : 'cursor-default'}`}
                                                                                />
                                                                            </div>
                                                                        </>
                                                                    ) : (
                                                                        <>
                                                                            <div className="flex items-center gap-1">
                                                                                <div className="text-[10px] font-black text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded-md whitespace-nowrap border border-amber-500/20">
                                                                                    {fb.from || '익명'}
                                                                                </div>
                                                                                <ArrowRight size={10} className="text-amber-600/30" />
                                                                                <div className="text-[10px] font-black text-white bg-amber-500 px-2 py-0.5 rounded-md whitespace-nowrap shadow-sm">
                                                                                    {fb.target}
                                                                                </div>
                                                                            </div>
                                                                            <h6 className="flex-1 font-bold text-sm truncate tracking-tight text-amber-900/90 dark:text-amber-100/90">
                                                                                {fb.title || '(질문 제목 없음)'}
                                                                            </h6>
                                                                            <span className="text-[10px] font-bold text-amber-600/40">{fb.date}</span>
                                                                        </>
                                                                    )}
                                                                </div>
                                                                <div className="flex items-center gap-2">
                                                                    <button
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            deleteFeedback(fb.id);
                                                                        }}
                                                                        className="p-1.5 text-amber-600/40 hover:text-rose-500 hover:bg-rose-500/10 rounded-md transition-all"
                                                                    >
                                                                        <X size={14} />
                                                                    </button>
                                                                    <ChevronRight size={14} className={`text-amber-600/40 transition-transform ${expandedLogId === fb.id ? 'rotate-90' : ''}`} />
                                                                </div>
                                                            </div>

                                                            <AnimatePresence>
                                                                {expandedLogId === fb.id && (
                                                                    <motion.div
                                                                        initial={{ height: 0, opacity: 0 }}
                                                                        animate={{ height: 'auto', opacity: 1 }}
                                                                        exit={{ height: 0, opacity: 0 }}
                                                                        className="overflow-hidden"
                                                                    >
                                                                        <div className="px-5 pb-5 ml-14 space-y-4">
                                                                            <div className="relative pt-4 border-t border-amber-500/20">
                                                                                <div className="absolute top-0 left-0 w-8 h-[1px] bg-amber-500" />

                                                                                <div className="space-y-4 pt-2">
                                                                                    {/* Detailed Question */}
                                                                                    <div className="space-y-2">
                                                                                        <div className="flex items-center justify-between gap-2 text-[10px] font-black text-amber-600">
                                                                                            <div className="flex items-center gap-2">
                                                                                                <div className="w-4 h-4 rounded-full bg-amber-500/20 flex items-center justify-center">Q</div>
                                                                                                질문 내용 ({fb.from} 작성)
                                                                                            </div>
                                                                                            <div className="flex items-center gap-3">
                                                                                                {user?.role === fb.from && (pendingFeedback[fb.id]?.question !== undefined || pendingFeedback[fb.id]?.title !== undefined) && (
                                                                                                    <button
                                                                                                        onClick={() => {
                                                                                                            updateFeedback(fb.id, pendingFeedback[fb.id]);
                                                                                                            const { [fb.id]: _, ...rest } = pendingFeedback;
                                                                                                            setPendingFeedback(rest);
                                                                                                        }}
                                                                                                        className="px-3 py-1 rounded-lg bg-amber-500 text-white text-[10px] font-black hover:bg-amber-600 transition-all shadow-sm flex items-center gap-1"
                                                                                                    >
                                                                                                        <CheckCircle2 size={10} /> 질문 등록
                                                                                                    </button>
                                                                                                )}
                                                                                                {user?.role !== fb.from && (
                                                                                                    <span className="text-[9px] text-muted-foreground opacity-60">작성자만 수정 가능</span>
                                                                                                )}
                                                                                            </div>
                                                                                        </div>
                                                                                        <textarea
                                                                                            readOnly={user?.role !== fb.from}
                                                                                            value={pendingFeedback[fb.id]?.question ?? fb.question ?? ''}
                                                                                            onChange={(e) => {
                                                                                                setPendingFeedback({
                                                                                                    ...pendingFeedback,
                                                                                                    [fb.id]: { ...pendingFeedback[fb.id], question: e.target.value }
                                                                                                });
                                                                                            }}
                                                                                            placeholder="질문 내용을 구체적으로 입력하세요..."
                                                                                            className={`w-full min-h-[80px] bg-background/50 border border-amber-500/10 rounded-xl p-4 text-sm font-medium outline-none resize-none leading-relaxed transition-all ${user?.role === fb.from ? 'focus:ring-2 focus:ring-amber-500/20' : 'cursor-default opacity-80'}`}
                                                                                        />
                                                                                    </div>

                                                                                    {/* Detailed Answer */}
                                                                                    <div className="space-y-2">
                                                                                        <div className="flex items-center justify-between gap-2 text-[10px] font-black text-emerald-600">
                                                                                            <div className="flex items-center gap-2">
                                                                                                <div className="w-4 h-4 rounded-full bg-emerald-500/20 flex items-center justify-center">A</div>
                                                                                                답변 기록 ({fb.target} 전용)
                                                                                            </div>
                                                                                            <div className="flex items-center gap-3">
                                                                                                {user?.role === fb.target && pendingFeedback[fb.id]?.answer !== undefined && (
                                                                                                    <button
                                                                                                        onClick={() => {
                                                                                                            updateFeedback(fb.id, { answer: pendingFeedback[fb.id].answer });
                                                                                                            const newPending = { ...pendingFeedback };
                                                                                                            delete newPending[fb.id].answer;
                                                                                                            if (Object.keys(newPending[fb.id]).length === 0) {
                                                                                                                delete newPending[fb.id];
                                                                                                            }
                                                                                                            setPendingFeedback(newPending);
                                                                                                        }}
                                                                                                        className="px-3 py-1 rounded-lg bg-emerald-500 text-white text-[10px] font-black hover:bg-emerald-600 transition-all shadow-sm flex items-center gap-1"
                                                                                                    >
                                                                                                        <CheckCircle2 size={10} /> 답변 등록
                                                                                                    </button>
                                                                                                )}
                                                                                                {user?.role !== fb.target && (
                                                                                                    <span className="text-[9px] text-muted-foreground opacity-60">답변자({fb.target})만 수정 가능</span>
                                                                                                )}
                                                                                            </div>
                                                                                        </div>
                                                                                        <textarea
                                                                                            readOnly={user?.role !== fb.target}
                                                                                            value={pendingFeedback[fb.id]?.answer ?? fb.answer ?? ''}
                                                                                            onChange={(e) => {
                                                                                                setPendingFeedback({
                                                                                                    ...pendingFeedback,
                                                                                                    [fb.id]: { ...pendingFeedback[fb.id], answer: e.target.value }
                                                                                                });
                                                                                            }}
                                                                                            placeholder={user?.role === fb.target ? "답변 내용을 입력하세요..." : "아직 답변이 등록되지 않았습니다."}
                                                                                            className={`w-full min-h-[80px] bg-background/50 border border-emerald-500/10 rounded-xl p-4 text-sm font-medium outline-none resize-none leading-relaxed transition-all ${user?.role === fb.target ? 'focus:ring-2 focus:ring-emerald-500/20' : 'cursor-default opacity-80'}`}
                                                                                        />
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </motion.div>
                                                                )}
                                                            </AnimatePresence>
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        </section>
                                    )}
                                </div>
                            </div>

                            <div className="p-8 border-t border-border bg-muted/10 flex items-center justify-between">
                                <div className="flex items-center gap-2 text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                    실제 실시간 자동 저장 중
                                </div>
                                <button
                                    onClick={() => {
                                        if (!selectedTask.task.assignees || selectedTask.task.assignees.length === 0 || !selectedTask.task.endDate) {
                                            alert('담당자와 마감일은 필수 항목입니다.');
                                            return;
                                        }
                                        setSelectedTask(null);
                                    }}
                                    className="px-8 py-3 bg-primary text-white rounded-2xl font-black text-sm shadow-lg shadow-primary/20 hover:scale-105 transition-all"
                                >
                                    저장 및 닫기
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div >
    );
}
