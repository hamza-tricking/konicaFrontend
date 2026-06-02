'use client';

import React, { useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import '@/styles/datepicker.css';

interface MultiDayPeriod {
  startDate: string;
  endDate: string;
  startPeriod: 'morning' | 'evening';
  endPeriod: 'morning' | 'evening';
  description: string;
}

const multiDayTranslations = {
  fr: {
    title: 'Périodes multiples',
    addPeriod: '+ Ajouter une période',
    noPeriods: 'Aucune période définie',
    clickToStart: 'Cliquez sur « Ajouter une période » pour commencer',
    periodLabel: (n: number) => `Période ${n}`,
    delete: 'Supprimer',
    startDate: 'Date de début *',
    endDate: 'Date de fin *',
    startPeriod: 'Période de début *',
    endPeriod: 'Période de fin *',
    description: 'Description (optionnel)',
    descriptionPlaceholder: 'Ex. : mariage principal, fiançailles, photos de famille',
    today: 'Aujourd\'hui',
    morning: 'Matin',
    evening: 'Soir',
    invalidDateRange: 'La date de début doit être antérieure ou égale à la date de fin',
    summaryTitle: 'Résumé des périodes :',
    summaryItem: (n: number) => `Période ${n}`,
    dateRangeFrom: (start: string, startP: string, end: string, endP: string) =>
      `Du ${start} ${startP} au ${end} ${endP}`,
    sameDayRange: (date: string, startP: string, endP: string) =>
      `${date} (${startP} - ${endP})`,
  },
  ar: {
    title: 'الفترات المتعددة',
    addPeriod: '+ إضافة فترة',
    noPeriods: 'لا توجد فترات محددة',
    clickToStart: 'اضغط على "إضافة فترة" للبدء',
    periodLabel: (n: number) => `الفترة ${n}`,
    delete: 'حذف',
    startDate: 'من تاريخ *',
    endDate: 'إلى تاريخ *',
    startPeriod: 'من فترة *',
    endPeriod: 'إلى فترة *',
    description: 'وصف الفترة (اختياري)',
    descriptionPlaceholder: 'مثال: حفل الزفاف الرئيسي، حفل الخطوبة، التصوير العائلي',
    today: 'اليوم',
    morning: 'صباح',
    evening: 'مساء',
    invalidDateRange: 'يجب أن يكون تاريخ البدء أصغر من أو يساوي تاريخ الانتهاء',
    summaryTitle: 'ملخص الفترات:',
    summaryItem: (n: number) => `الفترة ${n}`,
    dateRangeFrom: (start: string, startP: string, end: string, endP: string) =>
      `من ${start} ${startP} إلى ${end} ${endP}`,
    sameDayRange: (date: string, startP: string, endP: string) =>
      `${date} (${startP} - ${endP})`,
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
  console.log('MultiDayPeriodsSelector rendered with periods:', periods);

  const addPeriod = () => {
    const today = new Date().toISOString().split('T')[0];
    const newPeriod: MultiDayPeriod = {
      startDate: today,
      endDate: today,
      startPeriod: 'morning',
      endPeriod: 'evening',
      description: ''
    };
    onChange([...periods, newPeriod]);
  };

  const updatePeriod = (index: number, field: keyof MultiDayPeriod, value: string) => {
    const updated = periods.map((period, i) =>
      i === index ? { ...period, [field]: value } : period
    );
    onChange(updated);
  };

  const removePeriod = (index: number) => {
    onChange(periods.filter((_, i) => i !== index));
  };

  const formatDateForInput = (dateString: string) => {
    if (!dateString) return null;
    try {
      const date = new Date(dateString);
      // Check if date is valid
      if (isNaN(date.getTime())) return null;
      return date;
    } catch {
      return null;
    }
  };

  const getPeriodText = (period: string) => {
    return period === 'morning' ? t.morning : t.evening;
  };

  const validatePeriod = (period: MultiDayPeriod) => {
    if (!period.startDate || !period.endDate) return false;
    const start = new Date(period.startDate);
    const end = new Date(period.endDate);
    return start <= end;
  };

  return (
    <div className="space-y-4">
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

      {periods.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <svg className="w-12 h-12 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p>{t.noPeriods}</p>
          <p className="text-sm">{t.clickToStart}</p>
        </div>
      ) : (
        periods.map((period, index) => {
          const isValid = validatePeriod(period);
          console.log(`Rendering period ${index}:`, period, 'formatted start date:', formatDateForInput(period.startDate));
          return (
            <div
              key={index}
              className={`bg-gray-50 rounded-xl p-4 border ${isValid ? 'border-gray-200' : 'border-red-400'}`}
            >
              <div className="flex justify-between items-center mb-4">
                <h5 className="text-gray-900 font-medium">{t.periodLabel(index + 1)}</h5>
                <button
                  type="button"
                  onClick={() => removePeriod(index)}
                  className="bg-red-600 text-white px-3 py-1 rounded-lg hover:bg-red-700 transition-colors duration-200"
                >
                  {t.delete}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t.startDate}
                  </label>
                  <DatePicker
                    selected={formatDateForInput(period.startDate) || new Date()}
                    onChange={(date: Date | null) => {
                      console.log('Start date selected:', date);
                      if (date) {
                        const dateString = date.toISOString().split('T')[0];
                        updatePeriod(index, 'startDate', dateString);
                      } else {
                        updatePeriod(index, 'startDate', '');
                      }
                    }}
                    dateFormat="dd/MM/yyyy"
                    placeholderText="DD/MM/YYYY"
                    className="w-full px-4 py-3 bg-red-700 border border-red-800 rounded-xl text-white placeholder-white/60"
                    required
                    showYearDropdown
                    scrollableYearDropdown
                    yearDropdownItemNumber={100}
                    minDate={new Date()}
                    maxDate={new Date(2100, 11, 31)}
                    calendarClassName="custom-datepicker"
                    popperPlacement="bottom-start"
                    onSelect={(date) => {
                      console.log('Start date onSelect:', date);
                    }}
                    todayButton={t.today}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t.endDate}
                  </label>
                  <DatePicker
                    selected={formatDateForInput(period.endDate) || new Date()}
                    onChange={(date: Date | null) => {
                      console.log('End date selected:', date);
                      if (date) {
                        const dateString = date.toISOString().split('T')[0];
                        updatePeriod(index, 'endDate', dateString);
                      } else {
                        updatePeriod(index, 'endDate', '');
                      }
                    }}
                    dateFormat="dd/MM/yyyy"
                    placeholderText="DD/MM/YYYY"
                    className="w-full px-4 py-3 bg-red-700 border border-red-800 rounded-xl text-white placeholder-white/60"
                    required
                    showYearDropdown
                    scrollableYearDropdown
                    yearDropdownItemNumber={100}
                    minDate={period.startDate ? new Date(period.startDate) : new Date()}
                    maxDate={new Date(2100, 11, 31)}
                    calendarClassName="custom-datepicker"
                    popperPlacement="bottom-start"
                    onSelect={(date) => {
                      console.log('End date onSelect:', date);
                    }}
                    todayButton={t.today}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t.startPeriod}
                  </label>
                  <select
                    value={period.startPeriod}
                    onChange={(e) => updatePeriod(index, 'startPeriod', e.target.value)}
                    className="w-full px-4 py-3 bg-red-700 border border-red-800 rounded-xl text-white"
                  >
                    <option value="morning">{t.morning}</option>
                    <option value="evening">{t.evening}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t.endPeriod}
                  </label>
                  <select
                    value={period.endPeriod}
                    onChange={(e) => updatePeriod(index, 'endPeriod', e.target.value)}
                    className="w-full px-4 py-3 bg-red-700 border border-red-800 rounded-xl text-white"
                  >
                    <option value="morning">{t.morning}</option>
                    <option value="evening">{t.evening}</option>
                  </select>
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t.description}
                </label>
                <input
                  type="text"
                  value={period.description || ''}
                  onChange={(e) => updatePeriod(index, 'description', e.target.value)}
                  placeholder={t.descriptionPlaceholder}
                  className="w-full px-4 py-3 bg-red-700 border border-red-800 rounded-xl text-white placeholder-white/60"
                  maxLength={200}
                />
              </div>

              {/* Display summary */}
              {period.startDate && period.endDate && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-800">
                    {period.startDate === period.endDate ? (
                      t.sameDayRange(
                        period.startDate,
                        getPeriodText(period.startPeriod),
                        getPeriodText(period.endPeriod)
                      )
                    ) : (
                      t.dateRangeFrom(
                        period.startDate,
                        getPeriodText(period.startPeriod),
                        period.endDate,
                        getPeriodText(period.endPeriod)
                      )
                    )}
                  </p>
                </div>
              )}

              {!isValid && (
                <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-xs text-red-700">
                    {t.invalidDateRange}
                  </p>
                </div>
              )}
            </div>
          );
        })
      )}

      {periods.length > 0 && (
        <div className="mt-4 p-4 bg-gray-50 border border-gray-200 rounded-xl">
          <h5 className="text-gray-900 font-medium mb-2">{t.summaryTitle}</h5>
          <div className="space-y-1">
            {periods.map((period, index) => {
              if (!period.startDate || !period.endDate) return null;
              return (
                <div key={index} className="text-sm text-gray-700">
                  • {t.summaryItem(index + 1)}: {period.startDate} {getPeriodText(period.startPeriod)} - {period.endDate} {getPeriodText(period.endPeriod)}
                  {period.description && (` (${period.description})`)}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
