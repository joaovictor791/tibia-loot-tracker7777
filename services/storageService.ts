import { HuntSession } from '../types';
import { APP_STORAGE_KEY } from '../constants';

export const saveSessions = (sessions: HuntSession[]): void => {
  try {
    localStorage.setItem(APP_STORAGE_KEY, JSON.stringify(sessions));
  } catch (e) {
    console.error("Failed to save sessions to local storage", e);
  }
};

export const loadSessions = (): HuntSession[] => {
  try {
    const data = localStorage.getItem(APP_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Failed to load sessions", e);
    return [];
  }
};
