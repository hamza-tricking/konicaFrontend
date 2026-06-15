'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import LoadingSpinner from '@/components/LoadingSpinner';

interface User {
  id: string;
  username: string;
  role: string;
  fullName?: string;
  profilePhoto?: string;
}

interface Reservation {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  date: string;
  period: string;
  pack?: {
    name: string;
    price: number;
    features: string[];
  };
  packs?: Array<{
    name: string;
    price: number;
    features: string[];
  }>;
  teamPreference: string;
  assignedEmployer?: {
    username: string;
    fullName?: string;
  };
  invoice: {
    packPrice: number;
    additionalCharges: number;
    discount: number;
    totalPrice: number;
    paidAmount: number;
    remainingAmount: number;
  };
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  notes?: string;
  createdAt: string;
}

export default function EmployerDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [activeTab, setActiveTab] = useState<'pending' | 'upcoming' | 'completed'>('pending');

  useEffect(() => {
    // Check authentication and role
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      router.push('/login');
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);
      if (parsedUser.role !== 'employer') {
        router.push('/login');
        return;
      }
      setUser(parsedUser);
      loadReservations();
    } catch (error) {
      console.error('Error parsing user data:', error);
      router.push('/login');
    } finally {
      setLoading(false);
    }
  }, [router]);

  const loadReservations = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/reservations', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setReservations(data);
      }
    } catch (error) {
      console.error('Error loading reservations:', error);
    }
  };

  const handleUpdateReservationStatus = async (reservationId: string, status: Reservation['status']) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/reservations/${reservationId}/status`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status })
      });
      
      if (response.ok) {
        loadReservations(); // Reload reservations
      } else {
        console.error('Error updating reservation status');
      }
    } catch (error) {
      console.error('Error updating reservation status:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const getFilteredReservations = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    switch (activeTab) {
      case 'pending':
        return reservations.filter(r => r.status === 'pending');
      case 'upcoming':
        return reservations.filter(r => 
          (r.status === 'confirmed' || r.status === 'pending') && 
          new Date(r.date) >= today
        );
      case 'completed':
        return reservations.filter(r => r.status === 'completed');
      default:
        return reservations;
    }
  };

  const getStatusColor = (status: Reservation['status']) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: Reservation['status']) => {
    switch (status) {
      case 'confirmed':
        return 'مؤكد';
      case 'pending':
        return 'في الانتظار';
      case 'completed':
        return 'مكتمل';
      case 'cancelled':
        return 'ملغي';
      default:
        return status;
    }
  };

  const getPeriodText = (period: string) => {
    const periods: { [key: string]: string } = {
      morning: 'صباح',
      afternoon: 'بعد الظهر',
      evening: 'مساء'
    };
    return periods[period] || period;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
        <LoadingSpinner size="large" text="جاري تحميل لوحة التحكم..." fullScreen={false} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
      
      {/* Background Pattern */}
      <div 
        className="absolute inset-x-0 top-0 h-full opacity-20 pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}
      />
      
      <div className="relative" style={{ paddingTop: '5px' }}>
        <div className="py-8 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600/80 via-indigo-600/80 to-purple-600/80 backdrop-blur-xl shadow-2xl rounded-3xl mb-8 border border-white/20 overflow-hidden relative">
              {/* Header Background Pattern */}
              <div 
                className="absolute inset-0 opacity-5 -z-10"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M0 40L40 0H20L0 20M40 40V20L20 40'/%3E%3C/g%3E%3C/svg%3E")`
                }}
              />
              
              <div className="relative px-8 py-6 border-b border-white/20">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-4xl font-bold text-white mb-2 drop-shadow-lg">
                      لوحة تحكم الموظف
                    </h1>
                    <p className="text-white/90 text-lg font-medium">مرحباً بك، {user?.fullName || user?.username}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white px-6 py-3 rounded-xl text-sm font-medium transition-all duration-200 transform hover:scale-105 shadow-lg border border-white/30 relative"
                  >
                    <div className="flex items-center">
                      <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      تسجيل الخروج
                    </div>
                  </button>
                </div>
              </div>

              {/* Tabs */}
              <div className="border-b border-white/20">
                <nav className="flex -mb-px">
                  <button
                    onClick={() => setActiveTab('pending')}
                    className={`py-4 px-8 border-b-2 font-medium text-sm transition-all duration-200 relative ${
                      activeTab === 'pending'
                        ? 'border-white text-white bg-white/10'
                        : 'border-transparent text-white/70 hover:text-white hover:border-white/30 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center">
                      <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      في الانتظار
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveTab('upcoming')}
                    className={`py-4 px-8 border-b-2 font-medium text-sm transition-all duration-200 relative ${
                      activeTab === 'upcoming'
                        ? 'border-white text-white bg-white/10'
                        : 'border-transparent text-white/70 hover:text-white hover:border-white/30 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center">
                      <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      القادمة
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveTab('completed')}
                    className={`py-4 px-8 border-b-2 font-medium text-sm transition-all duration-200 relative ${
                      activeTab === 'completed'
                        ? 'border-white text-white bg-white/10'
                        : 'border-transparent text-white/70 hover:text-white hover:border-white/30 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center">
                      <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      مكتملة
                    </div>
                  </button>
                </nav>
              </div>
            </div>

            {/* Tab Content */}
            <div className="bg-white/90 backdrop-blur-xl shadow-2xl rounded-3xl border border-white/20">
              <div className="p-8">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-100">
                    <thead className="bg-gray-50/50">
                      <tr>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">العميل</th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">الهاتف</th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">الباقة</th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">التاريخ</th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">الفترة</th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">السعر</th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">الحالة</th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">إجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white/50 divide-y divide-gray-100">
                      {getFilteredReservations().map((reservation) => (
                        <tr key={reservation.id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{reservation.customerName}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-500">{reservation.customerPhone}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-500">
                              {reservation.packs
                                ? reservation.packs.map((p: any) => p?.name || '').filter(Boolean).join(', ')
                                : reservation.pack?.name || ''}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-500">{reservation.date}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-500">{getPeriodText(reservation.period)}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-bold text-green-600">${reservation.invoice.totalPrice}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(reservation.status)}`}>
                              {getStatusText(reservation.status)}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            {reservation.status === 'pending' && (
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleUpdateReservationStatus(reservation.id, 'confirmed')}
                                  className="px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs font-medium transition-colors"
                                >
                                  تأكيد
                                </button>
                                <button
                                  onClick={() => handleUpdateReservationStatus(reservation.id, 'cancelled')}
                                  className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-medium transition-colors"
                                >
                                  إلغاء
                                </button>
                              </div>
                            )}
                            {reservation.status === 'confirmed' && (
                              <button
                                onClick={() => handleUpdateReservationStatus(reservation.id, 'completed')}
                                className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium transition-colors"
                              >
                                إتمام
                              </button>
                            )}
                            {(reservation.status === 'completed' || reservation.status === 'cancelled') && (
                              <span className="text-gray-400 text-xs">لا توجد إجراءات</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
