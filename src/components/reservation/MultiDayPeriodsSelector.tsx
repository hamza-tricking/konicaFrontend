'use client';

import React, { useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import '@/styles/datepicker.css';

interface MultiDayPeriod {
  date: string;
  period: 'morning' | 'evening';
  description: string;
}

const multiDayTranslations = {
  fr: {
    title: 'Dates spécifiques',
    addPeriod: '+ Ajouter une date',
    noPeriods: 'Aucune date définie',
    clickToStart: 'Cliquez sur « Ajouter une date » pour commencer',
    periodLabel: (n: number) => `Réservation ${n}`,
    delete: 'Supprimer',
    date: 'Date *',
    periodLabel_field: 'Période *',
    description: 'Description (optionnel)',
    descriptionPlaceholder: 'Ex. : mariage, fiançailles, séance famille',
    today: "Aujourd'hui",
    morning: 'Matin',
    evening: 'Soir',
    duplicateError: 'Cette date et période sont déjà ajoutées',
  },
  ar: {
    title: 'تواريخ محددة',
    addPeriod: '+ إضافة تاريخ',
    noPeriods: 'لا توجد تواريخ محددة',
    clickToStart: 'اضغط على "إضافة تاريخ" للبدء',
    periodLabel: (n: number) => `الحجز ${n}`,
    delete: 'حذف',
    date: 'التاريخ *',
    periodLabel_field: 'الفترة *',
    description: 'وصف (اختياري)',
    descriptionPlaceholder: 'مثال: زفاف، خطوبة، جلسة عائلية',
    today: 'اليوم',
    morning: 'صباح',
    evening: 'مساء',
    duplicateError: 'هذا التاريخ وهذه الفترة مضافتان بالفعل',
  },
} as const;

interface MultiDayPeriodsSelectorProps {
  lang?: 'fr' | 'ar';
  periods: MultiDayPeriod[];
  onChange: (periods: MultiDayPeriod[]) => void;
  error?: string;
}

export const MultiDayPeriodsSelector: React.FC<MultiDayPeriodsSelectorProps> = ({
  lang = 'fr',
  periods,
  onChange,
  error
}) => {
  const t = multiDayTranslations[lang];
  const [duplicateIndex, setDuplicateIndex] = useState<number | null>(null);

  const addPeriod = () => {
    const today = new Date().toISOString().split('T')[0];
    const newPeriod: MultiDayPeriod = {
      date: today,
      period: 'morning',
      description: ''
    };
    onChange([...periods, newPeriod]);
  };

  const updatePeriod = (index: number, field: keyof MultiDayPeriod, value: string) => {
    const updated = periods.map((period, i) =>
      i === index ? { ...period, [field]: value } : period
    );
    // Check for duplicates
    let dupIdx: number | null = null;
    for (let i = 0; i < updated.length; i++) {
      for (let j = i + 1; j < updated.length; j++) {
        if (updated[i].date === updated[j].date && updated[i].period === updated[j].period) {
          dupIdx = j;
          break;
        }
      }
      if (dupIdx !== null) break;
    }
    setDuplicateIndex(dupIdx);
    onChange(updated);
  };

  const removePeriod = (index: number) => {
    setDuplicateIndex(null);
    onChange(periods.filter((_, i) => i !== index));
  };

  const formatDateForInput = (dateString: string) => {
    if (!dateString) return null;
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return null;
      return date;
    } catch {
      return null;
    }
  };

  const getPeriodText = (period: string) => {
    return period === 'morning' ? t.morning : t.evening;
  };

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <h4 className="text-lg font-semibold text-gray-900">{t.title}</h4>
        <button
          type="button"
          onClick={addPeriod}
          className="bg-red-600 text-white px-4 py-2 rounded-xl hover:bg-red-700 transition-colors duration-200"
        >
          {t.addPeriod}
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-xl">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-red-500 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-red-700 font-medium">{error}</span>
          </div>
        </div>
      )}

      {/* Period tags display */}
      {periods.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {periods.map((period, index) => (
            <div
              key={index}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm ${
                duplicateIndex === index
                  ? 'bg-red-100 border-red-400 text-red-800'
                  : 'bg-blue-50 border-blue-200 text-blue-800'
              }`}
            >
              <span className="font-medium">{t.periodLabel(index + 1)}:</span>
              <span>{period.date}</span>
              <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${
                period.period === 'morning' ? 'bg-yellow-200 text-yellow-800' : 'bg-indigo-200 text-indigo-800'
              }`}>
                {getPeriodText(period.period)}
              </span>
              {period.description && (
                <span className="text-gray-500 text-xs truncate max-w-[100px]">({period.description})</span>
              )}
              <button
                type="button"
                onClick={() => removePeriod(index)}
                className="text-red-500 hover:text-red-700 font-bold ml-1"
                title={t.delete}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {duplicateIndex !== null && (
        <div className="p-2 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-xs text-red-700">{t.duplicateError}</p>
        </div>
      )}

      {periods.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <svg className="w-12 h-12 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p>{t.noPeriods}</p>
          <p className="text-sm">{t.clickToStart}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {periods.map((period, index) => (
            <div key={index} className={`rounded-xl p-4 border ${duplicateIndex === index ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50'}`}>
              <div className="flex justify-between items-center mb-3">
                <h5 className="text-gray-900 font-medium text-sm">{t.periodLabel(index + 1)}</h5>
                <button
                  type="button"
                  onClick={() => removePeriod(index)}
                  className="text-red-500 hover:text-red-700 text-sm font-medium"
                >
                  {t.delete}
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">{t.date}</label>
                  <DatePicker
                    selected={formatDateForInput(period.date) || new Date()}
                    onChange={(date: Date | null) => {
                      if (date) {
                        updatePeriod(index, 'date', date.toISOString().split('T')[0]);
                      }
                    }}
                    dateFormat="dd/MM/yyyy"
                    placeholderText="DD/MM/YYYY"
                    className="w-full px-3 py-2 bg-red-700 border border-red-800 rounded-xl text-white placeholder-white/60 text-sm"
                    required
                    showYearDropdown
                    scrollableYearDropdown
                    yearDropdownItemNumber={100}
                    minDate={new Date()}
                    maxDate={new Date(2100, 11, 31)}
                    calendarClassName="custom-datepicker"
                    popperPlacement="bottom-start"
                    todayButton={t.today}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">{t.periodLabel_field}</label>
                  <select
                    value={period.period}
                    onChange={(e) => updatePeriod(index, 'period', e.target.value)}
                    className="w-full px-3 py-2 bg-red-700 border border-red-800 rounded-xl text-white text-sm"
                  >
                    <option value="morning">{t.morning}</option>
                    <option value="evening">{t.evening}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">{t.description}</label>
                  <input
                    type="text"
                    value={period.description || ''}
                    onChange={(e) => updatePeriod(index, 'description', e.target.value)}
                    placeholder={t.descriptionPlaceholder}
                    className="w-full px-3 py-2 bg-red-700 border border-red-800 rounded-xl text-white placeholder-white/60 text-sm"
                    maxLength={200}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
