// src/types/index.ts

export type AddictionType =
    | 'smoking'
    | 'alcohol'
    | 'drugs'
    | 'gaming'
    | 'social_media'
    | 'porn'
    | 'gambling'
    | 'junk_food'
    | 'other';

export interface Addiction {
    id: string;
    type: AddictionType;
    customName?: string; // for 'other' type
    sobrietyStartDate: string; // ISO date string
    isActive: boolean;
    createdAt: string;
}

export interface Urge {
    id: string;
    addictionId: string;
    startedAt: string;
    durationSeconds: number;
    resisted: boolean;
    pointsEarned: number;
    suggestedHobby?: string;
    createdAt: string;
}

export interface DailyCheckin {
    id: string;
    date: string; // YYYY-MM-DD
    moodScore: 1 | 2 | 3 | 4 | 5;
    notes?: string;
    createdAt: string;
}

export interface UserStats {
    totalPoints: number;
    currentStreak: number; // days
    longestStreak: number; // days
    totalUrgesResisted: number;
    totalUrges: number;
}

export interface AppState {
    // User data
    isOnboarded: boolean;
    addictions: Addiction[];
    urges: Urge[];
    checkins: DailyCheckin[];
    stats: UserStats;

    // Actions
    completeOnboarding: (addictions: Addiction[]) => void;
    addUrge: (urge: Urge) => void;
    addCheckin: (checkin: DailyCheckin) => void;
    updateStats: (points: number, resisted: boolean) => void;
    resetStreak: (addictionId: string) => void;
    setNewSobrietyDate: (addictionId: string, date: string) => void;
}