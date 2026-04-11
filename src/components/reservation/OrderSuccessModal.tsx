'use client';

import { useEffect } from 'react';
import { createPortal } from 'react-dom';

interface OrderSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderData: {
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    reservationType?: 'single' | 'multi_day';
    date?: string;
    period?: string;
    multiDayPeriods?: any[];
    packName?: string;
    totalPrice: number;
  };
}

export const OrderSuccessModal: React.FC<OrderSuccessModalProps> = ({
  isOpen,
  onClose,
  orderData
}) => {
  useEffect(() => {
    if (isOpen) {
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const periodArabic = orderData.period === 'morning' ? 'صباح' : 'مساء';

  // Format date display
  const formatDateDisplay = (dateString: string) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US');
    } catch {
      return dateString;
    }
  };

  // Render date/period information based on reservation type
  const renderDatePeriodInfo = () => {
    if (orderData.reservationType === 'multi_day' && orderData.multiDayPeriods) {
      return (
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600">نوع الحجز:</span>
            <span className="font-medium">حجز متعدد الأيام</span>
          </div>
          {orderData.multiDayPeriods.map((period, index) => (
            <div key={index} className="bg-white rounded-lg p-2 border border-gray-200">
              <div className="text-xs font-medium text-gray-700 mb-1">الفترة {index + 1}</div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-600">من:</span>
                <span className="font-medium">
                  {formatDateDisplay(period.startDate)} {period.startPeriod === 'morning' ? 'صباحاً' : 'مساءً'}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-600">إلى:</span>
                <span className="font-medium">
                  {formatDateDisplay(period.endDate)} {period.endPeriod === 'morning' ? 'صباحاً' : 'مساءً'}
                </span>
              </div>
            </div>
          ))}
        </div>
      );
    } else {
      return (
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600">نوع الحجز:</span>
            <span className="font-medium">حجز يوم واحد</span>
          </div>
          {orderData.date && (
            <div className="flex justify-between">
              <span className="text-gray-600">التاريخ:</span>
              <span className="font-medium">{formatDateDisplay(orderData.date)}</span>
            </div>
          )}
          {orderData.period && (
            <div className="flex justify-between">
              <span className="text-gray-600">الفترة:</span>
              <span className="font-medium">{periodArabic}</span>
            </div>
          )}
        </div>
      );
    }
  };

  const modalContent = (
    <div className="fixed inset-0 z-[999999] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div 
        className="bg-white rounded-2xl w-full max-w-sm max-h-[90vh] overflow-y-auto relative shadow-2xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Success Icon */}
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>

        {/* Success Message */}
        <div className="text-center mb-4">
          <h2 className="text-xl font-bold text-gray-900 mb-2">تم إرسال الطلب بنجاح!</h2>
          <p className="text-gray-600 text-sm">سيتم التواصل معك من قبل الإدارة لتأكيد الحجز</p>
        </div>

        {/* Order Details */}
        <div className="bg-gray-50 rounded-xl p-4 mb-4">
          <h3 className="font-semibold mb-3 text-gray-900">تفاصيل الطلب</h3>
          
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">اسم العميل:</span>
              <span className="font-medium">{orderData.customerName}</span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-gray-600">رقم الهاتف:</span>
              <span className="font-medium">{orderData.customerPhone}</span>
            </div>
            
            {orderData.customerEmail && (
              <div className="flex justify-between">
                <span className="text-gray-600">البريد الإلكتروني:</span>
                <span className="font-medium text-xs">{orderData.customerEmail}</span>
              </div>
            )}
            
            {renderDatePeriodInfo()}
            
            {orderData.packName && (
              <div className="flex justify-between">
                <span className="text-gray-600">الباقة:</span>
                <span className="font-medium">{orderData.packName}</span>
              </div>
            )}
            
            <div className="border-t pt-2 mt-2">
              <div className="flex justify-between">
                <span className="font-semibold text-gray-900">الإجمالي:</span>
                <span className="font-bold text-blue-900">{orderData.totalPrice.toLocaleString()} دج</span>
              </div>
            </div>
          </div>
        </div>

        {/* Notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
          <div className="flex items-start">
            <svg className="w-4 h-4 text-blue-600 ml-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="text-blue-800 font-medium text-xs mb-1">ملاحظة هامة</p>
              <p className="text-blue-700 text-xs">سيتم الاتصال بك خلال 24 ساعة لتأكيد التفاصيل والدفع</p>
            </div>
          </div>
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="w-full bg-blue-900 text-white py-3 rounded-lg font-medium hover:bg-blue-800 transition-colors"
        >
          حسناً
        </button>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
