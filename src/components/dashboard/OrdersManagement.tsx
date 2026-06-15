'use client';

import React, { useState, useEffect } from 'react';

interface Order {
  _id: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  location: string;
  groomName: string;
  brideName: string;
  hallName: string;
  reservationType?: 'single' | 'multi_day';
  date?: string;
  period?: 'morning' | 'evening';
  multiDayPeriods?: {
    date: string;
    period: 'morning' | 'evening';
    description?: string;
  }[];
  pack?: {
    _id: string;
    name: string;
    price: number;
  };
  packs?: Array<{
    _id: string;
    name: string;
    price: number;
  }>;
  typePhotographie: {
    _id: string;
    name: string;
  };
  teamPreference: 'females' | 'males' | 'any';
  state: 'pending' | 'accepted' | 'rejected';
  messageOfClient: string[];
  additionalItems: {
    name: string;
    price: number;
    quantity: number;
  }[];
  notes: string;
  invoice: {
    packPrice: number;
    additionalCharges: number;
    discount: number;
    totalPrice: number;
    paidAmount: number;
    remainingAmount: number;
  };
  createdAt: string;
}

import LoadingSpinner from '../LoadingSpinner';

interface OrdersManagementProps {
  onNotification?: (notification: {
    show: boolean;
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message: string;
    onConfirm?: () => void;
  }) => void;
  onOpenReservationModal?: (orderData: Order) => void;
  userRole?: string;
  refreshOrders?: () => void;
}

