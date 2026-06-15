'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { StatsCards } from '@/components/dashboard/StatsCards';
import NavigationTabs from '@/components/dashboard/NavigationTabs';
import UserManagement from '@/components/dashboard/UserManagement';
import ReservationsTable from '@/components/dashboard/ReservationsTable';
import ReservationsManagement from '@/components/dashboard/ReservationsManagement';
import ReservationFormModal from '@/components/dashboard/ReservationFormModal';
import ReservationCalendar from '@/components/dashboard/ReservationCalendar';
import RecentActivity from '@/components/dashboard/RecentActivity';
import { QuickActions } from '@/components/dashboard/QuickActions';
import UserFormModal from '@/components/dashboard/UserFormModal';
import NotificationModal from '@/components/dashboard/NotificationModal';
import PackagesManagement from '@/components/dashboard/PackagesManagement';
import PackFormModal from '@/components/dashboard/PackFormModal';
import ExtraServicesManagement from '@/components/dashboard/ExtraServicesManagement';
import ExtraServiceFormModal from '@/components/dashboard/ExtraServiceFormModal';
import EventTypesManagement from '@/components/dashboard/EventTypesManagement';
import EventTypeFormModal from '@/components/dashboard/EventTypeFormModal';
import { processImageUrl, decodeImageUrl } from '@/utils/imageUtils';
import type { ExtraServiceFormValues } from '@/components/dashboard/ExtraServiceFormModal';
import FinancialManagement from '@/components/dashboard/FinancialManagement';
import { OrdersManagement } from '@/components/dashboard/OrdersManagement';
import HistoryManagement from '@/components/dashboard/HistoryManagement';
import NotificationsManagement from '@/components/dashboard/NotificationsManagement';
import { blobAnimation } from '@/utilits/blobanimation';
import LoadingSpinner from '@/components/LoadingSpinner';



// Stats Story Component is now in StatsCards.tsx

