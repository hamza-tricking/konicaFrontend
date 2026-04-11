'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createPortal } from 'react-dom';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import '@/styles/datepicker.css';
import { MultiDayPeriodsSelector } from './reservation/MultiDayPeriodsSelector';

interface MultiDayPeriod {
  startDate: string;
  endDate: string;
  startPeriod: 'morning' | 'evening';
  endPeriod: 'morning' | 'evening';
  description: string;
}

interface ReservationAvailabilityModalProps {
  show: boolean;
  onClose: () => void;
  reservationType: 'single' | 'multi_day';
}

const ReservationAvailabilityModal: React.FC<ReservationAvailabilityModalProps> = ({
  show,
  onClose,
  reservationType
}) => {
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedPeriod, setSelectedPeriod] = useState<'morning' | 'evening'>('morning');
  const [multiDayPeriods, setMultiDayPeriods] = useState<MultiDayPeriod[]>([]);
  const [checking, setChecking] = useState(false);
  const [availabilityResult, setAvailabilityResult] = useState<{
    available: boolean;
    message: string;
    conflicts?: any[];
  } | null>(null);

  const checkAvailability = async () => {
    if (reservationType === 'single' && !selectedDate) {
      setAvailabilityResult({
        available: false,
        message: 'يرجى اختيار التاريخ أولاً'
      });
      return;
    }

    if (reservationType === 'multi_day' && (!multiDayPeriods || multiDayPeriods.length === 0)) {
      setAvailabilityResult({
        available: false,
        message: 'يرجى إضافة فترات متعددة الأيام أولاً'
      });
      return;
    }

    setChecking(true);
    try {
      let url = 'https://dmtart.pro/konica/api/reservations/check-availability?';
      
      if (reservationType === 'single') {
        url += `reservationType=single&date=${selectedDate}&period=${selectedPeriod}`;
      } else {
        url += `reservationType=multi_day&multiDayPeriods=${encodeURIComponent(JSON.stringify(multiDayPeriods))}`;
      }
      
      const response = await fetch(url);
      const data = await response.json();
      setAvailabilityResult({
        available: data.success ? data.available : false,
        message: data.success ? data.message : 'حدث خطأ أثناء التحقق',
        conflicts: data.conflicts
      });
    } catch (error) {
      setAvailabilityResult({
        available: false,
        message: 'حدث خطأ أثناء التحقق من التوفر'
      });
    } finally {
      setChecking(false);
    }
  };

  const handleBookNow = () => {
    if (reservationType === 'single') {
      router.push(`/reservation?date=${selectedDate}&period=${selectedPeriod}&type=single`);
    } else {
      router.push(`/reservation?type=multi_day&periods=${encodeURIComponent(JSON.stringify(multiDayPeriods))}`);
    }
    onClose();
  };

  // Add body scroll lock
  useEffect(() => {
    if (show) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [show]);

  if (!show) return null;

  const modalContent = (
    <div className="fixed inset-0 z-[999999] bg-black/60 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="bg-gray-800/90 backdrop-blur-2xl rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl transform transition-all duration-300 scale-100 border border-white/20">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-white">
            تحقق من توفر التاريخ - {reservationType === 'single' ? 'حجز يوم واحد' : 'حجز متعدد الأيام'}
          </h3>
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white/80 transition-colors duration-200 hover:bg-white/10 p-2 rounded-xl"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-6">
          {reservationType === 'single' ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-white mb-2">التاريخ</label>
                <DatePicker
                  selected={selectedDate ? new Date(selectedDate) : null}
                  onChange={(date: Date | null) => {
                    if (date) {
                      if (isNaN(date.getTime())) return;
                      const year = date.getFullYear();
                      if (year < 1900 || year > 2100) return;
                      
                      const dateString = date.toISOString().split('T')[0];
                      setSelectedDate(dateString);
                    } else {
                      setSelectedDate('');
                    }
                  }}
                  dateFormat="dd/MM/yyyy"
                  placeholderText="DD/MM/YYYY"
                  className="w-full px-4 py-3 bg-gray-700/50 border border-white/20 rounded-lg text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50"
                  required
                  showYearDropdown
                  scrollableYearDropdown
                  yearDropdownItemNumber={100}
                  minDate={new Date()}
                  maxDate={new Date(2100, 11, 31)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-white mb-2">الفترة</label>
                <select
                  value={selectedPeriod}
                  onChange={(e) => setSelectedPeriod(e.target.value as 'morning' | 'evening')}
                  className="w-full px-4 py-3 bg-gray-700/50 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50"
                >
                  <option value="morning" className="text-gray-800">صباح</option>
                  <option value="evening" className="text-gray-800">مساء</option>
                </select>
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-white mb-2">الفترات المتعددة</label>
              <div className="bg-gray-700/50 rounded-lg p-4 border border-white/20">
                <MultiDayPeriodsSelector
                  periods={multiDayPeriods}
                  onChange={setMultiDayPeriods}
                  error=""
                />
              </div>
            </div>
          )}
          
          <button
            onClick={checkAvailability}
            disabled={
              checking || 
              (reservationType === 'single' && (!selectedDate || !selectedPeriod)) ||
              (reservationType === 'multi_day' && (!multiDayPeriods || multiDayPeriods.length === 0))
            }
            className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 font-medium"
          >
            {checking ? 'جاري التحقق...' : 'تحقق من توفر التاريخ'}
          </button>
          
          {/* Availability Result */}
          {availabilityResult && (
            <div className={`p-4 rounded-lg text-sm ${
              availabilityResult.available 
                ? 'bg-green-500/20 border border-green-500/30 text-green-100' 
                : 'bg-red-500/20 border border-red-500/30 text-red-100'
            }`}>
              <div className="font-medium mb-2">
                {availabilityResult.message}
              </div>
              
              {/* Show conflicts if any */}
              {availabilityResult.conflicts && availabilityResult.conflicts.length > 0 && (
                <div className="mt-3 space-y-2">
                  <div className="font-medium">التعارضات:</div>
                  {availabilityResult.conflicts.map((conflict, index) => (
                    <div key={index} className="text-sm bg-red-500/20 p-2 rounded">
                      • {conflict.message}
                    </div>
                  ))}
                </div>
              )}
              
              {availabilityResult.available && (
                <button
                  onClick={handleBookNow}
                  className="mt-3 w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 font-medium"
                >
                  احجز هذا التاريخ
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export { ReservationAvailabilityModal };