export const OrdersManagement: React.FC<OrdersManagementProps> = ({ onNotification, onOpenReservationModal, userRole, refreshOrders }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'accepted' | 'rejected'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadOrders();
  }, []);

  // Refresh orders when trigger changes
  useEffect(() => {
    if (refreshOrders) {
      refreshOrders();
    } else {
      loadOrders();
    }
  }, [refreshOrders]);

  // Listen for orders update events
  useEffect(() => {
    const handleOrdersUpdate = () => {
      console.log('Orders update event received, refreshing...');
      refreshOrders?.(); // Call parent refresh function if provided
    };

    // Add event listener
    window.addEventListener('ordersUpdated', handleOrdersUpdate);

    // Cleanup event listener on unmount
    return () => {
      window.removeEventListener('ordersUpdated', handleOrdersUpdate);
    };
  }, [refreshOrders]);

  const loadOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('https://dmtart.pro/konica/api/orders', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.status === 401) {
        // Token expired or invalid
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return;
      }
      
      if (response.status === 403) {
        onNotification?.({
          show: true,
          type: 'error',
          title: 'غير مصرح',
          message: 'ليس لديك صلاحية لعرض الطلبات'
        });
        return;
      }
      
      if (response.ok) {
        const data = await response.json();
        setOrders(data.data || []);
      } else {
        const errorData = await response.json();
        onNotification?.({
          show: true,
          type: 'error',
          title: 'خطأ في تحميل الطلبات',
          message: errorData.message || 'حدث خطأ أثناء تحميل الطلبات'
        });
      }
    } catch (error) {
      console.error('Error loading orders:', error);
      onNotification?.({
        show: true,
        type: 'error',
        title: 'خطأ في الاتصال',
        message: 'حدث خطأ في الاتصال بالخادم. يرجى التحقق من اتصال الإنترنت'
      });
    } finally {
      setLoading(false);
    }
  };

  const updateOrderState = async (orderId: string, newState: 'pending' | 'accepted' | 'rejected') => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`https://dmtart.pro/konica/api/orders/${orderId}/state`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ state: newState }),
      });

      if (response.status === 401) {
        // Token expired or invalid
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return;
      }
      
      if (response.status === 403) {
        onNotification?.({
          show: true,
          type: 'error',
          title: 'غير مصرح',
          message: 'ليس لديك صلاحية لتعديل حالة الطلبات'
        });
        return;
      }

      if (response.ok) {
        const data = await response.json();
        setOrders(prevOrders => 
          prevOrders.map(order => 
            order._id === orderId ? data.data : order
          )
        );
        await refreshOrdersList(); // Refresh orders from server to get latest data
        onNotification?.({
          show: true,
          type: 'success',
          title: 'نجاح',
          message: 'تم تحديث حالة الطلب بنجاح'
        });
      } else {
        const errorData = await response.json();
        onNotification?.({
          show: true,
          type: 'error',
          title: 'خطأ في التحديث',
          message: errorData.message || 'حدث خطأ أثناء تحديث حالة الطلب'
        });
      }
    } catch (error) {
      console.error('Error updating order state:', error);
      onNotification?.({
        show: true,
        type: 'error',
        title: 'خطأ في الاتصال',
        message: 'حدث خطأ في الاتصال بالخادم. يرجى التحقق من اتصال الإنترنت'
      });
    }
  };

  const deleteOrder = async (orderId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`https://dmtart.pro/konica/api/orders/${orderId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.status === 401) {
        // Token expired or invalid
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return;
      }
      
      if (response.status === 403) {
        onNotification?.({
          show: true,
          type: 'error',
          title: 'غير مصرح',
          message: 'ليس لديك صلاحية لحذف الطلبات'
        });
        return;
      }

      if (response.ok) {
        setOrders(orders.filter(order => order._id !== orderId));
        await refreshOrdersList(); // Refresh orders from server to get latest data
        onNotification?.({
          show: true,
          type: 'success',
          title: 'تم حذف الطلب',
          message: 'تم حذف الطلب بنجاح'
        });
      } else {
        const errorData = await response.json();
        onNotification?.({
          show: true,
          type: 'error',
          title: 'خطأ في الحذف',
          message: errorData.message || 'حدث خطأ أثناء حذف الطلب'
        });
      }
    } catch (error) {
      console.error('Error deleting order:', error);
      onNotification?.({
        show: true,
        type: 'error',
        title: 'خطأ في الاتصال',
        message: 'حدث خطأ في الاتصال بالخادم. يرجى التحقق من اتصال الإنترنت'
      });
    }
  };

  const refreshOrdersList = async () => {
    await loadOrders();
  };

  const filteredOrders = orders.filter(order => {
    const matchesFilter = filter === 'all' || order.state === filter;
    const matchesSearch = searchTerm === '' || 
      order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customerPhone.includes(searchTerm) ||
      order.customerEmail.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStateColor = (state: string) => {
    switch (state) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'accepted': return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStateText = (state: string) => {
    switch (state) {
      case 'pending': return 'في الانتظار';
      case 'accepted': return 'مقبول';
      case 'rejected': return 'مرفوض';
      default: return state;
    }
  };

  const getPeriodText = (period?: string) => {
    if (!period) return 'غير محدد';
    return period === 'morning' ? 'صباح' : 'مساء';
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'غير محدد';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'تاريخ غير صالح';
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
    } catch {
      return 'تاريخ غير صالح';
    }
  };

  // Render date/period info based on reservation type
  const renderDatePeriodInfo = (order: Order) => {
    if (order.reservationType === 'multi_day' && order.multiDayPeriods && order.multiDayPeriods.length > 0) {
      return (
        <div className="mb-4">
          <p className="text-sm text-gray-300 mb-2">
            <span className="font-medium">نوع الحجز:</span> حجز متعدد الأيام
          </p>
          <div className="flex flex-wrap gap-1">
            {order.multiDayPeriods.map((slot, index) => (
              <span key={index} className="inline-flex items-center gap-1 bg-gray-800 rounded-lg px-2 py-1 text-xs border border-gray-700">
                <span className="text-gray-400">{index + 1}.</span>
                <span className="text-gray-200">{formatDate(slot.date)}</span>
                <span className={`px-1 py-0.5 rounded text-xs font-medium ${
                  slot.period === 'morning' ? 'bg-yellow-900/50 text-yellow-300' : 'bg-indigo-900/50 text-indigo-300'
                }`}>
                  {getPeriodText(slot.period)}
                </span>
              </span>
            ))}
          </div>
        </div>
      );
    } else {
      return (
        <div className="mb-4">
          <p className="text-sm text-gray-300">
            <span className="font-medium">نوع الحجز:</span> حجز يوم واحد
          </p>
          <p className="text-sm text-gray-300">
            <span className="font-medium">التاريخ:</span> {formatDate(order.date)}
          </p>
          <p className="text-sm text-gray-300">
            <span className="font-medium">الفترة:</span> {getPeriodText(order.period)}
          </p>
        </div>
      );
    }
  };

  if (loading) {
    return (
      <LoadingSpinner size="medium" text="جاري تحميل الطلبات..." />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-white">إدارة الطلبات</h2>
        
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <input
            type="text"
            placeholder="البحث بالاسم أو الهاتف أو الإيميل..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
            className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">جميع الطلبات</option>
            <option value="pending">في الانتظار</option>
            <option value="accepted">مقبولة</option>
            <option value="rejected">مرفوضة</option>
          </select>
        </div>
      </div>

      {/* Orders Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredOrders.map((order) => (
          <div key={order._id} className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-6 hover:border-gray-600 transition-colors">
            {/* Order Header */}
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-semibold text-white">{order.customerName}</h3>
                <a href={`tel:${order.customerPhone}`} className="text-sm text-blue-400 hover:text-blue-300 transition-colors underline underline-offset-2 decoration-blue-400/30">{order.customerPhone}</a>
                {order.customerEmail && (
                  <p className="text-sm text-gray-400">{order.customerEmail}</p>
                )}
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStateColor(order.state)}`}>
                {getStateText(order.state)}
              </span>
            </div>

            {/* Wedding Info */}
            {(order.groomName || order.brideName || order.hallName || order.location) && (
              <div className="mb-4 space-y-1">
                {order.groomName && order.brideName && (
                  <p className="text-sm text-gray-300">
                    <span className="font-medium">الزوجان:</span> {order.groomName} & {order.brideName}
                  </p>
                )}
                {order.hallName && (
                  <p className="text-sm text-gray-300">
                    <span className="font-medium">القاعة:</span> {order.hallName}
                  </p>
                )}
                {order.location && (
                  <p className="text-sm text-gray-300">
                    <span className="font-medium">الموقع:</span> {order.location}
                  </p>
                )}
              </div>
            )}

            {/* Date & Period */}
            {renderDatePeriodInfo(order)}

            {/* Pack & Type */}
            <div className="mb-4">
              <p className="text-sm text-gray-300">
                <span className="font-medium">الباقة:</span>{' '}
                {order.packs && order.packs.length > 0
                  ? order.packs.map((p: any) => p?.name || '').filter(Boolean).join(', ')
                  : order.pack?.name || 'N/A'}
              </p>
              <p className="text-sm text-gray-300">
                <span className="font-medium">نوع التصوير:</span> {order.typePhotographie?.name || 'N/A'}
              </p>
              <p className="text-sm text-gray-300">
                <span className="font-medium">تفضيل الفريق:</span> {
                  order.teamPreference === 'females' ? 'فريق نسائي' :
                  order.teamPreference === 'males' ? 'فريق رجالي' : 'لا يهم'
                }
              </p>
            </div>

            {/* Additional Services */}
            {order.additionalItems && order.additionalItems.length > 0 && (
              <div className="mb-4">
                <p className="text-sm font-medium text-gray-300 mb-2">الخدمات الإضافية:</p>
                <div className="space-y-1">
                  {order.additionalItems.map((item, index) => (
                    <div key={index} className="text-xs text-gray-400 bg-gray-900/50 p-2 rounded flex justify-between items-center">
                      <span>{item.name}</span>
                      <span className="text-blue-400">DA {item.price} × {item.quantity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Price */}
            <div className="mb-4 p-3 bg-gray-900/50 rounded-lg">
              <p className="text-lg font-semibold text-blue-400">
                DA {order.invoice?.totalPrice || 0}
              </p>
            </div>

            {/* Client Messages */}
            {order.messageOfClient && order.messageOfClient.length > 0 && (
              <div className="mb-4">
                <p className="text-sm font-medium text-gray-300 mb-2">رسائل العميل:</p>
                <div className="space-y-1">
                  {order.messageOfClient.map((message, index) => (
                    <p key={index} className="text-xs text-gray-400 bg-gray-900/50 p-2 rounded">
                      {message}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {/* Notes */}
            {order.notes && (
              <div className="mb-4">
                <p className="text-sm font-medium text-gray-300 mb-1">ملاحظات:</p>
                <p className="text-xs text-gray-400">{order.notes}</p>
              </div>
            )}

            {/* Actions */}
            <div className="space-y-2">
              {/* Reserve this order now button - only for pending orders */}
              {order.state === 'pending' && (
                <button
                  onClick={() => onOpenReservationModal?.(order)}
                  className="w-full px-3 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 text-sm font-medium shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
                >
                  احجز هذا الطلب الآن
                </button>
              )}
              
              {/* Action buttons */}
              <div className="flex gap-2">
                {order.state === 'pending' && (
                  <>
                    {/* Only show reject button for pending orders */}
                    <button
                      onClick={() => updateOrderState(order._id, 'rejected')}
                      className="flex-1 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                    >
                      رفض
                    </button>
                  </>
                )}
                {order.state === 'accepted' && (
                  <button
                    className="flex-1 px-3 py-2 bg-green-600 text-white rounded-lg cursor-not-allowed text-sm"
                    disabled
                  >
                    الان محجوز
                  </button>
                )}
                {order.state === 'rejected' && (
                  <button
                    onClick={() => updateOrderState(order._id, 'pending')}
                    className="flex-1 px-3 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors text-sm"
                  >
                    إعادة للانتظار
                  </button>
                )}
              </div>
              
              {/* Delete button - only for admin users */}
              {userRole === 'admin' && (
                <button
                  onClick={() => {
                    onNotification?.({
                      show: true,
                      type: 'warning',
                      title: 'تأكيد الحذف',
                      message: `هل أنت متأكد من حذف طلب "${order.customerName}"؟ لا يمكن التراجع عن هذا الإجراء.`,
                      onConfirm: () => deleteOrder(order._id)
                    });
                  }}
                  className="w-full px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                >
                  حذف الطلب
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* No Orders */}
      {filteredOrders.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 text-lg">
            {searchTerm || filter !== 'all' ? 'لا توجد طلبات مطابقة للبحث' : 'لا توجد طلبات حالياً'}
          </div>
        </div>
      )}
    </div>
  );
};
