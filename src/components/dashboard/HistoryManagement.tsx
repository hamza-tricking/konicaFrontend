'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

interface HistoryItem {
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
  ipAddress?: string;
  userAgent?: string;
}

interface HistoryManagementProps {
  userRole: string;
  token: string;
}

const HistoryManagement: React.FC<HistoryManagementProps> = ({ userRole, token }) => {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filter, setFilter] = useState('');
  const [selectedActionType, setSelectedActionType] = useState('all');

  // Helper function to get user-friendly field names
  const getFieldLabel = (key: string): string => {
    const labels: Record<string, string> = {
      customerName: 'اسم العميل',
      customerPhone: 'رقم الهاتف',
      customerEmail: 'البريد الإلكتروني',
      date: 'التاريخ',
      period: 'الفترة',
      status: 'الحالة',
      notes: 'ملاحظات',
      location: 'الموقع',
      hallName: 'اسم القاعة',
      groomName: 'اسم العريس',
      brideName: 'اسم العروس',
      teamPreference: 'تفضيل الفريق',
      assignedEmployers: 'الموظفون المسندون',
      'invoice.packPrice': 'سعر الباقة',
      'invoice.additionalCharges': 'رسوم إضافية',
      'invoice.discount': 'الخصم',
      'invoice.totalPrice': 'الإجمالي',
      'invoice.paidAmount': 'المبلغ المدفوع',
      'invoice.remainingAmount': 'المبلغ المتبقي',
      'multiDayPeriods.0': 'فترة متعددة الأيام',
      'multiDayPeriods.1': 'فترة متعددة الأيام 2',
      'multiDayPeriods.2': 'فترة متعددة الأيام 3',
      startDate: 'تاريخ البدء',
      endDate: 'تاريخ الانتهاء',
      startPeriod: 'فترة البدء',
      endPeriod: 'فترة الانتهاء',
      description: 'الوصف',
      pack: '💰 الباقات',
      reservationType: '📅 نوع الحجز',
      typePhotographie: '📸 نوع التصوير'
    };
    return labels[key] || key;
  };

  // Helper function to format value for display
  const formatValue = (value: any): string => {
    // Handle null/undefined values
    if (value === null || value === undefined) {
      return '-';
    }
    
    if (Array.isArray(value)) {
      if (value.length === 0) return 'لا يوجد';
      
      // Handle array of objects (like assignedEmployers)
      if (typeof value[0] === 'object' && value[0] !== null) {
        return value.map(item => {
          if (item.username || item.fullName) {
            return item.fullName || item.username;
          }
          if (item.name) {
            return item.name;
          }
          return formatValue(item);
        }).join(', ');
      }
      
      return `${value.length} عناصر`;
    }
    
    if (typeof value === 'object' && value !== null) {
      // Handle populated objects with name field
      if (value.name) {
        return value.name;
      }
      
      // Handle populated objects with username/fullName
      if (value.username || value.fullName) {
        return value.fullName || value.username;
      }
      
      // Handle nested objects like invoice
      if (value.packPrice !== undefined) {
        return `الإجمالي: ${value.totalPrice || 0} د.م`;
      }
      
      // Handle date objects with period
      if (value.startDate && value.endDate) {
        const start = format(new Date(value.startDate), 'dd/MM/yyyy', { locale: ar });
        const end = format(new Date(value.endDate), 'dd/MM/yyyy', { locale: ar });
        const startPeriod = value.startPeriod === 'morning' ? 'صباحاً' : value.startPeriod === 'evening' ? 'مساءً' : value.startPeriod;
        const endPeriod = value.endPeriod === 'morning' ? 'صباحاً' : value.endPeriod === 'evening' ? 'مساءً' : value.endPeriod;
        return `${start} (${startPeriod}) - ${end} (${endPeriod})`;
      }
      
      // Handle MongoDB ObjectId (check if it looks like an ObjectId)
      if (value._id || (typeof value === 'object' && Object.keys(value).length === 0)) {
        return 'غير محدد';
      }
      
      // Handle other objects - format them nicely
      const entries = Object.entries(value)
        .filter(([key]) => !['_id', '__v', 'createdAt', 'updatedAt'].includes(key))
        .map(([key, val]) => {
          const label = getFieldLabel(key);
          const formattedVal = formatValue(val);
          return `${label}: ${formattedVal}`;
        });
      return entries.length > 0 ? entries.join(', ') : 'كائن فارغ';
    }
    
    // Check if value is a MongoDB ObjectId string (24 hex characters)
    if (typeof value === 'string' && /^[0-9a-fA-F]{24}$/.test(value)) {
      return 'غير محدد';
    }
    
    // Handle empty strings
    if (value === '') {
      return '-';
    }
    
    // Format specific fields
    const strValue = String(value);
    switch (strValue) {
      case 'morning':
        return 'صباحاً';
      case 'evening':
        return 'مساءً';
      case 'pending':
        return 'في الانتظار';
      case 'confirmed':
        return 'مؤكد';
      case 'completed':
        return 'مكتمل';
      case 'cancelled':
        return 'ملغي';
      case 'males':
        return 'ذكور فقط';
      case 'females':
        return 'إناث فقط';
      case 'mixed':
        return 'مختلط';
      case 'any':
        return 'لا يهم';
      case 'single':
        return 'يوم واحد';
      case 'multi_day':
        return 'متعدد الأيام';
      default:
        return strValue;
    }
  };

  // Helper function to create field-by-field comparison
  const createFieldComparison = (before: any, after: any) => {
    const comparison: Array<{
      field: string;
      label: string;
      before: string;
      after: string;
      changed: boolean;
    }> = [];
    
    // Technical fields to ignore
    const technicalFields = ['_id', '__v', 'createdAt', 'updatedAt'];
    
    // Fields that should be treated as single units (show name only)
    const populatedFields = ['pack', 'typePhotographie'];
    
    // Get all keys from both objects
    const allKeys = new Set([...Object.keys(before || {}), ...Object.keys(after || {})]);
    
    for (const key of allKeys) {
      // Skip technical fields
      if (technicalFields.includes(key)) continue;
      
      // Skip nested fields of populated objects (they'll be handled by their parent)
      if (key.includes('.') && populatedFields.some(field => key.startsWith(field + '.'))) {
        continue;
      }
      
      const beforeValue = before?.[key];
      const afterValue = after?.[key];
      
      // Handle populated objects (show only the name)
      if (populatedFields.includes(key) && 
          typeof beforeValue === 'object' && typeof afterValue === 'object' && 
          beforeValue !== null && afterValue !== null) {
        
        const fieldLabel = getFieldLabel(key);
        const changed = JSON.stringify(beforeValue._id || beforeValue) !== JSON.stringify(afterValue._id || afterValue);
        
        comparison.push({
          field: key,
          label: fieldLabel,
          before: formatValue(beforeValue),
          after: formatValue(afterValue),
          changed
        });
      }
      // Handle nested objects (like invoice)
      else if (typeof beforeValue === 'object' && typeof afterValue === 'object' && 
               beforeValue !== null && afterValue !== null) {
        const nestedKeys = new Set([...Object.keys(beforeValue), ...Object.keys(afterValue)]);
        for (const nestedKey of nestedKeys) {
          // Skip technical nested fields
          if (technicalFields.includes(nestedKey)) continue;
          
          const beforeNested = beforeValue?.[nestedKey];
          const afterNested = afterValue?.[nestedKey];
          
          const fieldLabel = getFieldLabel(`${key}.${nestedKey}`);
          const changed = JSON.stringify(beforeNested) !== JSON.stringify(afterNested);
          
          comparison.push({
            field: `${key}.${nestedKey}`,
            label: fieldLabel,
            before: formatValue(beforeNested),
            after: formatValue(afterNested),
            changed
          });
        }
      }
      // Regular fields
      else {
        const fieldLabel = getFieldLabel(key);
        const changed = JSON.stringify(beforeValue) !== JSON.stringify(afterValue);
        
        comparison.push({
          field: key,
          label: fieldLabel,
          before: formatValue(beforeValue),
          after: formatValue(afterValue),
          changed
        });
      }
    }
    
    return comparison.sort((a, b) => {
      // Show changed fields first
      if (a.changed && !b.changed) return -1;
      if (!a.changed && b.changed) return 1;
      return a.label.localeCompare(b.label, 'ar');
    });
  };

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
    'ORDER_DELETE': 'bg-red-100 text-red-800 border-red-200',
    'PACK_CREATE': 'bg-amber-100 text-amber-800 border-amber-200',
    'PACK_UPDATE': 'bg-orange-100 text-orange-800 border-orange-200',
    'PACK_DELETE': 'bg-red-100 text-red-800 border-red-200',
    'SERVICE_CREATE': 'bg-lime-100 text-lime-800 border-lime-200',
    'SERVICE_UPDATE': 'bg-violet-100 text-violet-800 border-violet-200',
    'SERVICE_DELETE': 'bg-pink-100 text-pink-800 border-pink-200',
    'PAYMENT_RECEIVED': 'bg-green-100 text-green-800 border-green-200',
    'INVOICE_UPDATE': 'bg-slate-100 text-slate-800 border-slate-200'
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

  const statusColors: Record<string, string> = {
    'success': 'bg-green-100 text-green-800',
    'failure': 'bg-red-100 text-red-800'
  };

  useEffect(() => {
    fetchHistory();
  }, [page, selectedActionType, filter]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const baseUrl = 'https://dmtart.pro/konica';
      const token = localStorage.getItem('token');
      
      console.log('📜 Frontend: Token from localStorage:', token);
      console.log('📜 Frontend: Token length:', token?.length);
      console.log('📜 Frontend: Token starts with Bearer:', token?.startsWith('Bearer'));
      
      // Clear corrupted token
      if (!token || token.length < 10) {
        console.log('📜 Frontend: Invalid token, clearing...');
        localStorage.removeItem('token');
        window.location.href = '/login';
        return;
      }
      console.log('📜 Frontend: Fetching history from:', `${baseUrl}/api/history/visible`);
      
      let url = `${baseUrl}/api/history/visible?page=${page}&limit=20`;
      if (selectedActionType !== 'all') {
        url += `&actionType=${selectedActionType}`;
      }

      console.log('📜 Frontend: Full URL:', url.toString());

      const response = await fetch(url.toString(), {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('📜 Frontend: Response status:', response.status);
      console.log('📜 Frontend: Response ok:', response.ok);

      if (response.ok) {
        const data = await response.json();
        console.log('📜 Frontend: Response data:', data);
        
        let filteredHistory = data.history;

        if (filter) {
          filteredHistory = filteredHistory.filter((item: HistoryItem) =>
            item.description.toLowerCase().includes(filter.toLowerCase()) ||
            (item.performedBy?.username || '').toLowerCase().includes(filter.toLowerCase()) ||
            item.actionType.toLowerCase().includes(filter.toLowerCase())
          );
        }

        setHistory(filteredHistory);
        setTotalPages(data.totalPages);
      } else {
        console.error('📜 Frontend: Error response:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('📜 Frontend: Error fetching history:', error);
    } finally {
      setLoading(false);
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
      'RESERVATION_CANCEL': 'حذف حجز',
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
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-white text-sm font-medium mb-2">البحث</label>
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="ابحث في التاريخ..."
              className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-white text-sm font-medium mb-2">نوع الإجراء</label>
            <select
              value={selectedActionType}
              onChange={(e) => setSelectedActionType(e.target.value)}
              className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">الكل</option>
              <option value="USER_REGISTER">تسجيل مستخدم</option>
              <option value="USER_LOGIN">تسجيل دخول</option>
              <option value="USER_UPDATE">تحديث مستخدم</option>
              <option value="USER_DELETE">حذف مستخدم</option>
              <option value="RESERVATION_CREATE">إنشاء حجز</option>
              <option value="RESERVATION_UPDATE">تحديث حجز</option>
              <option value="RESERVATION_CANCEL">حذف حجز</option>
              <option value="RESERVATION_COMPLETE">إكمال حجز</option>
              <option value="ORDER_CREATE">إنشاء طلب</option>
              <option value="ORDER_UPDATE">تحديث طلب</option>
              <option value="ORDER_ACCEPT">قبول طلب</option>
              <option value="ORDER_REJECT">رفض طلب</option>
              <option value="PACK_CREATE">إنشاء باقة</option>
              <option value="PACK_UPDATE">تحديث باقة</option>
              <option value="PACK_DELETE">حذف باقة</option>
              <option value="SERVICE_CREATE">إنشاء خدمة</option>
              <option value="SERVICE_UPDATE">تحديث خدمة</option>
              <option value="SERVICE_DELETE">حذف خدمة</option>
              <option value="PAYMENT_RECEIVED">استلام دفعة</option>
              <option value="INVOICE_UPDATE">تحديث فاتورة</option>
            </select>
          </div>
        </div>
      </div>

      {/* History List */}
      <div className="space-y-4">
        {history.map((item) => (
          <div
            key={item._id}
            className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300"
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
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[item.status]}`}>
                    {item.status === 'success' ? 'نجح' : 'فشل'}
                  </span>
                </div>
                
                <h3 className="text-white font-semibold text-lg mb-2">{item.description}</h3>
                
                <div className="flex items-center gap-4 text-white/70 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-xs">
                      {(item.performedBy?.username || 'System')?.charAt(0)?.toUpperCase() || 'S'}
                    </div>
                    <span>{item.performedBy?.fullName || item.performedBy?.username || 'System'}</span>
                    <span className="text-white/50">({item.performedBy?.role || 'System'})</span>
                  </div>
                  <span>•</span>
                  <span>{format(new Date(item.createdAt), 'dd MMM yyyy HH:mm', { locale: ar })}</span>
                </div>

                {item.changes && (item.changes.before || item.changes.after) && (
                  <details className="mt-4">
                    <summary className="cursor-pointer text-white/70 hover:text-white text-sm">
                      عرض التغييرات
                    </summary>
                    <div className="mt-3">
                      {/* Field-by-field comparison table */}
                      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden max-w-full">
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm min-w-[600px]">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-4 py-2 text-right text-gray-700 font-medium whitespace-nowrap min-w-[120px]">الحقل</th>
                                <th className="px-4 py-2 text-center text-gray-700 font-medium whitespace-nowrap min-w-[200px]">قبل</th>
                                <th className="px-4 py-2 text-center text-gray-700 font-medium whitespace-nowrap min-w-[200px]">بعد</th>
                                <th className="px-4 py-2 text-center text-gray-700 font-medium whitespace-nowrap min-w-[80px]">التغيير</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                              {createFieldComparison(item.changes.before, item.changes.after).map((field, index) => (
                                <tr 
                                  key={field.field} 
                                  className={field.changed ? 'bg-yellow-50' : 'bg-gray-50'}
                                >
                                  <td className="px-4 py-2 text-right font-medium text-gray-900 whitespace-nowrap">
                                    {field.label}
                                  </td>
                                  <td className={`px-4 py-2 text-center ${field.changed ? 'text-red-600 font-medium' : 'text-gray-600'} max-w-[200px] break-words`}>
                                    <div className="truncate" title={field.before || '-'}>
                                      {field.before || '-'}
                                    </div>
                                  </td>
                                  <td className={`px-4 py-2 text-center ${field.changed ? 'text-green-600 font-medium' : 'text-gray-600'} max-w-[200px] break-words`}>
                                    <div className="truncate" title={field.after || '-'}>
                                      {field.after || '-'}
                                    </div>
                                  </td>
                                  <td className="px-4 py-2 text-center whitespace-nowrap">
                                    {field.changed ? (
                                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                        ✅ تغير
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                                        ◻️ نفسه
                                      </span>
                                    )}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                      
                      {/* Summary of changes */}
                      <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <h4 className="text-blue-700 font-semibold text-sm mb-1">ملخص التغييرات:</h4>
                        <div className="text-xs text-blue-600">
                          تم تغيير {createFieldComparison(item.changes.before, item.changes.after).filter(f => f.changed).length} حقول من أصل {createFieldComparison(item.changes.before, item.changes.after).length} حقول
                        </div>
                      </div>
                    </div>
                  </details>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page === 1}
            className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/20 transition-colors"
          >
            السابق
          </button>
          <span className="text-white px-4">
            الصفحة {page} من {totalPages}
          </span>
          <button
            onClick={() => setPage(page + 1)}
            disabled={page === totalPages}
            className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/20 transition-colors"
          >
            التالي
          </button>
        </div>
      )}
    </div>
  );
};

export default HistoryManagement;
