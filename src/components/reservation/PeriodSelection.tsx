'use client';

import { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import '@/styles/datepicker.css';
import { MultiDayPeriodsSelector } from './MultiDayPeriodsSelector';

interface MultiDayPeriod {
  startDate: string;
  endDate: string;
  startPeriod: 'morning' | 'evening';
  endPeriod: 'morning' | 'evening';
  description: string;
}

interface PeriodSelectionProps {
  selectedDate: string;
  selectedPeriod: 'morning' | 'evening' | '';
  onDateChange: (date: string) => void;
  onPeriodChange: (period: 'morning' | 'evening' | '') => void;
  error?: string;
  checking?: boolean;
  availabilityResult?: {
    available: boolean;
    message: string;
    conflicts?: any[];
  } | null;
  onCheckAvailability?: () => void;
  
  // New props for multi-day support
  reservationType?: 'single' | 'multi_day';
  onReservationTypeChange?: (type: 'single' | 'multi_day') => void;
  multiDayPeriods?: MultiDayPeriod[];
  onMultiDayPeriodsChange?: (periods: MultiDayPeriod[]) => void;
}

export const PeriodSelection: React.FC<PeriodSelectionProps> = ({
  selectedDate,
  selectedPeriod,
  onDateChange,
  onPeriodChange,
  error,
  checking,
  availabilityResult,
  onCheckAvailability,
  reservationType = 'single',
  onReservationTypeChange,
  multiDayPeriods = [],
  onMultiDayPeriodsChange
}) => {

  const handleReservationTypeChange = (type: 'single' | 'multi_day') => {
    if (onReservationTypeChange) {
      onReservationTypeChange(type);
      // Don't reset date when changing type, only reset period-specific data
      if (type === 'single') {
        // Keep the selected date, only reset period
        onPeriodChange('');
        if (onMultiDayPeriodsChange) {
          onMultiDayPeriodsChange([]);
        }
      } else {
        // Keep the selected date, only reset period
        onPeriodChange('');
        if (onMultiDayPeriodsChange) {
          onMultiDayPeriodsChange([]);
        }
      }
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">اختر التاريخ والفترة</h2>
      
      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-red-500 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-red-700 font-medium">{error}</span>
          </div>
        </div>
      )}

      {/* Reservation Type Selection */}
      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">نوع الحجز</label>
        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => handleReservationTypeChange('single')}
            className={`p-4 rounded-lg border-2 transition-all duration-200 ${
              reservationType === 'single'
                ? 'border-blue-900 bg-blue-50 text-blue-900'
                : 'border-gray-300 hover:border-gray-400'
            }`}
          >
            <div className="font-medium">حجز يوم واحد</div>
            <div className="text-sm opacity-75">لحفلات يوم واحد فقط</div>
          </button>
          <button
            type="button"
            onClick={() => handleReservationTypeChange('multi_day')}
            className={`p-4 rounded-lg border-2 transition-all duration-200 ${
              reservationType === 'multi_day'
                ? 'border-blue-900 bg-blue-50 text-blue-900'
                : 'border-gray-300 hover:border-gray-400'
            }`}
          >
            <div className="font-medium">حجز متعدد الأيام</div>
            <div className="text-sm opacity-75">للحفلات التي تمتدد عدة أيام</div>
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {reservationType === 'single' ? (
          // Single day reservation form
          <>
            <div>
              <label className="block text-sm font-medium mb-2">التاريخ</label>
              <DatePicker
                selected={selectedDate ? new Date(selectedDate) : null}
                onChange={(date: Date | null) => {
                  if (date) {
                    // Validate date
                    if (isNaN(date.getTime())) return;
                    const year = date.getFullYear();
                    if (year < 1900 || year > 2100) return;
                    
                    const dateString = date.toISOString().split('T')[0];
                    onDateChange(dateString);
                  } else {
                    onDateChange('');
                  }
                }}
                dateFormat="dd/MM/yyyy"
                placeholderText="DD/MM/YYYY"
                className="w-full p-3 border border-gray-300 rounded-lg"
                required
                showYearDropdown
                scrollableYearDropdown
                yearDropdownItemNumber={100}
                minDate={new Date()}
                maxDate={new Date(2100, 11, 31)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">الفترة</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => onPeriodChange('morning')}
                  className={`p-4 rounded-lg border-2 ${
                    selectedPeriod === 'morning'
                      ? 'border-blue-900 bg-blue-50'
                      : 'border-gray-300'
                  }`}
                >
                  صباح
                </button>
                <button
                  type="button"
                  onClick={() => onPeriodChange('evening')}
                  className={`p-4 rounded-lg border-2 ${
                    selectedPeriod === 'evening'
                      ? 'border-blue-900 bg-blue-50'
                      : 'border-gray-300'
                  }`}
                >
                  مساء
                </button>
              </div>
            </div>
          </>
        ) : (
          // Multi-day reservation form
          <MultiDayPeriodsSelector
            periods={multiDayPeriods}
            onChange={onMultiDayPeriodsChange || (() => {})}
          />
        )}
        
        {/* Check Availability Button */}
        <div>
          <button
            type="button"
            onClick={onCheckAvailability}
            disabled={
              checking || 
              (reservationType === 'single' && (!selectedDate || !selectedPeriod)) ||
              (reservationType === 'multi_day' && (!multiDayPeriods || multiDayPeriods.length === 0 || multiDayPeriods.some(p => !p.startDate || !p.endDate)))
            }
            className="w-full px-6 py-3 bg-blue-900 text-white rounded-lg hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 font-medium"
          >
            {checking ? 'جاري التحقق...' : 'تحقق من توفر التاريخ'}
          </button>
        </div>
        
        {/* Availability Result */}
        {availabilityResult && (
          <div className={`mt-4 p-3 rounded-lg text-sm ${
            availabilityResult.available 
              ? 'bg-green-50 border border-green-200 text-green-700' 
              : 'bg-red-50 border border-red-200 text-red-700'
          }`}>
            <div className="font-medium mb-2">
              {availabilityResult.message}
            </div>
            
            {/* Show conflicts if any */}
            {availabilityResult.conflicts && availabilityResult.conflicts.length > 0 && (
              <div className="mt-3 space-y-2">
                <div className="font-medium">التعارضات:</div>
                {availabilityResult.conflicts.map((conflict, index) => (
                  <div key={index} className="text-sm bg-red-100 p-2 rounded">
                    • {conflict.message}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
