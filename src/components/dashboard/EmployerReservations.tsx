'use client';

import { useState, useEffect } from 'react';

interface EmployerReservationsProps {
  userId?: string;
  onNotification?: (notification: {
    show: boolean;
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message: string;
  }) => void;
}

const EmployerReservations: React.FC<EmployerReservationsProps> = ({ 
  userId,
  onNotification
}) => {
  const [reservations, setReservations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Load reservations assigned to this employer
  const loadEmployerReservations = async () => {
    if (!userId) {
      console.log('No userId provided');
      return;
    }
    
    console.log('Loading reservations for userId:', userId);
    
    try {
      setLoading(true);
      const response = await fetch(`https://dmtart.pro/konica/api/reservations/employer/${userId}`);
      console.log('API response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('API response data:', data);
        console.log('Number of reservations found:', data.length);
        setReservations(data);
      } else {
        console.log('API call failed, trying fallback');
        // Fallback: load all reservations and filter client-side
        const allReservationsResponse = await fetch('https://dmtart.pro/konica/api/reservations');
        if (allReservationsResponse.ok) {
          const allReservations = await allReservationsResponse.json();
          console.log('All reservations:', allReservations.length);
          console.log('Looking for employer ID:', userId);
          
          const employerReservations = allReservations.filter((reservation: any) => {
            console.log('Checking reservation:', reservation._id, 'assignedEmployers:', reservation.assignedEmployers);
            return reservation.assignedEmployers && 
              reservation.assignedEmployers.some((employer: any) => {
                const match = employer._id === userId || employer.id === userId;
                console.log('Employer comparison:', employer._id, 'vs', userId, 'match:', match);
                return match;
              });
          });
          
          console.log('Filtered reservations for employer:', employerReservations.length);
          setReservations(employerReservations);
        }
      }
    } catch (error) {
      console.error('Error loading employer reservations:', error);
      if (onNotification) {
        onNotification({
          show: true,
          type: 'error',
          title: 'خطأء في التحميل',
          message: 'حدث خطأ أثناء تحميل حجوزاتك. يرجى المحاولة مرة أخرى.'
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployerReservations();
  }, [userId]);

  // Filter reservations by status
  const filteredReservations = reservations.filter(reservation => {
    return filterStatus === 'all' || reservation.status === filterStatus || (filterStatus === 'past' && new Date(reservation.date).setHours(0, 0, 0, 0) < new Date().setHours(0, 0, 0, 0));
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const getPeriodText = (period: string) => {
    return period === 'morning' ? 'صباح' : 'مساء';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500/20 text-yellow-300';
      case 'confirmed': return 'bg-blue-500/20 text-blue-300';
      case 'completed': return 'bg-green-500/20 text-green-300';
      case 'cancelled': return 'bg-red-500/20 text-red-300';
      default: return 'bg-gray-500/20 text-gray-300';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'في الانتظار';
      case 'confirmed': return 'مؤكد';
      case 'completed': return 'مكتمل';
      case 'cancelled': return 'ملغي';
      default: return status;
    }
  };

  const isUpcoming = (dateString: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(dateString) >= today;
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 gap-4">
        <h2 className="text-xl sm:text-2xl font-bold text-white">🗂️ حجوزاتي</h2>
        <div className="flex flex-wrap gap-3 w-full sm:w-auto">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all" className="bg-gray-800">جميع الحالات</option>
            <option value="past" className="bg-gray-800">الحجوزات الماضية</option>
            <option value="pending" className="bg-gray-800">في الانتظار</option>
            <option value="confirmed" className="bg-gray-800">مؤكد</option>
            <option value="completed" className="bg-gray-800">مكتمل</option>
            <option value="cancelled" className="bg-gray-800">ملغي</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
        </div>
      ) : filteredReservations.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-white/50 mb-4">
            <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-white/50 text-lg mb-4">
            {filterStatus !== 'all' ? 'لا توجد حجوزات مطابقة لهذه الحالة' : 'لا توجد حجوزات حالياً'}
          </p>
          <p className="text-white/30 text-sm">
            {filterStatus !== 'all' ? 'جرب اختيار حالة أخرى' : 'ستظهر الحجوزات المسندة إليك هنا'}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredReservations.map((reservation) => (
            <div 
              key={reservation._id} 
              className={`bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300 ${
                isUpcoming(reservation.date) ? 'ring-2 ring-blue-500/50' : ''
              }`}
            >
              {/* Header with customer info */}
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-1">
                    {reservation.customerName}
                  </h3>
                  <p className="text-white/60 text-sm">{reservation.customerPhone}</p>
                  {reservation.customerEmail && (
                    <p className="text-white/40 text-xs truncate">{reservation.customerEmail}</p>
                  )}
                </div>
                <span className={`px-2 py-1 rounded-lg text-xs ${getStatusColor(reservation.status)}`}>
                  {getStatusText(reservation.status)}
                </span>
              </div>

              {/* Main reservation details */}
              <div className="space-y-3">
                {/* Date */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-white/60 text-xs">التاريخ</p>
                    <p className="text-white font-medium">{formatDate(reservation.date)}</p>
                  </div>
                </div>

                {/* Period */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-white/60 text-xs">الفترة</p>
                    <p className="text-white font-medium">{getPeriodText(reservation.period)}</p>
                  </div>
                </div>

                {/* Location */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-white/60 text-xs">الموقع</p>
                    <p className="text-white font-medium">
                      {reservation.location || reservation.hallName || 'غير محدد'}
                    </p>
                  </div>
                </div>

                {/* Wedding info if available */}
                {(reservation.groomName || reservation.brideName) && (
                  <div className="pt-3 border-t border-white/10">
                    <p className="text-white/60 text-xs mb-2">تفاصيل العرس</p>
                    <div className="space-y-1">
                      {reservation.groomName && (
                        <p className="text-white/80 text-sm">
                          <span className="text-blue-400">العريس:</span> {reservation.groomName}
                        </p>
                      )}
                      {reservation.brideName && (
                        <p className="text-white/80 text-sm">
                          <span className="text-pink-400">العروس:</span> {reservation.brideName}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Pack info */}
                {(reservation.packs || reservation.pack) && (
                  <div className="pt-3 border-t border-white/10">
                    <p className="text-white/60 text-xs mb-1">الباقة</p>
                    <p className="text-white font-medium text-sm">
                      {reservation.packs
                        ? reservation.packs.map((p: any) => p?.name || '').filter(Boolean).join(', ')
                        : reservation.pack?.name || ''}
                    </p>
                  </div>
                )}

                {/* Upcoming indicator */}
                {isUpcoming(reservation.date) && (
                  <div className="pt-2">
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-500/20 text-blue-300 text-xs rounded-lg">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                      </svg>
                      قادم
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EmployerReservations;
