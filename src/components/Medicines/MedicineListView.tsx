import React, { useState } from 'react';
import { Pill, Search, Filter, Plus, AlertTriangle, Layers } from 'lucide-react';
import { Medicine, MedicineType } from '../../types';
import { MedicineCard } from './MedicineCard';

interface MedicineListViewProps {
  medicines: Medicine[];
  searchQuery: string;
  timeFormat12h: boolean;
  onOpenAddModal: () => void;
  onEditMedicine: (med: Medicine) => void;
  onDeleteMedicine: (id: string) => void;
  onToggleActive: (id: string) => void;
  onRefillStock: (id: string, amount: number) => void;
}

export const MedicineListView: React.FC<MedicineListViewProps> = ({
  medicines,
  searchQuery,
  timeFormat12h,
  onOpenAddModal,
  onEditMedicine,
  onDeleteMedicine,
  onToggleActive,
  onRefillStock,
}) => {
  const [selectedType, setSelectedType] = useState<string>('all');
  const [filterActiveOnly, setFilterActiveOnly] = useState<boolean>(false);
  const [filterLowStockOnly, setFilterLowStockOnly] = useState<boolean>(false);

  const filtered = medicines.filter((med) => {
    // Search query filter
    const matchesSearch = 
      med.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      med.dosage.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (med.notes && med.notes.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    // Type filter
    if (selectedType !== 'all' && med.type !== selectedType) return false;

    // Active filter
    if (filterActiveOnly && !med.active) return false;

    // Low stock filter
    if (filterLowStockOnly && med.stockCount > med.refillThreshold) return false;

    return true;
  });

  const lowStockCount = medicines.filter(m => m.stockCount <= m.refillThreshold).length;

  return (
    <div className="space-y-6">
      
      {/* Page Title & Add CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-2">
            <Pill className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            My Medicines & Prescriptions
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage your complete medicine inventory, dosages, and refill alerts.
          </p>
        </div>

        <button
          onClick={onOpenAddModal}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-sm shadow-md shadow-blue-200 dark:shadow-none transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Medicine</span>
        </button>
      </div>

      {/* Low Stock Warning Banner if applicable */}
      {lowStockCount > 0 && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
            <div>
              <h4 className="font-semibold text-sm text-rose-900 dark:text-rose-200">Refill Attention Needed</h4>
              <p className="text-xs text-rose-700 dark:text-rose-300">
                You have {lowStockCount} medicine{lowStockCount > 1 ? 's' : ''} running low on stock.
              </p>
            </div>
          </div>
          <button
            onClick={() => setFilterLowStockOnly(!filterLowStockOnly)}
            className="text-xs font-bold text-rose-700 dark:text-rose-300 hover:underline shrink-0"
          >
            {filterLowStockOnly ? 'Show All Meds' : 'View Low Stock Only'}
          </button>
        </div>
      )}

      {/* Filters Toolbar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        
        {/* Type Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          <button
            onClick={() => setSelectedType('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              selectedType === 'all'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
            }`}
          >
            All Types ({medicines.length})
          </button>
          {['tablet', 'capsule', 'liquid', 'drops', 'inhaler', 'injection'].map((t) => (
            <button
              key={t}
              onClick={() => setSelectedType(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap capitalize transition-all ${
                selectedType === t
                  ? 'bg-blue-600 text-white font-bold'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Checkbox toggles */}
        <div className="flex items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-300 self-end sm:self-auto">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={filterActiveOnly}
              onChange={(e) => setFilterActiveOnly(e.target.checked)}
              className="rounded text-emerald-600 focus:ring-emerald-500"
            />
            Active Only
          </label>

          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={filterLowStockOnly}
              onChange={(e) => setFilterLowStockOnly(e.target.checked)}
              className="rounded text-rose-600 focus:ring-rose-500"
            />
            Low Stock Only
          </label>
        </div>

      </div>

      {/* Grid of Medicine Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center">
          <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <Pill className="w-8 h-8" />
          </div>
          <h3 className="font-bold text-lg text-slate-900 dark:text-white">No Medicines Found</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            No matching medicine prescriptions found. Try clearing filters or add a new medicine.
          </p>
          <button
            onClick={onOpenAddModal}
            className="mt-4 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold shadow-sm inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Add First Medicine
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((med) => (
            <MedicineCard
              key={med.id}
              medicine={med}
              timeFormat12h={timeFormat12h}
              onEdit={onEditMedicine}
              onDelete={onDeleteMedicine}
              onToggleActive={onToggleActive}
              onRefillStock={onRefillStock}
            />
          ))}
        </div>
      )}

    </div>
  );
};
