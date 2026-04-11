'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import EmployerReservations from '@/components/dashboard/EmployerReservations';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function EmployerDashboard() {
  const [user, setUser] = useState<any>(null);
  const [reservations, setReservations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentUserId, setCurrentUserId] = useState<string>('');
  const [notification, setNotification] = useState<{
    show: boolean;
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message: string;
    onConfirm?: () => void;
  }>({
    show: false,
    type: 'info',
    title: '',
    message: ''
  });
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in and has proper role
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      router.push('/login');
      return;
    }

    const parsedUser = JSON.parse(userData);
    console.log('Employer Dashboard - User role:', parsedUser.role);
    
    // Check if user has employer role
    if (parsedUser.role !== 'employer') {
      console.log('Access denied - User role:', parsedUser.role);
      
      // Redirect based on role
      if (parsedUser.role === 'admin' || parsedUser.role === 'sous admin') {
        router.push('/dashboard');
      } else {
        router.push('/login?error=unauthorized');
      }
      return;
    }
    
    console.log('Parsed user data:', parsedUser);
    console.log('User ID:', parsedUser.id || parsedUser._id); // Check both id and _id
    console.log('User role:', parsedUser.role);
    
    setUser(parsedUser);
    setCurrentUserId(parsedUser.id || parsedUser._id); // Use whichever exists
    
    // Fetch employer's reservations
    console.log('Fetching reservations for user ID:', parsedUser.id || parsedUser._id);
    fetchEmployerReservations(parsedUser.id || parsedUser._id, token);
    setLoading(false);
  }, [router]);

  const fetchEmployerReservations = async (userId: string, token: string) => {
    try {
      const response = await fetch(`https://dmtart.pro/konica/api/reservations/employer/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setReservations(data);
      } else {
        setError('Failed to fetch reservations');
      }
    } catch (error) {
      setError('Network error');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <LoadingSpinner size="large" text="جاري تحميل لوحة التحكم..." fullScreen={false} />
      </div>
    );
  }

  // Calculate stats from employer's reservations
  const completedReservations = reservations.filter(r => r.status === 'completed');
  const pendingReservations = reservations.filter(r => r.status === 'pending');
  const confirmedReservations = reservations.filter(r => r.status === 'confirmed');

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="relative overflow-hidden">
      {/* Animated gradient background */}
      <div className="fixed inset-0 bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
        {/* Animated orbs */}
        <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute top-0 -right-4 w-72 h-72 bg-yellow-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
        <div className="absolute bottom-0 right-20 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-6000"></div>
        
        {/* Grid pattern overlay */}
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.1) 1px, transparent 1px)`,
            backgroundSize: '50px 50px'
          }}
        />
        
        {/* Subtle noise texture */}
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`
          }}
        />
      </div>
      
      {/* Glass morphism overlay */}
      <div className="fixed inset-0 bg-black/20 backdrop-blur-sm" />
      
      <div className="relative z-10 mt-[6rem]">
        <div className="py-4 px-4 sm:px-6 lg:px-8 min-h-screen">
          <div className="max-w-7xl mx-auto">
            
            {/* Header */}
            <div className="bg-gradient-to-r from-rose-600 to-indigo-800 text-white m-4 rounded-lg">
              <div className="max-w-7xl mx-auto px-4 py-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h1 className="text-3xl font-bold">لوحة تحكم الموظفين</h1>
                    <p className="text-blue-100 mt-1">مرحباً {user?.username}</p>
                  </div>
                  <div className="text-blue-100">
                    <span className="font-medium">الموظف</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="relative bg-gradient-to-br from-white/15 via-white/10 to-white/5 backdrop-blur-2xl rounded-3xl border border-white/30 shadow-2xl p-8">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Quick Stats */}
                <div className="lg:col-span-1">
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 p-6">
                    <h2 className="text-lg font-semibold text-white mb-4">إحصائيات حجوزاتي</h2>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-blue-500/20 rounded-lg border border-blue-400/30">
                        <div>
                          <p className="text-sm text-blue-300 font-medium">إجمالي الحجوزات</p>
                          <p className="text-2xl font-bold text-blue-200">{reservations.length}</p>
                        </div>
                        <div className="text-blue-400">
                          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-green-500/20 rounded-lg border border-green-400/30">
                        <div>
                          <p className="text-sm text-green-300 font-medium">مكتملة</p>
                          <p className="text-2xl font-bold text-green-200">{completedReservations.length}</p>
                        </div>
                        <div className="text-green-400">
                          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-yellow-500/20 rounded-lg border border-yellow-400/30">
                        <div>
                          <p className="text-sm text-yellow-300 font-medium">في الانتظار</p>
                          <p className="text-2xl font-bold text-yellow-200">{pendingReservations.length}</p>
                        </div>
                        <div className="text-yellow-400">
                          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-purple-500/20 rounded-lg border border-purple-400/30">
                        <div>
                          <p className="text-sm text-purple-300 font-medium">مؤكدة</p>
                          <p className="text-2xl font-bold text-purple-200">{confirmedReservations.length}</p>
                        </div>
                        <div className="text-purple-400">
                          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012 2h2a2 2 0 012-2" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* My Reservations */}
                <div className="lg:col-span-2">
                  <EmployerReservations
                    userId={currentUserId}
                    onNotification={(notification) => {
                      setNotification({
                        show: true,
                        type: notification.type,
                        title: notification.title,
                        message: notification.message,
                        onConfirm: (notification as any).onConfirm
                      });
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>

      {/* Notification Modal */}
      {notification.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setNotification({...notification, show: false})}></div>
          <div className="relative bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl border border-white/20 shadow-2xl max-w-md w-full mx-4 p-6">
            <div className="flex items-center justify-center w-16 h-16 bg-blue-500/20 rounded-full mx-auto mb-4">
              {notification.type === 'success' && (
                <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
              {notification.type === 'error' && (
                <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
              {notification.type === 'warning' && (
                <svg className="w-8 h-8 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              )}
              {notification.type === 'info' && (
                <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
            </div>
            
            <h3 className="text-xl font-bold text-white text-center mb-3">
              {notification.title}
            </h3>
            
            <p className="text-white/80 text-center mb-6 leading-relaxed">
              {notification.message}
            </p>
            
            <div className="flex gap-3">
              {notification.onConfirm ? (
                <>
                  <button
                    onClick={() => setNotification({...notification, show: false})}
                    className="flex-1 px-4 py-3 bg-gray-700 text-white rounded-xl hover:bg-gray-600 transition-colors"
                  >
                    إلغاء
                  </button>
                  <button
                    onClick={() => {
                      notification.onConfirm?.();
                      setNotification({...notification, show: false});
                    }}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl hover:from-blue-600 hover:to-purple-600 transition-all"
                  >
                    تأكيد
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setNotification({...notification, show: false})}
                  className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl hover:from-blue-600 hover:to-purple-600 transition-all"
                >
                  حسناً
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
