'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

interface ContractModalProps {
  show: boolean;
  onClose: () => void;
  onGenerateContract: (options: ContractOptions) => void;
  loading: boolean;
  contractGenerated?: boolean;
  reservationData: any;
}

export interface ContractOptions {
  includeCustomerInfo: boolean;
  includePackageDetails: boolean;
  includePricing: boolean;
  includeTerms: boolean;
  includePaymentSchedule: boolean;
  includeCancellationPolicy: boolean;
  includeNotes: boolean;
}

const ContractModal: React.FC<ContractModalProps> = ({
  show,
  onClose,
  onGenerateContract,
  loading,
  contractGenerated = false,
  reservationData
}) => {
  console.log('ContractModal received reservationData:', reservationData);
  
  const [options, setOptions] = useState<ContractOptions>({
    includeCustomerInfo: true,
    includePackageDetails: true,
    includePricing: true,
    includeTerms: true,
    includePaymentSchedule: true,
    includeCancellationPolicy: true,
    includeNotes: true
  });

  // Body scroll lock effect
  useEffect(() => {
    if (show) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [show]);

  const handleOptionChange = (option: keyof ContractOptions, value: boolean) => {
    setOptions(prev => ({
      ...prev,
      [option]: value
    }));
  };

  const handleGenerate = () => {
    onGenerateContract(options);
  };

  if (!show) return null;

  // Wrap modal content with React Portal
  const modalContent = (
    <div 
      className="fixed inset-0 flex items-center justify-center p-4" 
      style={{ 
        zIndex: 999999999999,
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0
      }}
    >
      <div 
        className="absolute inset-0 bg-black/20 backdrop-blur-md" 
        onClick={onClose}
        style={{ zIndex: 999999999998 }}
      ></div>
      <div 
        className="bg-white rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl transform transition-all duration-300 scale-100 animate-slide-up border border-gray-200" 
        style={{ 
          zIndex: 999999999999,
          position: 'relative'
        }}
      >
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 gap-4">
          <h3 className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            📄 إنشاء عقد الحجز
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="mb-6 p-4 bg-blue-50 rounded-xl">
          <h4 className="font-semibold text-gray-800 mb-3">📋 معاينة بيانات العقد</h4>
          <div className="text-sm text-gray-700 space-y-3">
            
            {/* Customer Information Preview */}
            {options.includeCustomerInfo && (
              <div className="p-3 bg-white rounded-lg border border-blue-200">
                <h5 className="font-medium text-blue-600 mb-2">📋 معلومات العميل</h5>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="font-medium">العميل:</span>
                    <span className="text-blue-600">{reservationData?.customerName || 'غير محدد'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">الهاتف:</span>
                    <span>{reservationData?.customerPhone || 'غير محدد'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">البريد الإلكتروني:</span>
                    <span>{reservationData?.customerEmail || 'غير محدد'}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Package Details Preview */}
            {options.includePackageDetails && (
              <div className="p-3 bg-white rounded-lg border border-green-200">
                <h5 className="font-medium text-green-600 mb-2">📦 تفاصيل الباقات</h5>
                <div className="space-y-1">
                  {reservationData?.packs && reservationData.packs.length > 0 ? (
                    <>
                      {reservationData.packs.map((p: any, idx: number) => (
                        <div key={idx} className="flex justify-between">
                          <span className="font-medium">{p?.name || 'باقة'}</span>
                          {p?.price && <span className="font-semibold text-orange-600">{p.price} د.ج</span>}
                        </div>
                      ))}
                      {reservationData.packs.length > 1 && (
                        <div className="flex justify-between border-t border-green-200 pt-1 mt-1">
                          <span className="font-medium">المجموع:</span>
                          <span className="font-semibold text-orange-600">
                            {reservationData.packs.reduce((sum: number, p: any) => sum + (p?.price || 0), 0)} د.ج
                          </span>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex justify-between">
                      <span className="font-medium">الباقة:</span>
                      <span className="text-green-600">{reservationData?.pack?.name || 'غير محدد'}</span>
                    </div>
                  )}
                  {reservationData?.typePhotographie?.name && (
                    <div className="flex justify-between">
                      <span className="font-medium">نوع التصوير:</span>
                      <span>{reservationData.typePhotographie.name}</span>
                    </div>
                  )}
                  {reservationData?.period && (
                    <div className="flex justify-between">
                      <span className="font-medium">الفترة:</span>
                      <span>{reservationData.period === 'morning' ? 'صباح' : 'مساء'}</span>
                    </div>
                  )}
                  {reservationData?.date && (
                    <div className="flex justify-between">
                      <span className="font-medium">التاريخ:</span>
                      <span>{new Date(reservationData.date).toLocaleDateString('ar-DZ')}</span>
                    </div>
                  )}
                  {reservationData?.multiDayPeriods && Array.isArray(reservationData.multiDayPeriods) && reservationData.multiDayPeriods.length > 0 && (
                    <div className="mt-3 p-2 bg-blue-50 rounded border border-blue-200">
                      <div className="font-medium text-blue-700 mb-2">الفترات المتعددة:</div>
                      {reservationData.multiDayPeriods.map((period: any, index: number) => (
                        <div key={index} className="text-sm text-gray-700 mb-1">
                          • {new Date(period.date).toLocaleDateString('ar-DZ')}
                          <span className="mr-2 text-blue-600">
                            ({period.period === 'morning' ? 'صباح' : 'مساء'})
                          </span>
                          {period.description && <span className="text-gray-500">- {period.description}</span>}
                        </div>
                      ))}
                    </div>
                  )}
                  {reservationData?.teamPreference && (
                    <div className="flex justify-between">
                      <span className="font-medium">تفضيل الفريق:</span>
                      <span>
                        {reservationData.teamPreference === 'females' ? 'فريق نسائي' :
                         reservationData.teamPreference === 'males' ? 'فريق رجالي' :
                         reservationData.teamPreference === 'any' ? 'لا يهم' : reservationData.teamPreference}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Pricing Preview */}
            {options.includePricing && reservationData?.invoice && (
              <div className="p-3 bg-white rounded-lg border border-orange-200">
                <h5 className="font-medium text-orange-600 mb-2">💰 التسعير</h5>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="font-medium">سعر الباقة:</span>
                    <span>{reservationData.invoice.packPrice} د.ج</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">رسوم إضافية:</span>
                    <span>{reservationData.invoice.additionalCharges} د.ج</span>
                  </div>
                  {reservationData.manualCharges && reservationData.manualCharges.length > 0 && (
                    <div className="border-t border-orange-100 pt-1 mt-1">
                      <div className="font-medium text-orange-700 mb-1 text-xs">رسوم يدوية:</div>
                      {reservationData.manualCharges.map((charge: any, i: number) => (
                        <div key={i} className="flex justify-between text-sm pr-3">
                          <span>{charge.name}</span>
                          <span>{charge.price} د.ج</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="font-medium">الخصم:</span>
                    <span>{reservationData.invoice.discount} د.ج</span>
                  </div>
                  <div className="flex justify-between font-semibold text-lg text-orange-600 pt-2 border-t">
                    <span>الإجمالي:</span>
                    <span>{reservationData.invoice.totalPrice} د.ج</span>
                  </div>
                </div>
              </div>
            )}

            {/* Payment Schedule Preview */}
            {options.includePaymentSchedule && reservationData?.invoice && (
              <div className="p-3 bg-white rounded-lg border border-purple-200">
                <h5 className="font-medium text-purple-600 mb-2">📅 جدول الدفعات</h5>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="font-medium">المبلغ المدفوع:</span>
                    <span className="text-green-600">{reservationData.invoice.paidAmount} د.ج</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">المبلغ المتبقي:</span>
                    <span className="text-red-600">{reservationData.invoice.remainingAmount} د.ج</span>
                  </div>
                </div>
              </div>
            )}

            {/* Additional Notes Preview */}
            {options.includeNotes && reservationData?.notes && (
              <div className="p-3 bg-white rounded-lg border border-gray-200">
                <h5 className="font-medium text-gray-600 mb-2">📝 ملاحظات إضافية</h5>
                <p className="text-gray-700">{reservationData.notes}</p>
              </div>
            )}

            {/* Show message if no options selected */}
            {!options.includeCustomerInfo && !options.includePackageDetails && !options.includePricing && 
             !options.includePaymentSchedule && !options.includeNotes && (
              <div className="text-center text-gray-500 py-4">
                <p>يرجى اختيار محتويات العقد لعرض المعاينة</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4 mb-6">
          <h4 className="font-semibold text-gray-800 mb-3">اختر محتويات العقد:</h4>
          
          <div className="space-y-3">
            <label className="flex items-center space-x-3 space-x-reverse cursor-pointer group">
              <input
                type="checkbox"
                checked={options.includeCustomerInfo}
                onChange={(e) => handleOptionChange('includeCustomerInfo', e.target.checked)}
                className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <div className="flex-1">
                <span className="font-medium text-gray-800 group-hover:text-blue-600 transition-colors">
                  📋 معلومات العميل
                </span>
                <p className="text-xs text-gray-500">اسم العميل، رقم الهاتف، البريد الإلكتروني</p>
              </div>
            </label>

            <label className="flex items-center space-x-3 space-x-reverse cursor-pointer group">
              <input
                type="checkbox"
                checked={options.includePackageDetails}
                onChange={(e) => handleOptionChange('includePackageDetails', e.target.checked)}
                className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <div className="flex-1">
                <span className="font-medium text-gray-800 group-hover:text-blue-600 transition-colors">
                  📦 تفاصيل الباقة
                </span>
                <p className="text-xs text-gray-500">اسم الباقة، التفاصيل، المميزات</p>
              </div>
            </label>

            <label className="flex items-center space-x-3 space-x-reverse cursor-pointer group">
              <input
                type="checkbox"
                checked={options.includePricing}
                onChange={(e) => handleOptionChange('includePricing', e.target.checked)}
                className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <div className="flex-1">
                <span className="font-medium text-gray-800 group-hover:text-blue-600 transition-colors">
                  💰 التسعير
                </span>
                <p className="text-xs text-gray-500">الإجمالي، المبلغ المدفوع، المبلغ المتبقي</p>
              </div>
            </label>

            <label className="flex items-center space-x-3 space-x-reverse cursor-pointer group">
              <input
                type="checkbox"
                checked={options.includePaymentSchedule}
                onChange={(e) => handleOptionChange('includePaymentSchedule', e.target.checked)}
                className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <div className="flex-1">
                <span className="font-medium text-gray-800 group-hover:text-blue-600 transition-colors">
                  📅 جدول الدفعات
                </span>
                <p className="text-xs text-gray-500">تفاصيل الدفع والتواريخ</p>
              </div>
            </label>

            <label className="flex items-center space-x-3 space-x-reverse cursor-pointer group">
              <input
                type="checkbox"
                checked={options.includeTerms}
                onChange={(e) => handleOptionChange('includeTerms', e.target.checked)}
                className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <div className="flex-1">
                <span className="font-medium text-gray-800 group-hover:text-blue-600 transition-colors">
                  📜 الشروط والأحكام
                </span>
                <p className="text-xs text-gray-500">شروط العقد والاتفاقية</p>
              </div>
            </label>

            
            <label className="flex items-center space-x-3 space-x-reverse cursor-pointer group">
              <input
                type="checkbox"
                checked={options.includeNotes}
                onChange={(e) => handleOptionChange('includeNotes', e.target.checked)}
                className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <div className="flex-1">
                <span className="font-medium text-gray-800 group-hover:text-blue-600 transition-colors">
                  📝 ملاحظات إضافية
                </span>
                <p className="text-xs text-gray-500">ملاحظات خاصة بالحجز</p>
              </div>
            </label>
          </div>
        </div>

        {/* Success Message */}
        {contractGenerated && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl">
            <div className="flex items-center space-x-2 space-x-reverse">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-green-800 font-semibold">تم إنشاء العقد بنجاح!</span>
            </div>
            <p className="text-green-700 text-sm mt-2">تم حفظ ملف PDF بنجاح. يمكنك إغلاق النافذة أو إنشاء عقد آخر.</p>
          </div>
        )}

        <div className="flex gap-3 pt-6 border-t border-gray-200">
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 transform hover:scale-[1.02] shadow-lg font-semibold"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                جاري إنشاء العقد...
              </span>
            ) : contractGenerated ? (
              '📄 إنشاء عقد آخر'
            ) : (
              '📄 إنشاء عقد PDF'
            )}
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl hover:bg-gray-200 transition-all duration-200 transform hover:scale-[1.02] font-semibold"
          >
            {contractGenerated ? 'إغلاق' : 'إلغاء'}
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default ContractModal;
