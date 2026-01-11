import React, { useState, useEffect, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { HuntSession, DaySummary, TimeRange } from './types';
import { parseHuntLog, analyzeHunt } from './services/geminiService';
import { saveSessions, loadSessions } from './services/storageService';
import { SummaryCards } from './components/SummaryCards';
import { InputSection } from './components/InputSection';
import { SessionList } from './components/SessionList';
import { Charts } from './components/Charts';

function App() {
  const [sessions, setSessions] = useState<HuntSession[]>([]);
  const [timeRange, setTimeRange] = useState<TimeRange>(TimeRange.TODAY);
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load data on mount
  useEffect(() => {
    const loaded = loadSessions();
    setSessions(loaded);
  }, []);

  // Save data on changes
  useEffect(() => {
    saveSessions(sessions);
  }, [sessions]);

  const handleParse = async (text: string) => {
    setIsParsing(true);
    setError(null);
    try {
      const parsedData = await parseHuntLog(text);
      
      const newSession: HuntSession = {
        id: uuidv4(),
        date: new Date().toISOString(),
        timestamp: Date.now(),
        sessionDuration: parsedData.sessionDuration || '00:00',
        xpGain: parsedData.xpGain || 0,
        xpPerHour: parsedData.xpPerHour || 0,
        loot: parsedData.loot || 0,
        supplies: parsedData.supplies || 0,
        balance: parsedData.balance || 0,
        damage: parsedData.damage || 0,
        healing: parsedData.healing || 0,
      };

      // Get AI insight in background
      analyzeHunt(newSession).then(insight => {
        setSessions(prev => prev.map(s => s.id === newSession.id ? { ...s, notes: insight } : s));
      }).catch(err => console.error(err));

      setSessions(prev => [newSession, ...prev]);
    } catch (err: any) {
      setError(err.message || "Failed to parse log");
    } finally {
      setIsParsing(false);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Are you sure you want to delete this session?")) {
      setSessions(prev => prev.filter(s => s.id !== id));
    }
  };

  const filteredSessions = useMemo(() => {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    
    return sessions.filter(s => {
      const sTime = s.timestamp;
      if (timeRange === TimeRange.TODAY) {
        return sTime >= startOfDay;
      }
      if (timeRange === TimeRange.YESTERDAY) {
        const startOfYesterday = startOfDay - 86400000;
        return sTime >= startOfYesterday && sTime < startOfDay;
      }
      if (timeRange === TimeRange.WEEK) {
        const startOfWeek = startOfDay - (86400000 * 7);
        return sTime >= startOfWeek;
      }
      return true; // ALL
    });
  }, [sessions, timeRange]);

  const dailySummary: DaySummary = useMemo(() => {
    return filteredSessions.reduce((acc, curr) => ({
      date: new Date().toISOString(),
      totalLoot: acc.totalLoot + curr.loot,
      totalSupplies: acc.totalSupplies + curr.supplies,
      totalBalance: acc.totalBalance + curr.balance,
      totalXp: acc.totalXp + curr.xpGain,
      sessionsCount: acc.sessionsCount + 1
    }), {
      date: '',
      totalLoot: 0,
      totalSupplies: 0,
      totalBalance: 0,
      totalXp: 0,
      sessionsCount: 0
    });
  }, [filteredSessions]);

  return (
    <div className="min-h-screen bg-slate-900 pb-12">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-50 backdrop-blur-md bg-opacity-90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold">
              T
            </div>
            <h1 className="text-xl font-bold text-white tracking-tight">Tibia Loot Tracker</h1>
          </div>
          <div className="flex gap-2">
            {Object.values(TimeRange).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  timeRange === range 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-700'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Error Notification */}
        {error && (
          <div className="bg-red-900/50 border border-red-500/50 text-red-200 px-4 py-3 rounded-xl mb-6 flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="text-red-400 hover:text-white">&times;</button>
          </div>
        )}

        <SummaryCards summary={dailySummary} label={timeRange} />

        <InputSection onParse={handleParse} isParsing={isParsing} />

        <Charts sessions={sessions} />

        <SessionList sessions={filteredSessions} onDelete={handleDelete} />

      </main>
    </div>
  );
}

export default App;
