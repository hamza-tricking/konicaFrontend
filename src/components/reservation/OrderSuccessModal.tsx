'use client';

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  getReservationT,
  type ReservationLang,
} from './reservationTranslations';

interface OrderSuccessModalProps {
  lang?: ReservationLang;
  isOpen: boolean;
  onClose: () => void;
  orderData: {
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    reservationType?: 'single' | 'multi_day';
    date?: string;
    period?: string;
    multiDayPeriods?: Array<{
      startDate: string;
      endDate: string;
      startPeriod: string;
      endPeriod: string;
    }>;
    packName?: string;
    totalPrice: number;
  };
}

export const OrderSuccessModal: React.FC<OrderSuccessModalProps> = ({
  lang = 'fr',
  isOpen,
  onClose,
  orderData,
}) => {
  const t = getReservationT(lang).success;
  const currency = getReservationT(lang).currency;

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const periodLabel =
    orderData.period === 'morning' ? t.morning : t.evening;

  const formatDateDisplay = (dateString: string) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'ar-DZ');
    } catch {
      return dateString;
    }
  };

  const renderDatePeriodInfo = () => {
    if (orderData.reservationType === 'multi_day' && orderData.multiDayPeriods) {
      return (
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600">{t.reservationType}</span>
            <span className="font-medium">{t.multiDay}</span>
          </div>
          {orderData.multiDayPeriods.map((period, index) => (
            <div key={index} className="bg-white rounded-lg p-2 border border-gray-200">
              <div className="text-xs font-medium text-gray-700 mb-1">
                {t.periodN(index + 1)}
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-600">{t.from}</span>
                <span className="font-medium">
                  {formatDateDisplay(period.startDate)}{' '}
                  {period.startPeriod === 'morning' ? t.morning : t.evening}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-600">{t.to}</span>
                <span className="font-medium">
                  {formatDateDisplay(period.endDate)}{' '}
                  {period.endPeriod === 'morning' ? t.morning : t.evening}
                </span>
              </div>
            </div>
          ))}
        </div>
      );
    }

    return (
      <div className="space-y-2">
        <div className="flex justify-between">
          <span className="text-gray-600">{t.reservationType}</span>
          <span className="font-medium">{t.singleDay}</span>
        </div>
        {orderData.date && (
          <div className="flex justify-between">
            <span className="text-gray-600">{t.date}</span>
            <span className="font-medium">{formatDateDisplay(orderData.date)}</span>
          </div>
        )}
        {orderData.period && (
          <div className="flex justify-between">
            <span className="text-gray-600">{t.period}</span>
            <span className="font-medium">{periodLabel}</span>
          </div>
        )}
      </div>
    );
  };

  const modalContent = (
    <div className="fixed inset-0 z-[999999] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div
        className="bg-white rounded-2xl w-full max-w-sm max-h-[90vh] overflow-y-auto relative shadow-2xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>

        <div className="text-center mb-4">
          <h2 className="text-xl font-bold text-gray-900 mb-2">{t.title}</h2>
          <p className="text-gray-600 text-sm">{t.subtitle}</p>
        </div>

        <div className="bg-gray-50 rounded-xl p-4 mb-4">
          <h3 className="font-semibold mb-3 text-gray-900">{t.detailsTitle}</h3>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">{t.customerName}</span>
              <span className="font-medium">{orderData.customerName}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-600">{t.phone}</span>
              <span className="font-medium">{orderData.customerPhone}</span>
            </div>

            {orderData.customerEmail && (
              <div className="flex justify-between">
                <span className="text-gray-600">{t.email}</span>
                <span className="font-medium text-xs">{orderData.customerEmail}</span>
              </div>
            )}

            {renderDatePeriodInfo()}

            {orderData.packName && (
              <div className="flex justify-between">
                <span className="text-gray-600">{t.pack}</span>
                <span className="font-medium">{orderData.packName}</span>
              </div>
            )}

            <div className="border-t pt-2 mt-2">
              <div className="flex justify-between">
                <span className="font-semibold text-gray-900">{t.total}</span>
                <span className="font-bold text-red-700">
                  {orderData.totalPrice.toLocaleString()} {currency}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
          <div className="flex items-start">
            <svg className="w-4 h-4 text-red-700 me-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="text-red-800 font-medium text-xs mb-1">{t.noticeTitle}</p>
              <p className="text-red-700 text-xs">{t.noticeBody}</p>
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full bg-red-700 text-white py-3 rounded-lg font-medium hover:bg-red-800 transition-colors"
        >
          {t.ok}
        </button>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