// Quick Action Button Component
const QuickActionButton = ({
  title,
  description,
  icon,
  iconBg,
  iconColor,
  action,
  onAction
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  action: string;
  onAction: (action: string) => void;
}) => (
  <button
    onClick={() => onAction(action)}
    className="relative group w-full"
  >
    <div className={`absolute inset-0 ${iconBg} rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-all duration-500`}></div>
    <div className="relative bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:bg-white/20 hover:shadow-2xl transition-all duration-500">
      <div className={`w-12 h-12 ${iconBg} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
        <div className={iconColor}>{icon}</div>
      </div>
      <p className="font-medium text-white">{title}</p>
      <p className="text-sm text-white/70">{description}</p>
    </div>
  </button>
);

// Activity Item Component
const ActivityItem = ({
  title,
  subtitle,
  time,
  color
}: {
  title: string;
  subtitle: string;
  time: string;
  color: string;
}) => (
  <div className="flex items-start space-x-3 space-x-reverse">
    <div className={`w-2 h-2 ${color} rounded-full mt-2 `}></div>
    <div className="flex-1">
      <p className="text-sm font-medium text-white">{title}</p>
      <p className="text-xs text-white/70">{subtitle}</p>
      <p className="text-xs text-white/50">{time}</p>
    </div>
  </div>
);

interface User {
  id: string;
  username: string;
  role: string;
  fullName?: string;
  profilePhoto?: string;
}

interface Reservation {
  _id: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  location?: string;
  groomName?: string;
  brideName?: string;
  hallName?: string;
  date: string;
  period: string;
  reservationType: 'single' | 'multi_day';
  multiDayPeriods?: Array<{
    date: string;
    period: 'morning' | 'evening';
    description: string;
  }>;
  pack: any;
  typePhotographie: any;
  teamPreference: string;
  assignedEmployers: any[];
  notes?: string;
  status?: string;
  invoice?: {
    packPrice?: number;
    additionalCharges?: number;
    discount?: number;
    totalPrice?: number;
    paidAmount?: number;
    remainingAmount?: number;
  };
  additionalItems?: Array<{
    name: string;
    price: number;
    quantity: number;
    serviceId?: string;
    _id?: string;
  }>;
  createdAt?: string;
  updatedAt?: string;
}

interface Package {
  id: string;
  name: string;
  sellPrice: number;
  cost: number;
  features: string[];
  expectedProfit: number;
}

interface Staff {
  id: string;
  name: string;
  role: string;
  phone: string;
  salaryPerEvent: number;
  salaryPerDay: number;
  notes: string;
  paymentStatus: 'unpaid' | 'paid';
  lastPaymentDate?: string;
}

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();

  // ALL useState calls must be here - before any conditional logic
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [selectedStat, setSelectedStat] = useState<string | null>(null);
  const [statsData, setStatsData] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'reservations' | 'orders' | 'users' | 'packages' | 'services' | 'events' | 'staff' | 'finance' | 'history' | 'notifications'>(() => {
    // Get saved tab from localStorage or default to 'overview'
    if (typeof window !== 'undefined') {
      const savedTab = localStorage.getItem('dashboardActiveTab');
      return (savedTab as any) || 'overview';
    }
    return 'overview';
  });
  const [users, setUsers] = useState<any[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [packs, setPacks] = useState<any[]>([]);
  const [extraServices, setExtraServices] = useState<any[]>([]);
  const [eventTypes, setEventTypes] = useState<any[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [showUserForm, setShowUserForm] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [showPackForm, setShowPackForm] = useState(false);
  const [packFormLoading, setPackFormLoading] = useState(false);
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [serviceFormLoading, setServiceFormLoading] = useState(false);
  const [showEventTypeForm, setShowEventTypeForm] = useState(false);
  const [eventTypeFormLoading, setEventTypeFormLoading] = useState(false);
  const [showReservationForm, setShowReservationForm] = useState(false);
  const [reservationFormLoading, setReservationFormLoading] = useState(false);
  const [editingPack, setEditingPack] = useState<any>(null);
  const [editingService, setEditingService] = useState<any>(null);
  const [editingEventType, setEditingEventType] = useState<any>(null);
  const [editingReservation, setEditingReservation] = useState<Reservation | null>(null);
  const [currentOrderForReservation, setCurrentOrderForReservation] = useState<any>(null);
  const [ordersRefreshTrigger, setOrdersRefreshTrigger] = useState(0);
  const [packFormData, setPackFormData] = useState({
    name: '',
    description: '',
    price: '',
    features: '',
    photo: ''
  });
  const [serviceFormData, setServiceFormData] = useState({
    name: '',
    description: '',
    photo: '',
    price: ''
  });
  const [eventTypeFormData, setEventTypeFormData] = useState({
    name: '',
    description: '',
    photo: ''
  });
  const [reservationFormData, setReservationFormData] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    location: '',
    groomName: '',
    brideName: '',
    hallName: '',
    date: new Date().toISOString().split('T')[0], // Default to today's date
    period: '',
    reservationType: 'single',
    multiDayPeriods: [],
    packs: [],
    typePhotographie: '',
    teamPreference: '',
    assignedEmployer: '',
    notes: '',
    packPrice: '',
    additionalCharges: '',
    discount: '',
    paidAmount: '',
    additionalItems: [],
    manualCharges: []
  });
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
  const [newUser, setNewUser] = useState({
    username: '',
    password: '',
    role: '',
    fullName: '',
    profilePhoto: ''
  });

  // ALL useEffect calls must be here - after all useState calls, before any conditional logic

  // Authentication useEffect
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      router.push('/login');
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);
      console.log('Dashboard - User role:', parsedUser.role);

      // Check if user has admin or sous admin role
      if (parsedUser.role !== 'admin' && parsedUser.role !== 'sous admin') {
        console.log('Access denied - User role:', parsedUser.role);

        // Redirect based on role - DO NOT SET USER STATE
        if (parsedUser.role === 'employer') {
          router.push('/employer-dashboard');
        } else {
          router.push('/login?error=unauthorized');
        }
        return;
      }

      setUser(parsedUser);
    } catch (error) {
      console.error('Error parsing user data:', error);
      router.push('/login');
    } finally {
      setLoading(false);
    }
  }, [router]);

  // Load dashboard data
  useEffect(() => {
    if (user) { // Only load data if user is authenticated
      loadDashboardData();
    }
  }, [user]);

  // Handle tab restrictions for sous admin
  useEffect(() => {
    if (user && user.role === 'sous admin') {
      // If current active tab is not available for sous admin, redirect to reservations
      const allowedTabs = ['reservations', 'orders'];
      if (!allowedTabs.includes(activeTab)) {
        setActiveTab('reservations');
      }
    }
  }, [user, activeTab]);

  // Save active tab to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('dashboardActiveTab', activeTab);
    }
  }, [activeTab]);

  // Recalculate stats whenever reservations change
  useEffect(() => {
    if (reservations.length > 0) {
      const totalBookings = reservations.length;
      const totalPackages = packages.length;
      const totalUsers = users.length;
      const totalRevenue = reservations.reduce((sum: number, res: any) => {
        const paidAmount = res.invoice?.paidAmount || 0;
        return sum + paidAmount;
      }, 0);

      const realStatsData = [
        {
          id: 'bookings',
          title: 'الحجوزات',
          value: totalBookings.toString(),
          icon: (
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          ),
          gradientColors: 'from-blue-500 to-purple-600',
          badgeColor: 'bg-green-500'
        },
        {
          id: 'packages',
          title: 'الباقات',
          value: totalPackages.toString(),
          icon: (
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          ),
          gradientColors: 'from-green-500 to-teal-600',
          badgeColor: 'bg-blue-500'
        },
        {
          id: 'users',
          title: 'المستخدمون',
          value: totalUsers.toString(),
          icon: (
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          ),
          gradientColors: 'from-purple-500 to-pink-600',
          badgeColor: 'bg-purple-500'
        },
        {
          id: 'revenue',
          title: 'الإيرادات',
          value: `${totalRevenue.toLocaleString()} د.م`,
          icon: (
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          ),
          gradientColors: 'from-yellow-500 to-orange-600',
          badgeColor: 'bg-yellow-500'
        }
      ];

      setStatsData(realStatsData);
    }
  }, [reservations, packages, users]);

  // Inject custom styles
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = blobAnimation;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  // Show loading or redirect - don't render dashboard content
  if (loading) {
    return (
      <LoadingSpinner size="large" text="جاري تحميل لوحة التحكم..." fullScreen={true} />
    );
  }

  // If no user (due to redirect), show nothing
  if (!user) {
    return null;
  }

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Get token for authenticated requests
      const token = localStorage.getItem('token');
      const headers = {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
      };

      // Load all data in parallel
      const [reservationsRes, packsRes, usersRes, servicesRes, eventTypesRes] = await Promise.all([
        fetch('https://dmtart.pro/konica/api/reservations', { headers }),
        fetch('https://dmtart.pro/konica/api/packs', { headers }),
        fetch('https://dmtart.pro/konica/api/users', { headers }),
        fetch('https://dmtart.pro/konica/api/extra-services', { headers }),
        fetch('https://dmtart.pro/konica/api/type-photographie', { headers })
      ]);

      // Debug: Check API responses
      console.log('API Responses:');
      console.log('Reservations status:', reservationsRes.status);
      console.log('Packs status:', packsRes.status);
      console.log('Users status:', usersRes.status);

      // Declare variables outside the if blocks
      let reservationsData: any[] = [];
      let packsData: any[] = [];
      let usersData: any[] = [];

      // Process reservations
      if (reservationsRes.ok) {
        try {
          reservationsData = await reservationsRes.json();
          setReservations(reservationsData);
        } catch (error) {
          console.error('Error parsing reservations data:', error);
        }
      } else {
        console.error('Reservations API failed:', reservationsRes.status);
      }

      // Process packages
      if (packsRes.ok) {
        try {
          packsData = await packsRes.json();
          console.log('Packs data:', packsData);
          const packagesData = packsData.map((pack: any) => ({
            id: pack._id,
            name: pack.name,
            sellPrice: pack.price || 0,
            cost: pack.cost || 0,
            features: pack.features || [],
            expectedProfit: (pack.price || 0) - (pack.cost || 0)
          }));
          setPackages(packagesData);
          setPacks(packsData); // Set packs for the packages management
        } catch (error) {
          console.error('Error parsing packs data:', error);
        }
      } else {
        console.error('Packs API failed:', packsRes.status);
      }

      // Process users
      if (usersRes.ok) {
        try {
          usersData = await usersRes.json();
          console.log('Users data:', usersData);
          setUsers(usersData);

          // Create staff data from users (excluding admins)
          const staffData = usersData
            .filter((user: any) => user.role !== 'admin' && user.role !== 'sous admin')
            .map((user: any) => ({
              id: user._id,
              name: user.fullName || user.username,
              role: user.role,
              phone: 'N/A',
              salaryPerEvent: 15000,
              salaryPerDay: 20000,
              notes: 'مستخدم النظام',
              paymentStatus: 'unpaid' as const,
              lastPaymentDate: undefined
            }));
          setStaff(staffData);
        } catch (error) {
          console.error('Error parsing users data:', error);
        }
      } else {
        console.error('Users API failed:', usersRes.status);
      }

      // Process extra services
      if (servicesRes.ok) {
        try {
          const servicesData = await servicesRes.json();
          setExtraServices(servicesData);
        } catch (error) {
          console.error('Error parsing extra services data:', error);
        }
      }

      // Process event types
      if (eventTypesRes.ok) {
        try {
          const eventTypesData = await eventTypesRes.json();
          setEventTypes(eventTypesData);
        } catch (error) {
          console.error('Error parsing event types data:', error);
        }
      }

      // Calculate totals for stats AFTER all data is processed
      // Use the actual data variables instead of state to avoid timing issues
      const totalBookings = reservationsData ? reservationsData.length : 0;
      const totalPackages = packsData ? packsData.length : 0;
      const totalUsers = usersData ? usersData.length : 0;
      const totalRevenue = reservationsData ? reservationsData.reduce((sum: number, res: any) => {
        const paidAmount = res.invoice?.paidAmount || 0;
        return sum + paidAmount;
      }, 0) : 0;

      // Debug: Log the calculated values
      console.log('Stats Calculation (using raw data):');
      console.log('Total bookings:', totalBookings);
      console.log('Total packages:', totalPackages);
      console.log('Total users:', totalUsers);
      console.log('Total revenue:', totalRevenue);
      console.log('Revenue breakdown:', reservationsData?.map((r: any) => ({
        customer: r.customerName,
        paid: r.invoice?.paidAmount || 0,
        total: r.invoice?.totalPrice || 0,
        status: r.status
      })));
      console.log('Reservations data length:', reservationsData ? reservationsData.length : 0);
      console.log('Packs data length:', packsData ? packsData.length : 0);
      console.log('Users data length:', usersData ? usersData.length : 0);

      // Update stats data with real values
      const realStatsData = [
        {
          id: 'bookings',
          title: 'الحجوزات',
          value: totalBookings.toString(),
          icon: (
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          ),
          gradientColors: 'from-blue-500 to-purple-600',
          badgeColor: 'bg-green-500'
        },
        {
          id: 'packages',
          title: 'الباقات',
          value: totalPackages.toString(),
          icon: (
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          ),
          gradientColors: 'from-purple-500 to-pink-600',
          badgeColor: 'bg-purple-500'
        },
        {
          id: 'customers',
          title: 'العملاء',
          value: totalUsers.toString(),
          icon: (
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
            </svg>
          ),
          gradientColors: 'from-green-500 to-teal-600',
          badgeColor: 'bg-green-500'
        },
        {
          id: 'revenue',
          title: 'الإيرادات',
          value: totalRevenue.toLocaleString('ar-DZ'),
          icon: (
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
            </svg>
          ),
          gradientColors: 'from-yellow-500 to-orange-600',
          badgeColor: 'bg-yellow-500'
        }
      ];

      // Set stats data
      setStatsData(realStatsData);

    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Generate recent activities from real reservations
  const recentActivities = reservations.slice(0, 4).map((reservation: any, index: number) => ({
    id: index + 1,
    title: reservation.status === 'confirmed' ? 'حجز مؤكد' : 'حجز جديد',
    subtitle: `${reservation.customerName || reservation.groomName} - ${reservation.packs ? reservation.packs.map((p: any) => p?.name).filter(Boolean).join(', ') : reservation.pack?.name || reservation.typePhotographie?.name}`,
    time: 'منذ دقائق',
    color: reservation.status === 'confirmed' ? 'bg-green-500' : 'bg-blue-500'
  }));

  // User management functions
  const handleCreateUser = async (userData: any) => {
    setFormLoading(true);

    try {
      const response = await fetch('https://dmtart.pro/konica/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      if (response.ok) {
        const createdUser = await response.json();

        // Refresh users list
        try {
          const token = localStorage.getItem('token');
          const usersRes = await fetch('https://dmtart.pro/konica/api/users', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          if (usersRes.ok) {
            const updatedUsers = await usersRes.json();
            setUsers(updatedUsers);
          }
        } catch (error) {
          console.error('Error refreshing users:', error);
          // Fallback: add the new user to existing list
          setUsers(prevUsers => [...prevUsers, createdUser]);
        }

        // Close modal and reset form
        setShowUserForm(false);
        setNewUser({
          username: '',
          password: '',
          role: '',
          fullName: '',
          profilePhoto: ''
        });

        // Show success notification
        setNotification({
          show: true,
          type: 'success',
          title: 'تم إنشاء المستخدم بنجاح!',
          message: `تم إضافة المستخدم "${userData.username}" بنجاح إلى النظام.`
        });
      } else {
        const errorData = await response.json();
        setNotification({
          show: true,
          type: 'error',
          title: 'خطأء في إنشاء المستخدم',
          message: errorData.message || 'حدث خطأ ما أثناء إنشاء المستخدم. يرجى المحاولة مرة أخرى.'
        });
      }
    } catch (error) {
      setNotification({
        show: true,
        type: 'error',
        title: 'خطأء في الاتصال',
        message: 'حدث خطأ في الاتصال بالخادم. يرجى التحقق من اتصال الإنترنت والمحاولة مرة أخرى.'
      });
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteUser = async (id: string) => {
    // Find user to get their name for the notification
    const userToDelete = users.find(user => user._id === id);
    const userName = userToDelete?.username || 'هذا المستخدم';

    setNotification({
      show: true,
      type: 'warning',
      title: 'تأكيد الحذف',
      message: `هل أنت متأكد من حذف المستخدم "${userName}"؟ لا يمكن التراجع عن هذا الإجراء.`,
      onConfirm: async () => {
        try {
          const token = localStorage.getItem('token');
          const response = await fetch(`https://dmtart.pro/konica/api/users/${id}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });

          if (response.ok) {
            setUsers(users.filter(user => user._id !== id));
            setNotification({
              show: true,
              type: 'success',
              title: 'تم حذف المستخدم',
              message: `تم حذف المستخدم "${userName}" من النظام بنجاح.`
            });
          } else {
            setNotification({
              show: true,
              type: 'error',
              title: 'خطأء في الحذف',
              message: 'حدث خطأ ما أثناء حذف المستخدم. يرجى المحاولة مرة أخرى.'
            });
          }
        } catch (error) {
          setNotification({
            show: true,
            type: 'error',
            title: 'خطأء في الاتصال',
            message: 'حدث خطأ في الاتصال بالخادم. يرجى التحقق من اتصال الإنترنت والمحاولة مرة أخرى.'
          });
        }
      }
    });
  };

  const handleUpdateUser = async (userData: any) => {
    setFormLoading(true);

    try {
      const token = localStorage.getItem('token');

      const response = await fetch(`https://dmtart.pro/konica/api/users/${userData._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          username: userData.username,
          fullName: userData.fullName,
          profilePhoto: userData.profilePhoto,
          role: userData.role
        }),
      });

      if (response.ok) {
        const updatedUser = await response.json();

        // Update users list
        setUsers(users.map(user => user._id === userData._id ? updatedUser : user));

        // Show success notification
        setNotification({
          show: true,
          type: 'success',
          title: 'تم تحديث المستخدم بنجاح!',
          message: `تم تحديث بيانات المستخدم "${userData.username}" بنجاح.`
        });
      } else {
        const errorData = await response.json();
        setNotification({
          show: true,
          type: 'error',
          title: 'خطأء في تحديث المستخدم',
          message: errorData.message || 'حدث خطأ ما أثناء تحديث المستخدم. يرجى المحاولة مرة أخرى.'
        });
      }
    } catch (error) {
      setNotification({
        show: true,
        type: 'error',
        title: 'خطأء في الاتصال',
        message: 'حدث خطأ في الاتصال بالخادم. يرجى التحقق من اتصال الإنترنت والمحاولة مرة أخرى.'
      });
    } finally {
      setFormLoading(false);
    }
  };

  // Pack management functions
  const handlePackSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPackFormLoading(true);

    try {
      // Get the latest form data from the event (passed by PackFormModal)
      const form = e.target as HTMLFormElement;
      const formData = new FormData(form);

      const name = formData.get('name') as string || packFormData.name;
      const description = formData.get('description') as string || packFormData.description;
      const price = formData.get('price') as string || packFormData.price;
      const features = formData.get('features') as string || packFormData.features;
      const photo = formData.get('photo') as string || packFormData.photo;

      const featuresArray = features.split(',').map((f: string) => f.trim()).filter((f: string) => f);

      const processedPhoto = photo ? processImageUrl(photo) : null;

      const packData: any = {
        name: name?.trim(),
        description: description?.trim(),
        price: parseFloat(price) || 0,
        features: featuresArray,
        ...(processedPhoto && { photo: processedPhoto })
      };

      console.log('Sending pack data:', packData);

      if (editingPack) {
        // Update existing pack
        const token = localStorage.getItem('token');
        const response = await fetch(`https://dmtart.pro/konica/api/packs/${editingPack._id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(packData),
        });

        if (response.ok) {
          const updatedPack = await response.json();

          // Update both packs and packages states
          setPacks(packs.map((p: any) => p._id === editingPack._id ? updatedPack : p));

          // Also update the packages state for stats
          const updatedPackage = {
            id: updatedPack._id,
            name: updatedPack.name,
            sellPrice: updatedPack.price || 0,
            cost: updatedPack.cost || 0,
            features: updatedPack.features || [],
            expectedProfit: (updatedPack.price || 0) - (updatedPack.cost || 0)
          };
          setPackages(packages.map((p: any) => p.id === updatedPack._id ? updatedPackage : p));

          setNotification({
            show: true,
            type: 'success',
            title: 'تم تحديث الباقة بنجاح',
            message: `تم تحديث الباقة "${packData.name}" بنجاح.`
          });
        }
      } else {
        // Create new pack
        const token = localStorage.getItem('token');
        const response = await fetch('https://dmtart.pro/konica/api/packs', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(packData),
        });

        if (response.ok) {
          const newPack = await response.json();

          // Update both packs and packages states
          setPacks([...packs, newPack]);

          // Also update the packages state for stats
          const newPackage = {
            id: newPack._id,
            name: newPack.name,
            sellPrice: newPack.price || 0,
            cost: newPack.cost || 0,
            features: newPack.features || [],
            expectedProfit: (newPack.price || 0) - (newPack.cost || 0)
          };
          setPackages([...packages, newPackage]);

          setNotification({
            show: true,
            type: 'success',
            title: 'تم إضافة الباقة بنجاح',
            message: `تم إضافة الباقة "${packData.name}" بنجاح إلى النظام.`
          });
        }
      }

      // Reset form
      setPackFormData({ name: '', description: '', price: '', features: '', photo: '' });
      setEditingPack(null);
      setShowPackForm(false);
    } catch (error) {
      setNotification({
        show: true,
        type: 'error',
        title: 'خطأء في حفظ الباقة',
        message: 'حدث خطأ ما أثناء حفظ الباقة. يرجى المحاولة مرة أخرى.'
      });
    } finally {
      setPackFormLoading(false);
    }
  };

  const handleEditPack = (pack: any) => {
    setEditingPack(pack);
    setPackFormData({
      name: pack.name,
      description: pack.description || '',
      price: pack.price.toString(),
      features: pack.features.join(', '),
      photo: pack.photo || ''
    });
    setShowPackForm(true);
  };

  const handleDeletePack = async (id: string) => {
    const packToDelete = packs.find((p: any) => p._id === id);

    setNotification({
      show: true,
      type: 'warning',
      title: 'تأكيد الحذف',
      message: `هل أنت متأكد من حذف الباقة "${packToDelete?.name}"؟ لا يمكن التراجع عن هذا الإجراء.`,
      onConfirm: async () => {
        try {
          const response = await fetch(`https://dmtart.pro/konica/api/packs/${id}`, {
            method: 'DELETE'
          });

          if (response.ok) {
            // Update both packs and packages states
            setPacks(packs.filter((p: any) => p._id !== id));
            setPackages(packages.filter((p: any) => p.id !== id));

            setNotification({
              show: true,
              type: 'success',
              title: 'تم حذف الباقة',
              message: `تم حذف الباقة "${packToDelete?.name}" من النظام بنجاح.`
            });
          } else {
            setNotification({
              show: true,
              type: 'error',
              title: 'خطأء في الحذف',
              message: 'حدث خطأ ما أثناء حذف الباقة. يرجى المحاولة مرة أخرى.'
            });
          }
        } catch (error) {
          setNotification({
            show: true,
            type: 'error',
            title: 'خطأء في الاتصال',
            message: 'حدث خطأ في الاتصال بالخادم. يرجى التحقق من اتصال الإنترنت والمحاولة مرة أخرى.'
          });
        }
      }
    });
  };

  // Extra Service management functions
  const handleServiceSubmit = async (formValues: ExtraServiceFormValues) => {
    setServiceFormLoading(true);

    try {
      const name = formValues.name?.trim();
      const description = formValues.description?.trim();
      const photo = formValues.photo?.trim();
      const price = formValues.price;

      const processedPhoto = photo ? processImageUrl(photo) : null;

      if (photo && !processedPhoto) {
        setNotification({
          show: true,
          type: 'error',
          title: 'رابط الصورة غير صالح',
          message: 'يرجى إدخال رابط صورة صحيح (http أو https)، أو رابط Google Drive صالح.'
        });
        return;
      }

      const serviceData: any = {
        name,
        description,
        price: parseFloat(price) || 0,
        ...(processedPhoto ? { photo: processedPhoto } : { photo: null }),
      };

      const token = localStorage.getItem('token');
      const headers = {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      };

      if (editingService) {
        const response = await fetch(`https://dmtart.pro/konica/api/extra-services/${editingService._id}`, {
          method: 'PUT',
          headers,
          body: JSON.stringify(serviceData),
        });

        if (response.ok) {
          const updatedService = await response.json();
          setExtraServices(extraServices.map((s: any) => s._id === editingService._id ? updatedService : s));
          setNotification({
            show: true,
            type: 'success',
            title: 'تم تحديث الخدمة بنجاح',
            message: `تم تحديث الخدمة "${serviceData.name}" بنجاح.`
          });
          setServiceFormData({ name: '', description: '', photo: '', price: '' });
          setEditingService(null);
          setShowServiceForm(false);
        } else {
          setNotification({
            show: true,
            type: 'error',
            title: 'خطأء في حفظ الخدمة',
            message: 'حدث خطأ ما أثناء تحديث الخدمة. يرجى المحاولة مرة أخرى.'
          });
        }
      } else {
        const response = await fetch('https://dmtart.pro/konica/api/extra-services', {
          method: 'POST',
          headers,
          body: JSON.stringify(serviceData),
        });

        if (response.ok) {
          const newService = await response.json();
          setExtraServices([...extraServices, newService]);
          setNotification({
            show: true,
            type: 'success',
            title: 'تم إضافة الخدمة بنجاح',
            message: `تم إضافة الخدمة "${serviceData.name}" بنجاح إلى النظام.`
          });
          setServiceFormData({ name: '', description: '', photo: '', price: '' });
          setEditingService(null);
          setShowServiceForm(false);
        } else {
          setNotification({
            show: true,
            type: 'error',
            title: 'خطأء في حفظ الخدمة',
            message: 'حدث خطأ ما أثناء إضافة الخدمة. يرجى المحاولة مرة أخرى.'
          });
        }
      }
    } catch (error) {
      setNotification({
        show: true,
        type: 'error',
        title: 'خطأء في حفظ الخدمة',
        message: 'حدث خطأ ما أثناء حفظ الخدمة. يرجى المحاولة مرة أخرى.'
      });
    } finally {
      setServiceFormLoading(false);
    }
  };

  const handleEditService = (service: any) => {
    setEditingService(service);
    setServiceFormData({
      name: service.name,
      description: service.description || '',
      photo: service.photo ? decodeImageUrl(service.photo) : '',
      price: service.price?.toString() || ''
    });
    setShowServiceForm(true);
  };

  const handleDeleteService = async (id: string) => {
    const serviceToDelete = extraServices.find((s: any) => s._id === id);

    setNotification({
      show: true,
      type: 'warning',
      title: 'تأكيد الحذف',
      message: `هل أنت متأكد من حذف الخدمة "${serviceToDelete?.name}"؟ لا يمكن التراجع عن هذا الإجراء.`,
      onConfirm: async () => {
        try {
          const token = localStorage.getItem('token');
          const response = await fetch(`https://dmtart.pro/konica/api/extra-services/${id}`, {
            method: 'DELETE',
            headers: {
              ...(token && { 'Authorization': `Bearer ${token}` })
            }
          });

          if (response.ok) {
            setExtraServices(extraServices.filter((s: any) => s._id !== id));
            setNotification({
              show: true,
              type: 'success',
              title: 'تم حذف الخدمة',
              message: `تم حذف الخدمة "${serviceToDelete?.name}" من النظام بنجاح.`
            });
          } else {
            setNotification({
              show: true,
              type: 'error',
              title: 'خطأء في الحذف',
              message: 'حدث خطأ ما أثناء حذف الخدمة. يرجى المحاولة مرة أخرى.'
            });
          }
        } catch (error) {
          setNotification({
            show: true,
            type: 'error',
            title: 'خطأء في الاتصال',
            message: 'حدث خطأ في الاتصال بالخادم. يرجى التحقق من اتصال الإنترنت والمحاولة مرة أخرى.'
          });
        }
      }
    });
  };

  // Event Type management functions
  const handleEventTypeSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setEventTypeFormLoading(true);

    try {
      // Get the latest form data from the event (passed by EventTypeFormModal)
      const form = e.target as HTMLFormElement;
      const formData = new FormData(form);

      const name = formData.get('name') as string || eventTypeFormData.name;
      const description = formData.get('description') as string || eventTypeFormData.description;
      const photo = formData.get('photo') as string || eventTypeFormData.photo;

      const processedPhoto = photo ? processImageUrl(photo) : null;

      const eventTypeData: any = {
        name,
        description,
        ...(processedPhoto && { photo: processedPhoto })
      };

      console.log('Sending event type data:', eventTypeData);

      if (editingEventType) {
        // Update existing event type
        const token = localStorage.getItem('token');
        const response = await fetch(`https://dmtart.pro/konica/api/type-photographie/${editingEventType._id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` })
          },
          body: JSON.stringify(eventTypeData),
        });

        if (response.ok) {
          const updatedEventType = await response.json();
          setEventTypes(eventTypes.map((et: any) => et._id === editingEventType._id ? updatedEventType : et));
          setNotification({
            show: true,
            type: 'success',
            title: 'تم تحديث نوع المناسبة بنجاح',
            message: `تم تحديث نوع المناسبة "${eventTypeData.name}" بنجاح.`
          });
        } else {
          let errorData: any = {};
          try {
            errorData = await response.json();
            console.log('PUT error response data:', errorData);
          } catch (jsonError) {
            console.log('Failed to parse PUT error as JSON:', jsonError);
          }

          setNotification({
            show: true,
            type: 'error',
            title: 'خطأء في تحديث نوع المناسبة',
            message: errorData.message || 'حدث خطأ ما أثناء تحديث نوع المناسبة. يرجى المحاولة مرة أخرى.'
          });
        }
      } else {
        // Create new event type
        const token = localStorage.getItem('token');
        console.log('Token exists:', !!token);
        console.log('Token length:', token?.length);

        const response = await fetch('https://dmtart.pro/konica/api/type-photographie', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` })
          },
          body: JSON.stringify(eventTypeData),
        });

        console.log('Response status:', response.status);
        console.log('Response ok:', response.ok);

        if (response.ok) {
          const newEventType = await response.json();
          setEventTypes([...eventTypes, newEventType]);
          setNotification({
            show: true,
            type: 'success',
            title: 'تم إضافة نوع المناسبة بنجاح',
            message: `تم إضافة نوع المناسبة "${eventTypeData.name}" بنجاح إلى النظام.`
          });
        } else {
          let errorData: any = {};
          try {
            errorData = await response.json();
            console.log('Error response data:', errorData);
          } catch (jsonError) {
            console.log('Failed to parse error as JSON:', jsonError);
            try {
              const errorText = await response.text();
              console.log('Error response text:', errorText);
            } catch (textError) {
              console.log('Failed to get error text:', textError);
            }
          }

          setNotification({
            show: true,
            type: 'error',
            title: 'خطأء في إضافة نوع المناسبة',
            message: errorData.message || `حدث خطأ ما أثناء إضافة نوع المناسبة (Status: ${response.status}). يرجى المحاولة مرة أخرى.`
          });
        }
      }

      // Reset form
      setEventTypeFormData({ name: '', description: '', photo: '' });
      setEditingEventType(null);
      setShowEventTypeForm(false);
    } catch (error) {
      setNotification({
        show: true,
        type: 'error',
        title: 'خطأء في حفظ نوع المناسبة',
        message: 'حدث خطأ ما أثناء حفظ نوع المناسبة. يرجى المحاولة مرة أخرى.'
      });
    } finally {
      setEventTypeFormLoading(false);
    }
  };

  const handleEditEventType = (eventType: any) => {
    setEditingEventType(eventType);
    setEventTypeFormData({
      name: eventType.name,
      description: eventType.description || '',
      photo: eventType.photo || ''
    });
    setShowEventTypeForm(true);
  };

  const handleDeleteEventType = async (id: string) => {
    const eventTypeToDelete = eventTypes.find((et: any) => et._id === id);

    setNotification({
      show: true,
      type: 'warning',
      title: 'تأكيد الحذف',
      message: `هل أنت متأكد من حذف نوع المناسبة "${eventTypeToDelete?.name}"؟ لا يمكن التراجع عن هذا الإجراء.`,
      onConfirm: async () => {
        try {
          const response = await fetch(`https://dmtart.pro/konica/api/type-photographie/${id}`, {
            method: 'DELETE'
          });

          if (response.ok) {
            setEventTypes(eventTypes.filter((et: any) => et._id !== id));
            setNotification({
              show: true,
              type: 'success',
              title: 'تم حذف نوع المناسبة',
              message: `تم حذف نوع المناسبة "${eventTypeToDelete?.name}" من النظام بنجاح.`
            });
          } else {
            setNotification({
              show: true,
              type: 'error',
              title: 'خطأء في الحذف',
              message: 'حدث خطأ ما أثناء حذف نوع المناسبة. يرجى المحاولة مرة أخرى.'
            });
          }
        } catch (error) {
          setNotification({
            show: true,
            type: 'error',
            title: 'خطأء في الاتصال',
            message: 'حدث خطأ في الاتصال بالخادم. يرجى التحقق من اتصال الإنترنت والمحاولة مرة أخرى.'
          });
        }
      }
    });
  };

  // Save reservation without closing modal (for contract generation)
  const handleSaveOnly = async (data: any) => {
    const token = localStorage.getItem('token');
    const headers = {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };

    const response = await fetch(`https://dmtart.pro/konica/api/reservations/${(editingReservation as any)._id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to update reservation');
    }

    const updatedReservation = await response.json();

    // Update the editingReservation with the updated data
    setEditingReservation(updatedReservation);

    // Update the reservations list
    setReservations(prev => prev.map(r => r._id === updatedReservation._id ? updatedReservation : r));
  };

  // Reservation management functions
  const handleReservationSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setReservationFormLoading(true);

    try {
      const reservationData = {
        customerName: reservationFormData.customerName,
        customerPhone: reservationFormData.customerPhone,
        customerEmail: reservationFormData.customerEmail,
        location: reservationFormData.location,
        groomName: reservationFormData.groomName,
        brideName: reservationFormData.brideName,
        hallName: reservationFormData.hallName,
        date: reservationFormData.date,
        period: reservationFormData.period,
        reservationType: reservationFormData.reservationType,
        multiDayPeriods: reservationFormData.multiDayPeriods,
        packs: reservationFormData.packs,
        typePhotographie: reservationFormData.typePhotographie,
        teamPreference: reservationFormData.teamPreference,
        assignedEmployers: reservationFormData.assignedEmployer
          ? reservationFormData.assignedEmployer.split(',').filter(id => id.trim())
          : [],
        notes: reservationFormData.notes,
        additionalItems: reservationFormData.additionalItems || [],
        manualCharges: reservationFormData.manualCharges || [],
      };


      console.log('=== SUBMITTING RESERVATION DATA ===');
      console.log('Additional Items:', reservationData.additionalItems);
      console.log('Full Reservation Data:', JSON.stringify(reservationData, null, 2));

      const reservationDataWithInvoice = {
        ...reservationData,
        invoice: {
          packPrice: parseFloat(reservationFormData.packPrice) || 0,
          additionalCharges: parseFloat(reservationFormData.additionalCharges) || 0,
          discount: parseFloat(reservationFormData.discount) || 0,
          totalPrice: 0, // Will be calculated by backend
          paidAmount: parseFloat(reservationFormData.paidAmount) || 0,
          remainingAmount: 0 // Will be calculated by backend
        }
      };

      const token = localStorage.getItem('token');
      const headers = {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
      };

      let response;
      if (editingReservation) {
        // Update existing reservation
        response = await fetch(`https://dmtart.pro/konica/api/reservations/${(editingReservation as any)._id}`, {
          method: 'PUT',
          headers,
          body: JSON.stringify(reservationDataWithInvoice),
        });

        if (response.ok) {
          const updatedReservation = await response.json();

          // Update the reservations list with the new data
          setReservations(prevReservations =>
            prevReservations.map(r => (r as any)._id === (editingReservation as any)._id ? updatedReservation : r)
          );

          setNotification({
            show: true,
            type: 'success',
            title: 'تم تحديث الحجز بنجاح',
            message: `تم تحديث حجز "${reservationData.customerName}" بنجاح.`
          });
        }
      } else {
        // Create new reservation
        response = await fetch('https://dmtart.pro/konica/api/reservations', {
          method: 'POST',
          headers,
          body: JSON.stringify(reservationDataWithInvoice),
        });

        if (response.ok) {
          const newReservation = await response.json();
          console.log('New reservation created:', newReservation);

          // Fetch the complete reservation with all populated data
          try {
            const token = localStorage.getItem('token');
            const completeReservationResponse = await fetch(`https://dmtart.pro/konica/api/reservations/${newReservation._id}`, {
              headers: {
                'Authorization': `Bearer ${token}`,
              },
            });

            if (completeReservationResponse.ok) {
              const completeReservation = await completeReservationResponse.json();
              console.log('Complete reservation fetched:', completeReservation);
              setReservations(prevReservations => [completeReservation, ...prevReservations]);
            } else {
              // Fallback: add the basic reservation if fetch fails
              setReservations(prevReservations => [newReservation, ...prevReservations]);
            }
          } catch (error) {
            console.error('Error fetching complete reservation:', error);
            // Fallback: add the basic reservation if fetch fails
            setReservations(prevReservations => [newReservation, ...prevReservations]);
          }

          // If this reservation was created from an order, update order state to 'accepted'
          if (currentOrderForReservation) {
            try {
              const token = localStorage.getItem('token');
              const orderUpdateResponse = await fetch(`https://dmtart.pro/konica/api/orders/${currentOrderForReservation._id}/state`, {
                method: 'PUT',
                headers: {
                  'Authorization': `Bearer ${token}`,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({ state: 'accepted' }),
              });

              if (orderUpdateResponse.ok) {
                console.log('Order state updated to accepted successfully');
                // Clear current order reference
                setCurrentOrderForReservation(null);
                // Trigger orders refresh to update the orders list
                setOrdersRefreshTrigger(prev => prev + 1);
              } else {
                console.error('Failed to update order state');
              }
            } catch (error) {
              console.error('Error updating order state:', error);
            }
          }

          setNotification({
            show: true,
            type: 'success',
            title: 'نجاح إنشاء الحجز',
            message: 'تم إنشاء الحجز بنجاح، يمكنك العثور على هذا الحجز في قسم حجز التقويم إذا كنت تريد تعديله أو إجراء أي تغييرات'
          });
        }
      }

      if (response.ok) {
        // Reset form
        setReservationFormData({
          customerName: '',
          customerPhone: '',
          customerEmail: '',
          location: '',
          groomName: '',
          brideName: '',
          hallName: '',
          date: new Date().toISOString().split('T')[0],
          period: '',
          reservationType: 'single',
          multiDayPeriods: [],
          packs: [],
          typePhotographie: '',
          teamPreference: '',
          assignedEmployer: '',
          notes: '',
          packPrice: '',
          additionalCharges: '',
          discount: '',
          paidAmount: '',
          additionalItems: [],
          manualCharges: []
        });
        setEditingReservation(null);
        setShowReservationForm(false);
      } else {
        // Handle error responses
        const errorData = await response.json().catch(() => ({}));
        setNotification({
          show: true,
          type: 'error',
          title: editingReservation ? 'خطأء في تحديث الحجز' : 'خطأء في حفظ الحجز',
          message: errorData.message || 'حدث خطأ ما أثناء حفظ الحجز. يرجى المحاولة مرة أخرى.'
        });
        // Close modal on error to show notification
        setShowReservationForm(false);
        setEditingReservation(null);
        setCurrentOrderForReservation(null); // Clear current order on error
      }
    } catch (error) {
      setNotification({
        show: true,
        type: 'error',
        title: 'خطأء في الاتصال',
        message: 'حدث خطأ في الاتصال بالخادم. يرجى التحقق من اتصال الإنترنت والمحاولة مرة أخرى.'
      });
    } finally {
      setReservationFormLoading(false);
    }
  };

  const handleEditReservation = (reservation: any) => {
    setEditingReservation(reservation);

    // Populate form with existing reservation data
    const employerIds = reservation.assignedEmployers && reservation.assignedEmployers.length > 0
      ? reservation.assignedEmployers.map((employer: any) => {
        // Handle both populated and non-populated employer data
        if (typeof employer === 'object' && employer._id) {
          return employer._id;
        } else if (typeof employer === 'string') {
          return employer;
        } else {
          return String(employer);
        }
      }).join(',')
      : '';

    const finalFormData = {
      customerName: reservation.customerName || '',
      customerPhone: reservation.customerPhone || '',
      customerEmail: reservation.customerEmail || '',
      location: reservation.location || '',
      groomName: reservation.groomName || '',
      brideName: reservation.brideName || '',
      hallName: reservation.hallName || '',
      date: reservation.date ? new Date(reservation.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      period: reservation.period || '',
      reservationType: reservation.reservationType || 'single',
      multiDayPeriods: reservation.multiDayPeriods || [],
      packs: reservation.packs
        ? (Array.isArray(reservation.packs)
            ? reservation.packs.map((p: any) => (typeof p === 'object' ? p._id : p))
            : [typeof reservation.packs === 'object' ? reservation.packs._id : reservation.packs])
        : reservation.pack
          ? [typeof reservation.pack === 'object' ? reservation.pack._id : reservation.pack]
          : [],
      typePhotographie: reservation.typePhotographie?._id || reservation.typePhotographie || '',
      teamPreference: reservation.teamPreference || '',
      assignedEmployer: employerIds,
      notes: reservation.notes || '',
      packPrice: reservation.invoice?.packPrice?.toString() || '',
      additionalCharges: reservation.invoice?.additionalCharges?.toString() || '',
      discount: reservation.invoice?.discount?.toString() || '',
      paidAmount: reservation.invoice?.paidAmount?.toString() || '',
      additionalItems: reservation.additionalItems || [],
      manualCharges: reservation.manualCharges || []
    };

    // Set form data and show modal
    setReservationFormData(finalFormData);
    setShowReservationForm(true);
  };

  // Handle date click from calendar - open reservation form with selected date
  const handleDateClick = (date: Date) => {
    // Format date for the form input
    const formattedDate = date.toISOString().split('T')[0];

    // Initialize form with the selected date
    setReservationFormData({
      customerName: '',
      customerPhone: '',
      customerEmail: '',
      location: '',
      groomName: '',
      brideName: '',
      hallName: '',
      date: formattedDate,
      period: '',
      reservationType: 'single',
      multiDayPeriods: [],
      packs: [],
      typePhotographie: '',
      teamPreference: '',
      assignedEmployer: '',
      notes: '',
      packPrice: '',
      additionalCharges: '',
      discount: '',
      paidAmount: '',
      additionalItems: [],
      manualCharges: []
    });

    setShowReservationForm(true);
  };

  // Handle new reservation (without specific date) - default to today
  const handleNewReservation = () => {
    // Format today's date for the form input
    const today = new Date().toISOString().split('T')[0];

    // Initialize form with today's date
    setReservationFormData({
      customerName: '',
      customerPhone: '',
      customerEmail: '',
      location: '',
      groomName: '',
      brideName: '',
      hallName: '',
      date: today,
      period: '',
      reservationType: 'single',
      multiDayPeriods: [],
      packs: [],
      typePhotographie: '',
      teamPreference: '',
      assignedEmployer: '',
      notes: '',
      packPrice: '',
      additionalCharges: '',
      discount: '',
      paidAmount: '',
      additionalItems: [],
      manualCharges: []
    });
    setShowReservationForm(true);
  };

  // Handle opening reservation modal with order data
  const handleOpenReservationFromOrder = (order: any) => {
    console.log('Opening reservation modal with order data:', order);

    // Set the current order being converted
    setCurrentOrderForReservation(order);

    // Populate form with order data
    setReservationFormData({
      customerName: order.customerName || '',
      customerPhone: order.customerPhone || '',
      customerEmail: order.customerEmail || '',
      location: order.location || '',
      groomName: order.groomName || '',
      brideName: order.brideName || '',
      hallName: order.hallName || '',
      date: order.date ? new Date(order.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      period: order.period || '',
      reservationType: order.reservationType || 'single',
      multiDayPeriods: order.multiDayPeriods || [],
      packs: order.packs
        ? (Array.isArray(order.packs)
            ? order.packs.map((p: any) => (typeof p === 'object' ? p._id : p))
            : [typeof order.packs === 'object' ? order.packs._id : order.packs])
        : order.pack
          ? [typeof order.pack === 'object' ? order.pack._id : order.pack]
          : [],
      typePhotographie: order.typePhotographie?._id || order.typePhotographie || '',
      teamPreference: order.teamPreference || '',
      assignedEmployer: '',
      notes: order.notes || '',
      packPrice: order.invoice?.packPrice?.toString() || '',
      additionalCharges: order.invoice?.additionalCharges?.toString() || '',
      discount: order.invoice?.discount?.toString() || '',
      paidAmount: order.invoice?.paidAmount?.toString() || '',
      additionalItems: order.additionalItems || [],
      manualCharges: order.manualCharges || []
    });

    // Set editingReservation to null to indicate this is a new reservation from order
    setEditingReservation(null);
    setShowReservationForm(true);
  };

  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'new-booking':
        // Open reservation form with today's date
        handleNewReservation();
        break;
      case 'manage-packages':
        setActiveTab('packages');
        break;
      case 'view-users':
        setActiveTab('users');
        break;
      case 'view-reports':
        alert('قسم التقارير قيد التطوير');
        break;
      default:
        console.log('Unknown action:', action);
    }
  };

  const quickActionsData = [
    {
      title: 'حجز جديد',
      description: 'إنشاء حجز جديد للعملاء',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      ),
      iconBg: 'bg-gradient-to-r from-blue-500/20 to-cyan-500/20',
      iconColor: 'text-blue-300',
      action: 'new-booking'
    },
    {
      title: 'إدارة الباقات',
      description: 'تعديل الباقات',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
      iconBg: 'bg-purple-500/20',
      iconColor: 'text-purple-400',
      action: 'manage-packages'
    },
    {
      title: 'العملاء',
      description: 'عرض العملاء',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
        </svg>
      ),
      iconBg: 'bg-green-500/20',
      iconColor: 'text-green-400',
      action: 'view-users'
    },
    {
      title: 'التقارير',
      description: 'عرض الإحصائيات',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 012 2v10m-6 0a2 2 0 012-2h2a2 2 0 012 2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      iconBg: 'bg-yellow-500/20',
      iconColor: 'text-yellow-400',
      action: 'view-reports'
    }
  ];

  const activityData = [
    {
      title: 'حجز جديد',
      subtitle: 'محمد أحمد - باقة عرس',
      time: 'منذ 5 دقائق',
      color: 'bg-green-400'
    },
    {
      title: 'تم تحديث باقة',
      subtitle: 'باقة التصوير الاحترافي',
      time: 'منذ ساعة',
      color: 'bg-blue-400'
    },
    {
      title: 'عميل جديد',
      subtitle: 'سارة محمد',
      time: 'منذ 3 ساعات',
      color: 'bg-purple-400'
    },
    {
      title: 'دفع تم',
      subtitle: 'حجز #1250',
      time: 'منذ 5 ساعات',
      color: 'bg-yellow-400'
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">جاري التحميل...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">

      <div className="relative overflow-hidden">
        {/* Animated gradient background */}
        <div className="fixed  inset-0 bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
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


              {/* Stats Cards */}
              <StatsCards
                statsData={statsData}
                reservations={reservations}
                selectedStat={selectedStat}
                onStatClick={setSelectedStat}
                onModalClose={() => setSelectedStat(null)}
              />

              {/* Navigation Tabs */}
              <NavigationTabs
                activeTab={activeTab}
                userRole={user?.role || 'user'}
                onTabChange={setActiveTab}
              />

              {/* Tab Content */}
              <div className="relative bg-gradient-to-br from-white/15 via-white/10 to-white/5 backdrop-blur-2xl rounded-3xl border border-white/30 shadow-2xl p-8">

                {/* Overview Tab */}
                {activeTab === 'overview' && (
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-6">نظرة عامة</h2>
                    <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                      {statsData.map((stat) => (
                        <div key={stat.id} className="group relative">
                          <div className="absolute -inset-2 bg-gradient-to-br from-blue-400/30 to-blue-600/30 rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-all duration-500"></div>
                          <div className="relative bg-gradient-to-br from-white/15 via-white/10 to-white/5 backdrop-blur-xl rounded-2xl border border-white/30 p-6 hover:from-white/25 hover:via-white/15 hover:to-white/10 hover:shadow-2xl transition-all duration-500 text-center">
                            <div className={`w-12 h-12 ${stat.gradientColors} rounded-2xl flex items-center justify-center mb-4 mx-auto`}>
                              {stat.icon}
                            </div>
                            <h3 className="text-lg font-semibold text-white mb-2">{stat.title}</h3>
                            <p className="text-3xl font-bold text-white">{stat.value}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Quick Actions */}
                    <div className="mt-8">
                      <QuickActions
                        actions={quickActionsData}
                        onActionClick={handleQuickAction}
                        columns={4}
                      />
                    </div>
                  </div>
                )}

                {/* Users Tab - Admin only */}
                {activeTab === 'users' && user?.role === 'admin' && (
                  <UserManagement
                    users={users}
                    loading={loading}
                    onCreateUser={handleCreateUser}
                    onUpdateUser={handleUpdateUser}
                    onDeleteUser={handleDeleteUser}
                    showUserForm={showUserForm}
                    onToggleUserForm={() => setShowUserForm(!showUserForm)}
                  />
                )}

                {/* Reservations Tab */}
                {activeTab === 'reservations' && (
                  <div className="space-y-6">
                    <ReservationsManagement
                      initialReservations={reservations}
                      token={localStorage.getItem('token') || ''}
                      onAddReservation={() => setShowReservationForm(true)}
                      onEditReservation={handleEditReservation}
                      onNotification={(notification) => {
                        setNotification({
                          show: true,
                          type: notification.type,
                          title: notification.title,
                          message: notification.message,
                          onConfirm: notification.onConfirm
                        });
                      }}
                    />

                    <ReservationCalendar
                      reservations={reservations}
                      onNotification={(notification) => {
                        setNotification({
                          show: true,
                          type: notification.type,
                          title: notification.title,
                          message: notification.message,
                          onConfirm: notification.onConfirm
                        });
                      }}
                      onDateClick={handleDateClick}
                      onEditReservation={handleEditReservation}
                      packs={packs}
                      eventTypes={eventTypes}
                      users={users}
                    />
                  </div>
                )}

                {/* Orders Tab */}
                {activeTab === 'orders' && (
                  <div data-tab="orders">
                    <OrdersManagement
                      onNotification={setNotification}
                      onOpenReservationModal={handleOpenReservationFromOrder}
                      userRole={user?.role}
                      refreshOrders={() => {
                        console.log('Refreshing orders due to trigger:', ordersRefreshTrigger);
                      }}
                    />
                  </div>
                )}

                {/* Services Tab */}
                {activeTab === 'services' && (
                  <ExtraServicesManagement
                    initialServices={extraServices}
                    onAddService={() => setShowServiceForm(true)}
                    onEditService={handleEditService}
                    onServiceDelete={(deletedId: string) => {
                      setExtraServices(extraServices.filter((s: any) => s._id !== deletedId));
                    }}
                    onNotification={(notification) => {
                      setNotification({
                        show: true,
                        type: notification.type,
                        title: notification.title,
                        message: notification.message,
                        onConfirm: notification.onConfirm
                      });
                    }}
                  />
                )}

                {/* Events Tab - Admin & Employer */}
                {activeTab === 'events' && (user?.role === 'admin' || user?.role === 'employer') && (
                  <EventTypesManagement
                    initialEventTypes={eventTypes}
                    onAddEventType={() => setShowEventTypeForm(true)}
                    onEditEventType={handleEditEventType}
                    onEventTypeDelete={(deletedId: string) => {
                      setEventTypes(eventTypes.filter(et => et._id !== deletedId));
                    }}
                    onNotification={(notification) => {
                      setNotification({
                        show: true,
                        type: notification.type,
                        title: notification.title,
                        message: notification.message,
                        onConfirm: notification.onConfirm
                      });
                    }}
                  />
                )}

                {/* Packages Tab */}
                {activeTab === 'packages' && (
                  <PackagesManagement
                    initialPackages={packs}
                    showForm={showPackForm}
                    onToggleForm={() => setShowPackForm(!showPackForm)}
                    editingPack={editingPack}
                    onSetEditingPack={(pack) => setEditingPack(pack)}
                    formData={packFormData}
                    onSetFormData={(data) => setPackFormData(data)}
                    onSubmit={handlePackSubmit}
                    loading={packFormLoading}
                    token={localStorage.getItem('token') || ''}
                    onPackDelete={(deletedId: string) => {
                      setPacks(packs.filter((p: any) => p._id !== deletedId));
                    }}
                    onNotification={(notification) => {
                      setNotification({
                        show: true,
                        type: notification.type,
                        title: notification.title,
                        message: notification.message,
                        onConfirm: notification.onConfirm
                      });
                    }}
                  />
                )}

                {activeTab === 'staff' && user?.role === 'admin' && (
                  <div className="text-center py-12">
                    <h3 className="text-2xl font-bold text-white mb-4">👷‍♂️ إدارة الموظفين</h3>
                    <p className="text-white/70">هذه القسم قيد التطوير...</p>
                  </div>
                )}

                {activeTab === 'finance' && user?.role === 'admin' && (
                  <FinancialManagement />
                )}

                {/* History Tab */}
                {activeTab === 'history' && (
                  <HistoryManagement userRole={user?.role || 'user'} token={localStorage.getItem('token') || ''} />
                )}

                {/* Notifications Tab */}
                {activeTab === 'notifications' && (
                  <NotificationsManagement userRole={user?.role || 'user'} token={localStorage.getItem('token') || ''} />
                )}
              </div>

              {/* Recent Activity - Only for overview tab */}
              {activeTab === 'overview' && (
                <div className="mt-8">
                  <RecentActivity
                    activities={recentActivities}
                    title="النشاط الأخير"
                  />
                </div>
              )}

            </div>
          </div>
        </div>
      </div>

      {/* User Form Modal - Moved outside main container */}
      <UserFormModal
        show={showUserForm}
        onClose={() => setShowUserForm(false)}
        onSubmit={handleCreateUser}
        loading={formLoading}
        initialData={newUser}
      />

      {/* Notification Modal */}
      <NotificationModal
        show={notification.show}
        type={notification.type}
        title={notification.title}
        message={notification.message}
        onClose={() => setNotification({ ...notification, show: false })}
        onConfirm={notification.onConfirm}
        confirmText={notification.type === 'warning' ? 'حذف' : 'تأكيد'}
        cancelText="إلغاء"
      />

      {/* Pack Form Modal - Moved outside main container */}
      <PackFormModal
        show={showPackForm}
        onClose={() => {
          setShowPackForm(false);
          setEditingPack(null);
          setPackFormData({ name: '', description: '', price: '', features: '', photo: '' });
        }}
        onSubmit={handlePackSubmit}
        loading={packFormLoading}
        editingPack={editingPack}
        formData={packFormData}
        onFormDataChange={setPackFormData}
      />

      {/* Extra Service Form Modal - Moved outside main container */}
      <ExtraServiceFormModal
        show={showServiceForm}
        onClose={() => {
          setShowServiceForm(false);
          setEditingService(null);
          setServiceFormData({ name: '', description: '', photo: '', price: '' });
        }}
        onSubmit={handleServiceSubmit}
        loading={serviceFormLoading}
        editingService={editingService}
        formData={serviceFormData}
        onFormDataChange={setServiceFormData}
      />

      {/* Event Type Form Modal - Moved outside main container */}
      <EventTypeFormModal
        show={showEventTypeForm}
        onClose={() => {
          setShowEventTypeForm(false);
          setEditingEventType(null);
          setEventTypeFormData({ name: '', description: '', photo: '' });
        }}
        onSubmit={handleEventTypeSubmit}
        loading={eventTypeFormLoading}
        editingEventType={editingEventType}
        formData={eventTypeFormData}
        onFormDataChange={setEventTypeFormData}
      />

      {/* Reservation Form Modal - Moved outside main container */}
      <ReservationFormModal
        show={showReservationForm}
        onClose={() => {
          setShowReservationForm(false);
          setEditingReservation(null);
          setCurrentOrderForReservation(null); // Clear current order when modal is closed
          setReservationFormData({
            customerName: '',
            customerPhone: '',
            customerEmail: '',
            location: '',
            groomName: '',
            brideName: '',
            hallName: '',
            date: new Date().toISOString().split('T')[0],
            period: '',
            reservationType: 'single',
            multiDayPeriods: [],
            packs: [],
            typePhotographie: '',
            teamPreference: '',
            assignedEmployer: '',
            notes: '',
            packPrice: '',
            additionalCharges: '',
            discount: '',
            paidAmount: '',
            additionalItems: [],
            manualCharges: []
          });
        }}
        onSubmit={handleReservationSubmit}
        onSaveOnly={editingReservation ? handleSaveOnly : undefined}
        loading={reservationFormLoading}
        formData={reservationFormData}
        onFormDataChange={setReservationFormData}
        packs={packs}
        eventTypes={eventTypes}
        users={users}
        editingReservation={editingReservation}
      />
    </div>
  );
}
