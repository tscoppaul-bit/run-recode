export type UserRole = '대표' | '실장' | '팀장' | '지원';

export interface User {
    id: string;
    name: string;
    role: UserRole;
}

export const AUTH_USERS: Record<string, User> = {
    '대표': { id: 'ceo', name: '대표', role: '대표' },
    '실장': { id: 'manager', name: '실장', role: '실장' },
    '팀장': { id: 'leader', name: '팀장', role: '팀장' },
    '지원': { id: 'support', name: '지원', role: '지원' },
};

export const DEFAULT_PASSWORD = '1234';
