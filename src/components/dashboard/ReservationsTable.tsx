'use client';

interface Reservation {
  id: string;
  groomName?: string;
  customerName?: string;
  packageName?: string;
  packageType?: string;
  reservationDate?: string;
  status?: string;
  paymentStatus?: string;
  totalAmount?: number;
  depositAmount?: number;
}

interface ReservationsTableProps {
  reservations: Reservation[];
  title?: string;
  showActions?: boolean;
}

const ReservationsTable: React.FC<ReservationsTableProps> = ({ 
  reservations, 
  title = "إدارة الحجوزات",
  showActions = true 
}) => {
  const getStatusBadgeColor = (status?: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-500/20 text-green-300';
      case 'pending':
        return 'bg-yellow-500/20 text-yellow-300';
      case 'cancelled':
        return 'bg-red-500/20 text-red-300';
      default:
        return 'bg-blue-500/20 text-blue-300';
    }
  };

  const getStatusLabel = (status?: string) => {
    switch (status) {
      case 'confirmed':
        return 'مؤكد';
      case 'pending':
        return 'معلق';
      case 'cancelled':
        return 'ملغي';
      default:
        return 'جديد';
    }
  };

  const getPaymentStatusBadgeColor = (paymentStatus?: string) => {
    switch (paymentStatus) {
      case 'paid':
        return 'bg-green-500/20 text-green-300';
      case 'partial':
        return 'bg-yellow-500/20 text-yellow-300';
      case 'unpaid':
        return 'bg-red-500/20 text-red-300';
      default:
        return 'bg-gray-500/20 text-gray-300';
    }
  };

  const getPaymentStatusLabel = (paymentStatus?: string) => {
    switch (paymentStatus) {
      case 'paid':
        return 'مدفوع';
      case 'partial':
        return 'جزئي';
      case 'unpaid':
        return 'غير مدفوع';
      default:
        return 'غير محدد';
    }
  };

  const getCustomerName = (reservation: Reservation) => {
    return reservation.groomName || reservation.customerName || 'غير محدد';
  };

  const getPackageName = (reservation: Reservation) => {
    return reservation.packageName || reservation.packageType || 'غير محدد';
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'غير محدد';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  const formatAmount = (amount?: number) => {
    if (!amount) return 'غير محدد';
    return `${amount.toLocaleString('en-US')} ريال`;
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-6">{title}</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-white">
          <thead>
            <tr className="border-b border-white/20">
              <th className="text-right p-3">العميل</th>
              <th className="text-right p-3">الباقة</th>
              <th className="text-right p-3">التاريخ</th>
              <th className="text-right p-3">الحالة</th>
              <th className="text-right p-3">الدفع</th>
              {showActions && <th className="text-right p-3">الإجراءات</th>}
            </tr>
          </thead>
          <tbody>
            {reservations.length === 0 ? (
              <tr>
                <td colSpan={showActions ? 6 : 5} className="text-center p-8 text-white/50">
                  لا توجد حجوزات حالياً
                </td>
              </tr>
            ) : (
              reservations.map((reservation, index) => (
                <tr key={index} className="border-b border-white/10 hover:bg-white/5 transition-colors">
                  <td className="p-3">
                    <div className="font-medium">{getCustomerName(reservation)}</div>
                  </td>
                  <td className="p-3">
                    <div className="font-medium">{getPackageName(reservation)}</div>
                    {reservation.totalAmount && (
                      <div className="text-sm text-white/70 mt-1">
                        {formatAmount(reservation.totalAmount)}
                      </div>
                    )}
                  </td>
                  <td className="p-3">
                    <div>{formatDate(reservation.reservationDate)}</div>
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-lg text-xs ${getStatusBadgeColor(reservation.status)}`}>
                      {getStatusLabel(reservation.status)}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-lg text-xs ${getPaymentStatusBadgeColor(reservation.paymentStatus)}`}>
                      {getPaymentStatusLabel(reservation.paymentStatus)}
                    </span>
                    {reservation.depositAmount && (
                      <div className="text-xs text-white/70 mt-1">
                        دفعة: {formatAmount(reservation.depositAmount)}
                      </div>
                    )}
                  </td>
                  {showActions && (
                    <td className="p-3">
                      <div className="flex gap-2">
                        <button
                          className="bg-blue-500/20 text-blue-300 px-3 py-1 rounded-lg hover:bg-blue-500/30 transition-colors text-sm"
                          title="عرض التفاصيل"
                        >
                          عرض
                        </button>
                        <button
                          className="bg-yellow-500/20 text-yellow-300 px-3 py-1 rounded-lg hover:bg-yellow-500/30 transition-colors text-sm"
                          title="تعديل الحجز"
                        >
                          تعديل
                        </button>
                        <button
                          className="bg-red-500/20 text-red-300 px-3 py-1 rounded-lg hover:bg-red-500/30 transition-colors text-sm"
                          title="حذف الحجز"
                        >
                          حذف
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      
      {reservations.length > 0 && (
        <div className="mt-4 text-sm text-white/60 text-center">
          عرض {reservations.length} {reservations.length === 1 ? 'حجز' : 'حجوزات'}
        </div>
      )}
    </div>
  );
};

export default ReservationsTable;
