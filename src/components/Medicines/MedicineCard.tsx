import React from 'react';
import { 
  Pill, 
  Edit, 
  Trash2, 
  Clock, 
  AlertTriangle, 
  Calendar, 
  Check, 
  X,
  Plus,
  FileText
} from 'lucide-react';
import { Medicine } from '../../types';
import { formatTime } from '../../utils/dateUtils';

interface MedicineCardProps {
  medicine: Medicine;
  timeFormat12h: boolean;
  onEdit: (medicine: Medicine) => void;
  onDelete: (id: string) => void;
  onToggleActive: (id: string) => void;
  onRefillStock: (id: string, amount: number) => void;
}

export const MedicineCard: React.FC<MedicineCardProps> = ({
  medicine,
  timeFormat12h,
  onEdit,
  onDelete,
  onToggleActive,
  onRefillStock,
}) => {
  const isLowStock = medicine.stockCount <= medicine.refillThreshold;
  const stockPercentage = Math.min(100, Math.round((medicine.stockCount / (medicine.refillThreshold * 3 || 30)) * 100));

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'tablet': return { label: 'Tablet 💊', bg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' };
      case 'capsule': return { label: 'Capsule 💊', bg: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300' };
      case 'liquid': return { label: 'Liquid 🧪', bg: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300' };
      case 'drops': return { label: 'Drops 💧', bg: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-300' };
      case 'inhaler': return { label: 'Inhaler 🫁', bg: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300' };
      case 'injection': return { label: 'Injection 💉', bg: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300' };
      default: return { label: type, bg: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300' };
    }
  };

  const badge = getTypeBadge(medicine.type);

  return (
    <div className={`bg-white dark:bg-slate-900 rounded-2xl border transition-all p-5 shadow-xs flex flex-col justify-between ${
      medicine.active 
        ? 'border-slate-200/90 dark:border-slate-800 hover:shadow-md hover:border-blue-500/40' 
        : 'border-slate-200 dark:border-slate-800 opacity-60 bg-slate-50 dark:bg-slate-950'
    }`}>
      <div>
        {/* Header with color indicator, status toggle, & controls */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold shadow-xs shrink-0"
              style={{ backgroundColor: medicine.color || '#2563eb' }}
            >
              <Pill className="w-6 h-6" />
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full ${badge.bg}`}>
                  {badge.label}
                </span>
                {!medicine.active && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-600">
                    Paused
                  </span>
                )}
              </div>
              <h3 className="font-bold text-lg text-slate-800 dark:text-white mt-0.5">
                {medicine.name}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => onToggleActive(medicine.id)}
              className={`p-1.5 rounded-lg text-xs font-bold transition-colors ${
                medicine.active
                  ? 'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800'
                  : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
              }`}
              title={medicine.active ? "Pause Reminder" : "Activate Reminder"}
            >
              {medicine.active ? 'Active' : 'Off'}
            </button>
            <button
              onClick={() => onEdit(medicine)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Edit Medicine"
            >
              <Edit className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(medicine.id)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
              title="Delete Medicine"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Dosage & Frequency details */}
        <div className="mt-4 space-y-2">
          <div className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center justify-between">
            <span>Dosage: {medicine.dosage}</span>
            <span className="text-xs font-normal text-slate-500 capitalize">
              {medicine.frequency.replace('_', ' ')}
            </span>
          </div>

          {/* Exact Times */}
          <div className="flex items-center gap-1.5 flex-wrap pt-1">
            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="text-xs text-slate-500 mr-1">Times:</span>
            {medicine.exactTimes.map((t, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono text-xs font-semibold border border-slate-200 dark:border-slate-700"
              >
                {formatTime(t, timeFormat12h)}
              </span>
            ))}
          </div>

          {/* Instructions / Notes */}
          {medicine.notes && (
            <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 p-2 rounded-lg leading-relaxed mt-2 border border-slate-100 dark:border-slate-800/80">
              💬 {medicine.notes}
            </p>
          )}
        </div>
      </div>

      {/* Footer: Inventory / Stock Progress */}
      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-500 flex items-center gap-1">
            Stock Left: <strong className="text-slate-900 dark:text-white font-bold">{medicine.stockCount} units</strong>
          </span>
          {isLowStock ? (
            <span className="text-rose-600 dark:text-rose-400 font-bold text-[11px] flex items-center gap-1 animate-pulse">
              <AlertTriangle className="w-3.5 h-3.5" />
              Low Stock Alert!
            </span>
          ) : (
            <span className="text-slate-400 text-[11px]">Refill at ≤{medicine.refillThreshold}</span>
          )}
        </div>

        <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden flex items-center">
          <div
            className={`h-full transition-all rounded-full ${
              isLowStock ? 'bg-rose-500' : 'bg-blue-600'
            }`}
            style={{ width: `${stockPercentage}%` }}
          />
        </div>

        <div className="flex justify-end pt-1">
          <button
            onClick={() => onRefillStock(medicine.id, 30)}
            className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
          >
            <Plus className="w-3 h-3" />
            + Refill 30 Units
          </button>
        </div>
      </div>
    </div>
  );
};
