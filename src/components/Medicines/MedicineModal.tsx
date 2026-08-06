import React, { useState, useEffect } from 'react';
import { 
  X, 
  Pill, 
  Clock, 
  Plus, 
  Trash2, 
  Check, 
  AlertCircle,
  Calendar
} from 'lucide-react';
import { Medicine, MedicineType, FrequencyType, TimeSlot } from '../../types';
import { TIME_SLOT_CONFIGS } from '../../utils/dateUtils';

interface MedicineModalProps {
  isOpen: boolean;
  medicineToEdit?: Medicine | null;
  onClose: () => void;
  onSave: (medicineData: Partial<Medicine>) => void;
}

const COLOR_PRESETS = [
  { label: 'Emerald', hex: '#059669' },
  { label: 'Sky Blue', hex: '#0284c7' },
  { label: 'Purple', hex: '#7c3aed' },
  { label: 'Amber', hex: '#d97706' },
  { label: 'Cyan', hex: '#0891b2' },
  { label: 'Rose', hex: '#e11d48' },
  { label: 'Indigo', hex: '#4f46e5' },
];

export const MedicineModal: React.FC<MedicineModalProps> = ({
  isOpen,
  medicineToEdit,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [type, setType] = useState<MedicineType>('tablet');
  const [frequency, setFrequency] = useState<FrequencyType>('daily');
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>(['morning']);
  const [exactTimes, setExactTimes] = useState<string[]>(['08:00']);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState('');
  const [notes, setNotes] = useState('');
  const [stockCount, setStockCount] = useState<number>(30);
  const [refillThreshold, setRefillThreshold] = useState<number>(7);
  const [color, setColor] = useState('#059669');
  const [error, setError] = useState('');

  useEffect(() => {
    if (medicineToEdit) {
      setName(medicineToEdit.name);
      setDosage(medicineToEdit.dosage);
      setType(medicineToEdit.type);
      setFrequency(medicineToEdit.frequency);
      setTimeSlots(medicineToEdit.timeSlots || ['morning']);
      setExactTimes(medicineToEdit.exactTimes || ['08:00']);
      setStartDate(medicineToEdit.startDate || new Date().toISOString().split('T')[0]);
      setEndDate(medicineToEdit.endDate || '');
      setNotes(medicineToEdit.notes || '');
      setStockCount(medicineToEdit.stockCount || 30);
      setRefillThreshold(medicineToEdit.refillThreshold || 7);
      setColor(medicineToEdit.color || '#059669');
    } else {
      // Reset defaults
      setName('');
      setDosage('');
      setType('tablet');
      setFrequency('daily');
      setTimeSlots(['morning']);
      setExactTimes(['08:00']);
      setStartDate(new Date().toISOString().split('T')[0]);
      setEndDate('');
      setNotes('');
      setStockCount(30);
      setRefillThreshold(7);
      setColor('#059669');
    }
    setError('');
  }, [medicineToEdit, isOpen]);

  if (!isOpen) return null;

  const handleAddTimeInput = () => {
    setExactTimes([...exactTimes, '12:00']);
  };

  const handleRemoveTimeInput = (index: number) => {
    if (exactTimes.length === 1) return;
    setExactTimes(exactTimes.filter((_, i) => i !== index));
  };

  const handleExactTimeChange = (index: number, val: string) => {
    const updated = [...exactTimes];
    updated[index] = val;
    setExactTimes(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Medicine name is required.');
      return;
    }
    if (!dosage.trim()) {
      setError('Dosage is required (e.g. 500mg or 1 tablet).');
      return;
    }

    onSave({
      id: medicineToEdit ? medicineToEdit.id : undefined,
      name: name.trim(),
      dosage: dosage.trim(),
      type,
      frequency,
      timeSlots,
      exactTimes,
      startDate,
      endDate: endDate || undefined,
      notes: notes.trim() || undefined,
      stockCount: Number(stockCount) || 30,
      refillThreshold: Number(refillThreshold) || 7,
      color,
      active: true,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl my-8 overflow-hidden">
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-200 dark:shadow-none">
              <Pill className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-800 dark:text-white">
                {medicineToEdit ? 'Edit Medicine Details' : 'Add New Medicine'}
              </h3>
              <p className="text-xs text-slate-500">Specify prescription details, dosages & reminder times</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* 1. Name & Dosage */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Medicine Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Amoxicillin, Lisinopril, Vitamin D"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Dosage *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 500 mg, 2 tablets, 10 ml, 2 drops"
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white focus:outline-none"
              />
            </div>
          </div>

          {/* 2. Medicine Type & Frequency */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Medicine Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as MedicineType)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white focus:outline-none capitalize"
              >
                <option value="tablet">Tablet 💊</option>
                <option value="capsule">Capsule 💊</option>
                <option value="liquid">Liquid 🧪</option>
                <option value="drops">Eye/Ear Drops 💧</option>
                <option value="inhaler">Inhaler 🫁</option>
                <option value="injection">Injection 💉</option>
                <option value="topical">Topical / Cream 🧴</option>
                <option value="other">Other 🩹</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Frequency
              </label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as FrequencyType)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white focus:outline-none"
              >
                <option value="daily">Daily</option>
                <option value="twice_daily">Twice Daily</option>
                <option value="every_x_hours">Every X Hours</option>
                <option value="weekly">Weekly</option>
                <option value="as_needed">As Needed / PRN</option>
              </select>
            </div>
          </div>

          {/* 3. Reminder Exact Times */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-emerald-600" />
                Reminder Alarm Times
              </label>
              <button
                type="button"
                onClick={handleAddTimeInput}
                className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Time Slot
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {exactTimes.map((t, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <input
                    type="time"
                    required
                    value={t}
                    onChange={(e) => handleExactTimeChange(idx, e.target.value)}
                    className="w-full px-3 py-1.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-mono text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                  {exactTimes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveTimeInput(idx)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 4. Start & End Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                End Date (Optional)
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none"
              />
            </div>
          </div>

          {/* 5. Inventory Stock & Refill Threshold */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Current Stock Count (Units/Pills)
              </label>
              <input
                type="number"
                min="0"
                value={stockCount}
                onChange={(e) => setStockCount(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Refill Alert Threshold
              </label>
              <input
                type="number"
                min="1"
                value={refillThreshold}
                onChange={(e) => setRefillThreshold(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none"
              />
            </div>
          </div>

          {/* 6. Color Tag Picker */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Card Color Tag
            </label>
            <div className="flex items-center gap-2 flex-wrap">
              {COLOR_PRESETS.map((c) => (
                <button
                  type="button"
                  key={c.hex}
                  onClick={() => setColor(c.hex)}
                  className={`w-8 h-8 rounded-full transition-transform flex items-center justify-center text-white ${
                    color === c.hex ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white scale-110' : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: c.hex }}
                  title={c.label}
                >
                  {color === c.hex && <Check className="w-4 h-4" />}
                </button>
              ))}
            </div>
          </div>

          {/* 7. Special Instructions / Food Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Instructions & Notes
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Take after meal with plenty of water. Avoid grapefruit juice."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          {/* Modal Footer Actions */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-300 font-medium text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-sm shadow-md shadow-blue-200 dark:shadow-none transition-all"
            >
              {medicineToEdit ? 'Save Changes' : 'Add Medicine'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
