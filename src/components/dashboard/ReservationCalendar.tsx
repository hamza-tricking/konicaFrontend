import React, { useState, useEffect } from 'react';

interface ReservationCalendarProps {
  reservations: any[]; // Use any[] to avoid type conflicts
  onNotification?: (notification: any) => void;
  onDateClick?: (date: Date) => void; // New callback for date clicks
  onEditReservation?: (reservation: any) => void; // New callback for editing reservations
  packs?: any[];
  eventTypes?: any[];
  users?: any[];
}

const getPackName = (pack: any) => {
  if (typeof pack === 'object' && pack.name) {
    return pack.name;
  } else if (typeof pack === 'string') {
    return pack;
  } else {
    return 'باقة غير محددة';
  }
};

const ReservationCalendar: React.FC<ReservationCalendarProps> = ({
  reservations,
  onNotification,
  onDateClick,
  onEditReservation,
  packs = [],
  eventTypes = [],
  users = []
}) => {
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  useEffect(() => {
    generateMonth();
  }, [currentMonth]);

  const generateMonth = () => {
    // This function will be used to generate calendar days in the render section
  };

  const handleReservationClick = (reservation: any, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent date selection
    if (onEditReservation) {
      onEditReservation(reservation);
    }
  };

  const goToPreviousMonth = () => {
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(newMonth.getMonth() - 1);
    setCurrentMonth(newMonth);
    setSelectedDate(null);
  };

  const goToNextMonth = () => {
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(newMonth.getMonth() + 1);
    setCurrentMonth(newMonth);
    setSelectedDate(null);
  };

  const goToCurrentMonth = () => {
    setCurrentMonth(new Date());
    setSelectedDate(null);
  };

  const getReservationsForDate = (date: Date) => {
    const dayReservations = reservations.filter(reservation => {
      // Handle multi-day reservations
      if (reservation.reservationType === 'multi_day' && reservation.multiDayPeriods) {
        return reservation.multiDayPeriods.some((period: any) => {
          const startDate = new Date(period.startDate);
          const endDate = new Date(period.endDate);
          
          // Use UTC comparison for consistent date matching
          const checkDateUTC = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
          const startUTC = Date.UTC(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
          const endUTC = Date.UTC(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());
          
          // Check if the date is within the multi-day period range
          if (checkDateUTC >= startUTC && checkDateUTC <= endUTC) {
            return true; // Date is within range, include this reservation
          }
          return false;
        });
      }
      
      // Handle single-day reservations using UTC
      if (reservation.date) {
        const reservationDate = new Date(reservation.date);
        const reservationUTC = Date.UTC(reservationDate.getFullYear(), reservationDate.getMonth(), reservationDate.getDate());
        const checkUTC = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
        
        return checkUTC === reservationUTC;
      }
      
      return false;
    });
    
    return dayReservations;
  };

  const getActiveReservationsForDate = (date: Date) => {
    const dayReservations = reservations.filter(reservation => {
      // Skip cancelled reservations
      if (reservation.status === 'cancelled') return false;
      
      // Handle multi-day reservations
      if (reservation.reservationType === 'multi_day' && reservation.multiDayPeriods) {
        return reservation.multiDayPeriods.some((period: any) => {
          const startDate = new Date(period.startDate);
          const endDate = new Date(period.endDate);
          
          // Use UTC comparison for consistent date matching
          const checkDateUTC = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
          const startUTC = Date.UTC(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
          const endUTC = Date.UTC(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());
          
          // Check if the date is within the multi-day period range
          if (checkDateUTC >= startUTC && checkDateUTC <= endUTC) {
            return true; // Date is within range, include this reservation
          }
          return false;
        });
      }
      
      // Handle single-day reservations using UTC
      if (reservation.date) {
        const reservationDate = new Date(reservation.date);
        const reservationUTC = Date.UTC(reservationDate.getFullYear(), reservationDate.getMonth(), reservationDate.getDate());
        const checkUTC = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
        
        return checkUTC === reservationUTC;
      }
      
      return false;
    });
    
    return dayReservations;
  };

  const getReservedPeriodsForDate = (date: Date) => {
    const reservedPeriods = new Set<string>();
    
    reservations.forEach(reservation => {
      // Skip cancelled reservations
      if (reservation.status === 'cancelled') return;
      
      // Handle multi-day reservations
      if (reservation.reservationType === 'multi_day' && reservation.multiDayPeriods) {
        reservation.multiDayPeriods.forEach((period: any) => {
          // Use UTC dates to avoid timezone issues
          const startDate = new Date(period.startDate);
          const endDate = new Date(period.endDate);
          
          // Create UTC date components for consistent comparison
          const checkDateUTC = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
          const startUTC = Date.UTC(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
          const endUTC = Date.UTC(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());
          
          // Check if the date is within the multi-day period range (using UTC)
          if (checkDateUTC >= startUTC && checkDateUTC <= endUTC) {
            // Determine which periods are reserved based on the date position
            if (checkDateUTC === startUTC) {
              // Start date logic
              if (period.startPeriod === 'morning') {
                // If start is morning, reserve both morning and evening
                reservedPeriods.add('morning');
                reservedPeriods.add('evening');
              } else {
                // If start is evening, reserve only evening
                reservedPeriods.add('evening');
              }
            } else if (checkDateUTC === endUTC) {
              // End date logic
              if (period.endPeriod === 'morning') {
                // If end is morning, reserve only morning
                reservedPeriods.add('morning');
              } else {
                // If end is evening, reserve both morning and evening
                reservedPeriods.add('morning');
                reservedPeriods.add('evening');
              }
            } else {
              // Middle dates: reserve both periods
              reservedPeriods.add('morning');
              reservedPeriods.add('evening');
            }
          }
        });
      } else if (reservation.date) {
        // Handle single-day reservations using UTC
        const reservationDate = new Date(reservation.date);
        const reservationUTC = Date.UTC(reservationDate.getFullYear(), reservationDate.getMonth(), reservationDate.getDate());
        const checkUTC = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
        
        if (checkUTC === reservationUTC) {
          reservedPeriods.add(reservation.period);
        }
      }
    });
    
    return Array.from(reservedPeriods);
  };

  const getPeriodColor = (period: string) => {
    switch (period) {
      case 'morning':
        return 'bg-gradient-to-r from-orange-500/20 to-yellow-500/20 text-orange-300 border-orange-500/30';
      case 'evening':
        return 'bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-indigo-300 border-indigo-500/30';
      default:
        return 'bg-gradient-to-r from-gray-500/20 to-slate-500/20 text-gray-300 border-gray-500/30';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-gradient-to-r from-yellow-500/20 to-amber-500/20 text-yellow-300 border-yellow-500/30';
      case 'confirmed':
        return 'bg-gradient-to-r from-blue-500/20 to-cyan-500/20 text-blue-300 border-blue-500/30';
      case 'completed':
        return 'bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-green-300 border-green-500/30';
      case 'cancelled':
        return 'bg-gradient-to-r from-red-500/20 to-rose-500/20 text-red-300 border-red-500/30';
      default:
        return 'bg-gradient-to-r from-gray-500/20 to-slate-500/20 text-gray-300 border-gray-500/30';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return 'في الانتظار';
      case 'confirmed':
        return 'مؤكد';
      case 'completed':
        return 'مكتمل';
      case 'cancelled':
        return 'ملغي';
      default:
        return status;
    }
  };

  const getDayReservationStatus = (date: Date) => {
    const dayReservations = getReservationsForDate(date);
    const activeReservations = getActiveReservationsForDate(date);
    
    if (activeReservations.length === 0) {
      return 'empty';
    } else if (activeReservations.length >= 2) {
      return 'full';
    } else {
      return 'available';
    }
  };

  const getDayStatusColor = (status: string) => {
    switch (status) {
      case 'empty':
        return 'border-white/10 hover:border-white/20';
      case 'available':
        return 'border-green-500/30 hover:border-green-500/50 bg-green-900/10';
      case 'full':
        return 'border-red-500/30 hover:border-red-500/50 bg-red-900/10';
      default:
        return 'border-white/10 hover:border-white/20';
    }
  };

  const getPeriodText = (period: string) => {
    return period === 'morning' ? 'صباح' : 'مساء';
  };

  const generateCalendarDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days = [];
    const current = new Date(startDate);
    
    for (let i = 0; i < 42; i++) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    
    return days;
  };

  const getMonthDateRange = () => {
    const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    const month = months[currentMonth.getMonth()];
    const year = currentMonth.getFullYear();
    
    return `${month} ${year}`;
  };
  const formatDate = (date: Date) => {
    const days = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    
    return {
      dayName: days[date.getDay()],
      dayNumber: date.getDate(),
      month: months[date.getMonth()],
      isToday: date.toDateString() === new Date().toDateString(),
      isCurrentMonth: date.getMonth() === currentMonth.getMonth()
    };
  };

  return (
    <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6 gap-4">
        <div>
          <h3 className="text-xl font-bold text-white flex items-center mb-2">
            🗓️ رزنامة الحجوزات
          </h3>
          <div className="text-lg font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent px-4 py-2 rounded-lg inline-block shadow-lg shadow-blue-500/20">
            {getMonthDateRange()}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white/5 rounded-lg p-1">
            <button
              onClick={goToNextMonth}
              className="p-3 text-white/80 hover:text-white hover:bg-white/20 rounded-lg transition-all duration-200 flex items-center gap-2 group"
              title="الشهر التالي"
            >
              <svg className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              <span className="text-sm font-medium hidden sm:block">التالي</span>
            </button>
            {currentMonth.getMonth() !== new Date().getMonth() && currentMonth.getFullYear() !== new Date().getFullYear() && (
              <button
                onClick={goToCurrentMonth}
                className="px-4 py-2 text-sm text-white/80 hover:text-white hover:bg-white/20 rounded-lg transition-all duration-200 font-medium"
                title="الشهر الحالي"
              >
                اليوم
              </button>
            )}
            <button
              onClick={goToPreviousMonth}
              className="p-3 text-white/80 hover:text-white hover:bg-white/20 rounded-lg transition-all duration-200 flex items-center gap-2 group"
              title="الشهر السابق"
            >
              <span className="text-sm font-medium hidden sm:block">السابق</span>
              <svg className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          </div>
          <div className="text-sm text-white/60 bg-white/5 px-3 py-1.5 rounded-lg">
            {currentMonth.getMonth() === new Date().getMonth() && currentMonth.getFullYear() === new Date().getFullYear() ? 'الشهر الحالي' : ''}
          </div>
        </div>
      </div>

      {/* Week day headers */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2">
        {['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'].map((day, index) => (
          <div key={index} className="text-center text-xs font-medium text-white/60 py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar days grid */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-6">
        {generateCalendarDays().map((date: Date, index: number) => {
          const { dayName, dayNumber, month, isToday, isCurrentMonth } = formatDate(date);
          const dayReservations = getReservationsForDate(date);
          const activeReservations = getActiveReservationsForDate(date);
          const dayStatus = getDayReservationStatus(date);
          
          return (
            <div
              key={index}
              className={`
                relative bg-gray-900/50 rounded-lg p-1 sm:text-md text-sm sm:p-3 border transition-all duration-200
                ${getDayStatusColor(dayStatus)}
                ${isCurrentMonth ? 'cursor-pointer hover:scale-105' : 'cursor-not-allowed opacity-40'}
                ${isToday ? 'ring-2 ring-blue-500 bg-blue-900/20' : ''}
                ${selectedDate?.toDateString() === date.toDateString() ? 'bg-blue-900/30 border-blue-500/30' : ''}
              `}
              onClick={() => isCurrentMonth && activeReservations.length < 2 && onDateClick && onDateClick(date)}
            >
              <div className="text-center mb-1 sm:mb-2">
                <div className={`text-sm sm:text-base font-bold ${
                  isToday ? 'text-blue-300' : 
                  isCurrentMonth ? 'text-white' : 'text-white/40'
                }`}>
                  {dayNumber}
                </div>
                {!isCurrentMonth && (
                  <div className="text-xs text-white/30">
                    {month}
                  </div>
                )}
              </div>

              {isCurrentMonth && (
                <div className="space-y-1">
                  {/* Show reserved periods for this date */}
                  {(() => {
                    const reservedPeriods = getReservedPeriodsForDate(date);
                    const uniqueReservations = getActiveReservationsForDate(date);
                    
                    return reservedPeriods.slice(0, 2).map((period, index) => {
                      
                      // Find a reservation that matches this period
                      const matchingReservation = uniqueReservations.find(res => {
                        if (res.reservationType === 'multi_day') {
                          return res.multiDayPeriods.some((p: any) => {
                            const startDate = new Date(p.startDate);
                            const endDate = new Date(p.endDate);
                            // Use UTC comparison for consistent date matching
                            const checkDateUTC = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
                            const startUTC = Date.UTC(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
                            const endUTC = Date.UTC(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());
                            
                            if (checkDateUTC >= startUTC && checkDateUTC <= endUTC) {
                              const isStartDate = checkDateUTC === startUTC;
                              const isEndDate = checkDateUTC === endUTC;
                              
                              if (isStartDate) {
                                // Start date logic
                                if (p.startPeriod === 'morning') {
                                  // If start is morning, both periods are valid
                                  return period === 'morning' || period === 'evening';
                                } else {
                                  // If start is evening, only evening is valid
                                  return period === 'evening';
                                }
                              } else if (isEndDate) {
                                // End date logic
                                if (p.endPeriod === 'morning') {
                                  // If end is morning, only morning is valid
                                  return period === 'morning';
                                } else {
                                  // If end is evening, both periods are valid
                                  return period === 'morning' || period === 'evening';
                                }
                              } else {
                                // Middle dates: both periods are valid
                                return period === 'morning' || period === 'evening';
                              }
                            }
                            return false;
                          });
                        } else {
                          return res.period === period;
                        }
                      });
                      
                      return (
                        <div
                          key={`${period}-${index}`}
                          className={`
                            text-xs sm:p-1 p-0.5 rounded border truncate cursor-pointer
                            hover:scale-105 transition-transform duration-200
                            ${getPeriodColor(period)}
                          `}
                          title={`${matchingReservation?.customerName || 'حجز'} - ${getPeriodText(period)} (اضغط للتعديل)`}
                          onClick={(e) => matchingReservation && handleReservationClick(matchingReservation, e)}
                        >
                          <div className="font-medium truncate hidden sm:block">
                            {matchingReservation?.customerName || 'حجز'}
                          </div>
                          <div className="text-xs opacity-75">
                            {getPeriodText(period)}
                          </div>
                        </div>
                      );
                    });
                  })()}

                  {(() => {
                    const reservedPeriods = getReservedPeriodsForDate(date);
                    if (reservedPeriods.length > 2) {
                      return (
                        <div className="text-xs text-white/40 text-center p-1">
                          +{reservedPeriods.length - 2}
                        </div>
                      );
                    }
                    return null;
                  })()}

                  {getActiveReservationsForDate(date).length === 0 && (
                    <div 
                      className="text-xs text-white/20 text-center p-1 hidden sm:block cursor-pointer hover:bg-white/10 rounded"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onDateClick) onDateClick(date);
                      }}
                    >
                      فارغ
                    </div>
                  )}

                  {/* Status indicator */}
                  <div className="flex justify-center mt-1">
                    {(() => {
                      const reservedPeriods = getReservedPeriodsForDate(date);
                      if (reservedPeriods.length === 0) {
                        return isCurrentMonth && <div className="w-2 h-2 bg-gray-500 rounded-full"></div>;
                      } else if (reservedPeriods.length >= 2) {
                        return <div className="w-2 h-2 bg-red-500 rounded-full"></div>;
                      } else {
                        return <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>;
                      }
                    })()}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-white/60 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-full"></div>
          <span>حجز صباحي (اضغط للتعديل)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"></div>
          <span>حجز مسائي (اضغط للتعديل)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <span>متاح للحجز</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-red-500 rounded-full"></div>
          <span>ممتلئ</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
          <span>اليوم</span>
        </div>
      </div>

      {selectedDate && (
        <div className="bg-gray-900/50 rounded-xl p-4 border border-white/10">
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-lg font-semibold text-white">
              حجوزات {formatDate(selectedDate).dayName}، {formatDate(selectedDate).dayNumber} {formatDate(selectedDate).month}
            </h4>
            <button
              onClick={() => setSelectedDate(null)}
              className="text-white/40 hover:text-white/60 transition-colors"
            >
              ✕
            </button>
          </div>

          <div className="space-y-2">
            {getReservationsForDate(selectedDate).map((reservation) => (
              <div
                key={reservation._id}
                className="bg-gray-800/50 rounded-lg p-3 border border-white/5 cursor-pointer hover:bg-gray-800/70 transition-colors duration-200"
                onClick={() => onEditReservation && onEditReservation(reservation)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="font-medium text-white mb-1">
                      {reservation.customerName}
                    </div>
                    <div className="text-sm text-white/60">
                      📦 {getPackName(reservation.pack)} • ⏰ {getPeriodText(reservation.period)}
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs border ${getStatusColor(reservation.status)}`}>
                    {getStatusText(reservation.status)}
                  </span>
                </div>
              </div>
            ))}

            {getActiveReservationsForDate(selectedDate).length === 0 && (
              <div className="text-center text-white/40 py-4">
                {getReservationsForDate(selectedDate).length === 0 
                  ? 'لا توجد حجوزات في هذا اليوم' 
                  : 'لا توجد حجوزات نشطة في هذا اليوم (جميع الحجوزات ملغية)'
                }
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ReservationCalendar;
