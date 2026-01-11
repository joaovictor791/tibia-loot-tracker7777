export interface HuntSession {
  id: string;
  date: string; // ISO string
  timestamp: number;
  sessionDuration: string; // e.g. "01:30h"
  xpGain: number;
  xpPerHour: number;
  loot: number;
  supplies: number;
  balance: number;
  damage?: number;
  healing?: number;
  notes?: string;
}

export interface DaySummary {
  date: string;
  totalLoot: number;
  totalSupplies: number;
  totalBalance: number;
  totalXp: number;
  sessionsCount: number;
}

export enum TimeRange {
  TODAY = 'Today',
  YESTERDAY = 'Yesterday',
  WEEK = 'Last 7 Days',
  ALL = 'All Time'
}
