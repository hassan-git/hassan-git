import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@reclaimyou_data';

const defaultState = {
  user: null,
  points: 0,
  urgesResisted: 0,
  selectedHobbies: [],
  customHobbies: [],
  friends: [],
  timerMinutes: 5,
};

const AppContext = createContext();

export function AppProvider({ children }) {
  const [state, setState] = useState(defaultState);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadState();
  }, []);

  useEffect(() => {
    if (loaded) {
      saveState(state);
    }
  }, [state, loaded]);

  async function loadState() {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setState({ ...defaultState, ...parsed });
      }
    } catch (e) {
      // Start fresh on error
    }
    setLoaded(true);
  }

  async function saveState(data) {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      // Silent fail
    }
  }

  const setUser = useCallback((user) => {
    setState((prev) => ({ ...prev, user }));
  }, []);

  const addPoints = useCallback((amount) => {
    setState((prev) => ({ ...prev, points: prev.points + amount }));
  }, []);

  const incrementUrges = useCallback(() => {
    setState((prev) => ({ ...prev, urgesResisted: prev.urgesResisted + 1 }));
  }, []);

  const toggleHobby = useCallback((name) => {
    setState((prev) => {
      const index = prev.selectedHobbies.indexOf(name);
      if (index >= 0) {
        return {
          ...prev,
          selectedHobbies: prev.selectedHobbies.filter((n) => n !== name),
        };
      }
      return {
        ...prev,
        selectedHobbies: [...prev.selectedHobbies, name],
        points: prev.points + 5,
      };
    });
  }, []);

  const addCustomHobby = useCallback((name) => {
    setState((prev) => {
      const exists = prev.customHobbies.some(
        (h) => h.name.toLowerCase() === name.toLowerCase()
      );
      if (exists) return prev;
      return {
        ...prev,
        customHobbies: [...prev.customHobbies, { name, emoji: '\u2B50' }],
        selectedHobbies: [...prev.selectedHobbies, name],
        points: prev.points + 5,
      };
    });
  }, []);

  const removeCustomHobby = useCallback((name) => {
    setState((prev) => ({
      ...prev,
      customHobbies: prev.customHobbies.filter((h) => h.name !== name),
      selectedHobbies: prev.selectedHobbies.filter((n) => n !== name),
    }));
  }, []);

  const addFriend = useCallback((name) => {
    setState((prev) => {
      const exists = prev.friends.some(
        (f) => f.name.toLowerCase() === name.toLowerCase()
      );
      if (exists) return prev;
      return {
        ...prev,
        friends: [
          ...prev.friends,
          {
            name,
            points: Math.floor(Math.random() * 100),
            urges: Math.floor(Math.random() * 15),
            days: Math.floor(Math.random() * 60),
          },
        ],
      };
    });
  }, []);

  const removeFriend = useCallback((name) => {
    setState((prev) => ({
      ...prev,
      friends: prev.friends.filter((f) => f.name !== name),
    }));
  }, []);

  const setTimerMinutes = useCallback((minutes) => {
    setState((prev) => ({ ...prev, timerMinutes: minutes }));
  }, []);

  const resetAll = useCallback(async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setState(defaultState);
  }, []);

  const value = {
    ...state,
    loaded,
    setUser,
    addPoints,
    incrementUrges,
    toggleHobby,
    addCustomHobby,
    removeCustomHobby,
    addFriend,
    removeFriend,
    setTimerMinutes,
    resetAll,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
