'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

interface NotificationItem {
  _id: string;
  actionType: string;
  description: string;
  entityType: string;
  entityId: string;
  performedBy: {
    _id: string;
    username: string;
    fullName: string;
    role: string;
  };
  role: string;
  status: string;
  createdAt: string;
  changes?: {
    before: any;
    after: any;
  };
  read: boolean;
}

import LoadingSpinner from '../LoadingSpinner';

interface NotificationsManagementProps {
  userRole: string;
  token: string;
}

const NotificationsManagement: React.FC<NotificationsManagementProps> = ({ userRole, token }) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);

  const actionTypeColors: Record<string, string> = {
    'USER_REGISTER': 'bg-green-100 text-green-800 border-green-200',
    'USER_LOGIN': 'bg-blue-100 text-blue-800 border-blue-200',
    'USER_UPDATE': 'bg-yellow-100 text-yellow-800 border-yellow-200',
    'USER_DELETE': 'bg-red-100 text-red-800 border-red-200',
    'RESERVATION_CREATE': 'bg-purple-100 text-purple-800 border-purple-200',
    'RESERVATION_UPDATE': 'bg-indigo-100 text-indigo-800 border-indigo-200',
    'RESERVATION_CANCEL': 'bg-red-100 text-red-800 border-red-200',
    'RESERVATION_COMPLETE': 'bg-green-100 text-green-800 border-green-200',
    'ORDER_CREATE': 'bg-cyan-100 text-cyan-800 border-cyan-200',
    'ORDER_UPDATE': 'bg-teal-100 text-teal-800 border-teal-200',
    'ORDER_ACCEPT': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'ORDER_REJECT': 'bg-rose-100 text-rose-800 border-rose-200',
    'PACK_CREATE': 'bg-amber-100 text-amber-800 border-amber-200',
    'PACK_UPDATE': 'bg-orange-100 text-orange-800 border-orange-200',
    'PACK_DELETE': 'bg-red-100 text-red-800 border-red-200',
    'SERVICE_CREATE': 'bg-lime-100 text-lime-800 border-lime-200',
    'SERVICE_UPDATE': 'bg-violet-100 text-violet-800 border-violet-200',
    'SERVICE_DELETE': 'bg-pink-100 text-pink-800 border-pink-200',
    'PAYMENT_RECEIVED': 'bg-green-100 text-green-800 border-green-200',
    'INVOICE_UPDATE': 'bg-sky-100 text-sky-800 border-sky-200'
  };

  const entityTypeColors: Record<string, string> = {
    'User': 'bg-blue-50 text-blue-700 border-blue-200',
    'Reservation': 'bg-purple-50 text-purple-700 border-purple-200',
    'Order': 'bg-cyan-50 text-cyan-700 border-cyan-200',
    'Pack': 'bg-amber-50 text-amber-700 border-amber-200',
    'TypePhotographie': 'bg-lime-50 text-lime-700 border-lime-200',
    'ExtraService': 'bg-violet-50 text-violet-700 border-violet-200',
    'System': 'bg-gray-50 text-gray-700 border-gray-200'
  };

  useEffect(() => {
    fetchNotifications();
    fetchUnreadCount();
  }, [showUnreadOnly, filter]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const baseUrl = 'https://dmtart.pro/konica';
      const token = localStorage.getItem('token');
      
      console.log('🔔 Frontend: Token from localStorage:', token);
      console.log('🔔 Frontend: Token length:', token?.length);
      console.log('🔔 Frontend: Token starts with Bearer:', token?.startsWith('Bearer'));
      
      // Clear corrupted token
      if (!token || token.length < 10) {
        console.log('🔔 Frontend: Invalid token, clearing...');
        localStorage.removeItem('token');
        window.location.href = '/login';
        return;
      }
      console.log('🔔 Frontend: Fetching notifications from:', `${baseUrl}/api/notifications/unread`);
      
      let url = `${baseUrl}/api/notifications/unread?page=1&limit=50`;

      const response = await fetch(url.toString(), {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('🔔 Frontend: Response status:', response.status);
      console.log('🔔 Frontend: Response ok:', response.ok);

      if (response.ok) {
        const data = await response.json();
        console.log('🔔 Frontend: Response data:', data);
        
        let filteredNotifications = data.history;

        if (showUnreadOnly) {
          // هنا نعتبر كل الإشعارات غير مقروءة حالياً
          // في نظام حقيقي، سيتم تحديد الحالة من قاعدة البيانات
          filteredNotifications = filteredNotifications.filter((item: NotificationItem) => !item.read);
        }

        if (filter) {
          filteredNotifications = filteredNotifications.filter((item: NotificationItem) =>
            item.description.toLowerCase().includes(filter.toLowerCase()) ||
            item.performedBy.username.toLowerCase().includes(filter.toLowerCase()) ||
            item.actionType.toLowerCase().includes(filter.toLowerCase())
          );
        }

        setNotifications(filteredNotifications);
      } else {
        console.error('🔔 Frontend: Error response:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('🔔 Frontend: Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const baseUrl = 'https://dmtart.pro/konica';
      const token = localStorage.getItem('token');
      
      console.log('🔔 Frontend: Token from localStorage:', token);
      console.log('🔔 Frontend: Fetching unread count from:', `${baseUrl}/api/notifications/count`);
      
      const response = await fetch(`${baseUrl}/api/notifications/count`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('🔔 Frontend: Response status:', response.status);
      console.log('🔔 Frontend: Response ok:', response.ok);

      if (response.ok) {
        const data = await response.json();
        console.log('🔔 Frontend: Response data:', data);
        setUnreadCount(data.count);
      } else {
        console.error('🔔 Frontend: Error response:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('🔔 Frontend: Error fetching unread count:', error);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      const baseUrl = 'https://dmtart.pro/konica';
      const token = localStorage.getItem('token');
      
      console.log('🔔 Frontend: Token from localStorage:', token);
      console.log('🔔 Frontend: Marking notification as read:', notificationId);
      
      const response = await fetch(`${baseUrl}/api/notifications/${notificationId}/read`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('🔔 Frontend: Response status:', response.status);
      console.log('🔔 Frontend: Response ok:', response.ok);

      if (response.ok) {
        setNotifications(notifications.map(notif => 
          notif._id === notificationId ? { ...notif, read: true } : notif
        ));
        setUnreadCount(prev => Math.max(0, prev - 1));
        console.log('🔔 Frontend: Notification marked as read successfully');
      } else {
        console.error('🔔 Frontend: Error response:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('🔔 Frontend: Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const unreadNotifications = notifications.filter(notif => !notif.read);
      
      for (const notification of unreadNotifications) {
        await markAsRead(notification._id);
      }
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  const getActionTypeLabel = (actionType: string) => {
    const labels: Record<string, string> = {
      'USER_REGISTER': 'تسجيل مستخدم',
      'USER_LOGIN': 'تسجيل دخول',
      'USER_UPDATE': 'تحديث مستخدم',
      'USER_DELETE': 'حذف مستخدم',
      'RESERVATION_CREATE': 'إنشاء حجز',
      'RESERVATION_UPDATE': 'تحديث حجز',
      'RESERVATION_CANCEL': 'إلغاء حجز',
      'RESERVATION_COMPLETE': 'إكمال حجز',
      'ORDER_CREATE': 'إنشاء طلب',
      'ORDER_UPDATE': 'تحديث طلب',
      'ORDER_ACCEPT': 'قبول طلب',
      'ORDER_REJECT': 'رفض طلب',
      'PACK_CREATE': 'إنشاء باقة',
      'PACK_UPDATE': 'تحديث باقة',
      'PACK_DELETE': 'حذف باقة',
      'SERVICE_CREATE': 'إنشاء خدمة',
      'SERVICE_UPDATE': 'تحديث خدمة',
      'SERVICE_DELETE': 'حذف خدمة',
      'PAYMENT_RECEIVED': 'استلام دفعة',
      'INVOICE_UPDATE': 'تحديث فاتورة'
    };
    return labels[actionType] || actionType;
  };

  const getEntityTypeLabel = (entityType: string) => {
    const labels: Record<string, string> = {
      'User': 'مستخدم',
      'Reservation': 'حجز',
      'Order': 'طلب',
      'Pack': 'باقة',
      'TypePhotographie': 'نوع تصوير',
      'ExtraService': 'خدمة إضافية',
      'System': 'نظام'
    };
    return labels[entityType] || entityType;
  };

  if (loading) {
    return (
      <LoadingSpinner size="medium" text="جاري تحميل الإشعارات..." />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with unread count */}
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white">الإشعارات</h2>
          <div className="flex items-center gap-4">
            {unreadCount > 0 && (
              <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                {unreadCount} غير مقروء
              </span>
            )}
            <button
              onClick={markAllAsRead}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              تحديد الكل كمقروء
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-white text-sm font-medium mb-2">البحث</label>
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="ابحث في الإشعارات..."
              className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="unreadOnly"
              checked={showUnreadOnly}
              onChange={(e) => setShowUnreadOnly(e.target.checked)}
              className="w-4 h-4 text-blue-600 bg-white/10 border-white/20 rounded focus:ring-blue-500"
            />
            <label htmlFor="unreadOnly" className="text-white text-sm">
              عرض غير المقروء فقط
            </label>
          </div>
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-4">
        {notifications?.filter(item => showUnreadOnly ? !item.read : true)?.length === 0 ? (
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-12 border border-white/20 text-center">
            <div className="text-6xl mb-4">🔔</div>
            <h3 className="text-xl font-semibold text-white mb-2">لا توجد إشعارات</h3>
            <p className="text-white/70">لم يتم العثور على أي إشعارات حالياً</p>
          </div>
        ) : (
          notifications?.filter(item => showUnreadOnly ? !item.read : true)?.map((item) => (
            <div
              key={item._id}
              className={`bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300 ${
                !item.read ? 'border-l-4 border-l-blue-500' : ''
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${actionTypeColors[item.actionType]}`}>
                      {getActionTypeLabel(item.actionType)}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${entityTypeColors[item.entityType]}`}>
                      {getEntityTypeLabel(item.entityType)}
                    </span>
                    {!item.read && (
                      <span className="bg-blue-500 text-white px-2 py-1 rounded-full text-xs font-semibold">
                        جديد
                      </span>
                    )}
                  </div>
                  
                  <h3 className="text-white font-semibold text-lg mb-2">{item.description}</h3>
                  
                  <div className="flex items-center gap-4 text-white/70 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-xs">
                        {item.performedBy.username.charAt(0).toUpperCase()}
                      </div>
                      <span>{item.performedBy.fullName || item.performedBy.username}</span>
                      <span className="text-white/50">({item.performedBy.role})</span>
                    </div>
                    <span>•</span>
                    <span>{format(new Date(item.createdAt), 'dd MMM yyyy HH:mm', { locale: ar })}</span>
                  </div>

                  {item.changes && (item.changes.before || item.changes.after) && (
                    <details className="mt-4">
                      <summary className="cursor-pointer text-white/70 hover:text-white text-sm">
                        عرض التغييرات
                      </summary>
                      <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
                        {item.changes.before && (
                          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                            <h4 className="text-red-700 font-semibold text-sm mb-2">قبل التغيير:</h4>
                            <pre className="text-red-600 text-xs overflow-x-auto">
                              {JSON.stringify(item.changes.before, null, 2)}
                            </pre>
                          </div>
                        )}
                        {item.changes.after && (
                          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                            <h4 className="text-green-700 font-semibold text-sm mb-2">بعد التغيير:</h4>
                            <pre className="text-green-600 text-xs overflow-x-auto">
                              {JSON.stringify(item.changes.after, null, 2)}
                            </pre>
                          </div>
                        )}
                      </div>
                    </details>
                  )}
                </div>
                
                {!item.read && (
                  <button
                    onClick={() => markAsRead(item._id)}
                    className="mr-4 px-3 py-1 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
                  >
                    تحديد كمقروء
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default NotificationsManagement;
