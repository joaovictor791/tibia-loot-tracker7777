import React from 'react';
import { DaySummary } from '../types';

interface SummaryCardsProps {
  summary: DaySummary;
  label: string;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({ summary, label }) => {
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR').format(val);
  };

  const isProfit = summary.totalBalance >= 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
        <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider">Loot Total ({label})</h3>
        <p className="text-2xl font-bold text-yellow-400 mt-2">{formatCurrency(summary.totalLoot)}</p>
      </div>
      
      <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
        <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider">Supplies ({label})</h3>
        <p className="text-2xl font-bold text-red-400 mt-2">{formatCurrency(summary.totalSupplies)}</p>
      </div>

      <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg relative overflow-hidden">
        <div className={`absolute top-0 left-0 w-1 h-full ${isProfit ? 'bg-green-500' : 'bg-red-500'}`}></div>
        <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider">Balance ({label})</h3>
        <p className={`text-2xl font-bold mt-2 ${isProfit ? 'text-green-400' : 'text-red-500'}`}>
          {isProfit ? '+' : ''}{formatCurrency(summary.totalBalance)}
        </p>
      </div>

      <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
        <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider">XP Gained ({label})</h3>
        <p className="text-2xl font-bold text-blue-400 mt-2">{formatCurrency(summary.totalXp)}</p>
      </div>
    </div>
  );
};
