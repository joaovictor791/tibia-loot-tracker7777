import React from 'react';
import { HuntSession } from '../types';

interface SessionListProps {
  sessions: HuntSession[];
  onDelete: (id: string) => void;
}

export const SessionList: React.FC<SessionListProps> = ({ sessions, onDelete }) => {
  if (sessions.length === 0) {
    return (
      <div className="text-center py-12 bg-slate-800 rounded-xl border border-slate-700 border-dashed">
        <p className="text-slate-400">No sessions recorded yet. Paste your first log above!</p>
      </div>
    );
  }

  // Sort descending by timestamp
  const sortedSessions = [...sessions].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-lg overflow-hidden">
      <div className="p-6 border-b border-slate-700">
        <h3 className="text-lg font-semibold text-white">Recent Sessions</h3>
      </div>
      <div className="divide-y divide-slate-700">
        {sortedSessions.map((session) => {
           const isProfit = session.balance >= 0;
           return (
            <div key={session.id} className="p-4 hover:bg-slate-750 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <span className="text-slate-300 font-medium">
                    {new Date(session.timestamp).toLocaleDateString()}
                  </span>
                  <span className="text-xs text-slate-500 bg-slate-900 px-2 py-0.5 rounded-full">
                    {new Date(session.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </span>
                  <span className="text-xs text-indigo-300 bg-indigo-900/30 px-2 py-0.5 rounded-full border border-indigo-900">
                    {session.sessionDuration}
                  </span>
                </div>
                <div className="text-sm text-slate-400 flex flex-wrap gap-4">
                  <span>Loot: <span className="text-yellow-500">{new Intl.NumberFormat('pt-BR').format(session.loot)}</span></span>
                  <span>Supplies: <span className="text-red-400">{new Intl.NumberFormat('pt-BR').format(session.supplies)}</span></span>
                  <span>XP: <span className="text-blue-400">{new Intl.NumberFormat('pt-BR').format(session.xpGain)}</span></span>
                </div>
                {session.notes && <p className="text-xs text-slate-500 mt-1 italic">AI Insight: {session.notes}</p>}
              </div>

              <div className="flex items-center gap-6">
                 <div className="text-right">
                    <p className="text-xs text-slate-500 uppercase tracking-wide">Balance</p>
                    <p className={`text-xl font-bold ${isProfit ? 'text-green-400' : 'text-red-500'}`}>
                      {isProfit ? '+' : ''}{new Intl.NumberFormat('pt-BR').format(session.balance)}
                    </p>
                 </div>
                 <button 
                  onClick={() => onDelete(session.id)}
                  className="p-2 text-slate-500 hover:text-red-400 hover:bg-slate-700 rounded-full transition-colors"
                  title="Delete Session"
                 >
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                 </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
