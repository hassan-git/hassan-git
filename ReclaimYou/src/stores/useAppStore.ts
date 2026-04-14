// src/stores/useAppStore.ts

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Addiction, Urge, DailyCheckin, UserStats, AppState } from '../types';

const initialStats: UserStats = {
    totalPoints: 0,
    currentStreak: 0,
    longestStreak: 0,
    totalUrgesResisted: 0,
    totalUrges: 0,
};

export const useAppStore = create<AppState>()(
    persist(
        (set, get) => ({
            // Initial state
            isOnboarded: false,
            addictions: [],
            urges: [],
            checkins: [],
            stats: initialStats,

            // Complete onboarding with selected addictions
            completeOnboarding: (addictions: Addiction[]) => {
                set({ isOnboarded: true, addictions });
            },

            // Log a new urge (resisted or not)
            addUrge: (urge: Urge) => {
                const state = get();
                set({
                    urges: [urge, ...state.urges],
                });
                // Update stats based on outcome
                get().updateStats(urge.pointsEarned, urge.resisted);
            },

            // Log a daily check-in
            addCheckin: (checkin: DailyCheckin) => {
                const state = get();
                // Replace if same date exists, otherwise add
                const existingIndex = state.checkins.findIndex(
                    (c) => c.date === checkin.date
                );
                if (existingIndex >= 0) {
                    const updated = [...state.checkins];
                    updated[existingIndex] = checkin;
                    set({ checkins: updated });
                } else {
                    set({ checkins: [checkin, ...state.checkins] });
                }
            },

            // Update points and streak stats
            updateStats: (points: number, resisted: boolean) => {
                const state = get();
                const newStats: UserStats = {
                    ...state.stats,
                    totalPoints: state.stats.totalPoints + points,
                    totalUrges: state.stats.totalUrges + 1,
                    totalUrgesResisted: resisted
                        ? state.stats.totalUrgesResisted + 1
                        : state.stats.totalUrgesResisted,
                };
                set({ stats: newStats });
            },

            // Reset streak when user relapses
            resetStreak: (addictionId: string) => {
                const state = get();
                const updatedAddictions = state.addictions.map((a) =>
                    a.id === addictionId
                        ? { ...a, sobrietyStartDate: new Date().toISOString() }
                        : a
                );
                set({ addictions: updatedAddictions });
            },

            // Set a new sobriety date (for editing or restarting)
            setNewSobrietyDate: (addictionId: string, date: string) => {
                const state = get();
                const updatedAddictions = state.addictions.map((a) =>
                    a.id === addictionId ? { ...a, sobrietyStartDate: date } : a
                );
                set({ addictions: updatedAddictions });
            },
        }),
        {
            name: 'reclaim-you-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);