'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import '@/styles/datepicker.css';
import ContractModal, { ContractOptions } from './ContractModal';
import { generateHTMLContractPDF } from '@/utils/htmlContractGenerator';
import { MultiDayPeriodsSelector } from '../reservation/MultiDayPeriodsSelector';

interface ReservationFormModalProps {
  show: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  onSaveOnly?: (data: any) => Promise<void>; // New prop for saving without closing
  loading: boolean;
  showNotification?: (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => void;
  formData: {
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    location: string;
    groomName: string;
    brideName: string;
    hallName: string;
    date: string;
    period: string;
    reservationType: string;
    multiDayPeriods?: Array<{
      startDate: string;
      endDate: string;
      startPeriod: 'morning' | 'evening';
      endPeriod: 'morning' | 'evening';
      description: string;
    }>;
    pack: string;
    typePhotographie: string;
    teamPreference: string;
    assignedEmployer: string;
    notes: string;
    packPrice: string;
    additionalCharges: string;
    discount: string;
    paidAmount: string;
    additionalItems?: Array<{
      name: string;
      price: number;
      quantity: number;
      serviceId?: string;
      _id?: string;
    }>;
  };
  onFormDataChange: (data: any) => void;
  packs: any[];
  eventTypes: any[];
  users: any[];
  editingReservation?: any;
}

const ReservationFormModal: React.FC<ReservationFormModalProps> = ({
  show,
  onClose,
  onSubmit,
  onSaveOnly,
  loading,
  showNotification,
  formData,
  onFormDataChange,
  packs,
  eventTypes,
  users,
  editingReservation
}) => {
  if (!show) return null;

  // Contract modal state
  const [showContractModal, setShowContractModal] = useState(false);
  const [contractLoading, setContractLoading] = useState(false);
  const [contractGenerated, setContractGenerated] = useState(false);

  // Additional services state
  const [extraServices, setExtraServices] = useState<any[]>([]);
  const [additionalItems, setAdditionalItems] = useState<any[]>([]);

  // Availability check state
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [availabilityResult, setAvailabilityResult] = useState<{
    available: boolean;
    message: string;
    conflicts?: any[];
  } | null>(null);

  // Load extra services
  useEffect(() => {
    const loadExtraServices = async () => {
      try {
        const response = await fetch('https://dmtart.pro/konica/api/extra-services');
        if (response.ok) {
          const data = await response.json();
          setExtraServices(data);
        }
      } catch (error) {
        console.error('Error loading extra services:', error);
      }
    };
    loadExtraServices();
  }, []);

  // Sync additionalItems with formData when it changes (for editing)
  useEffect(() => {
    if (show && formData.additionalItems) {
      const items = formData.additionalItems || [];
      setAdditionalItems(items);
    }
  }, [formData.additionalItems, show]);

  // Reset additionalItems when modal opens/closes
  useEffect(() => {
    if (!show) {
      setAdditionalItems([]);
      setAvailabilityResult(null);
    }
  }, [show]);

  // Check availability function
  const checkAvailability = async () => {
    if (formData.reservationType === 'single') {
      if (!formData.date) {
        setAvailabilityResult({
          available: false,
          message: 'يرجى اختيار التاريخ أولاً'
        });
        return;
      }
      if (!formData.period) {
        setAvailabilityResult({
          available: false,
          message: 'يرجى اختيار الفترة (صباحاً أو مساءً) أولاً'
        });
        return;
      }
    }

    if (formData.reservationType === 'multi_day' && (!formData.multiDayPeriods || formData.multiDayPeriods.length === 0)) {
      setAvailabilityResult({
        available: false,
        message: 'يرجى إضافة فترات متعددة الأيام أولاً'
      });
      return;
    }

    setCheckingAvailability(true);
    try {
      let url = 'https://dmtart.pro/konica/api/reservations/check-availability?';
      
      if (formData.reservationType === 'single') {
        url += `reservationType=single&date=${formData.date}&period=${formData.period}`;
      } else {
        url += `reservationType=multi_day&multiDayPeriods=${encodeURIComponent(JSON.stringify(formData.multiDayPeriods))}`;
      }
      
      // If editing, exclude current reservation from availability check
      if (editingReservation) {
        url += `&excludeId=${editingReservation._id}`;
      }
      
      const response = await fetch(url);
      const data = await response.json();
      
      if (response.ok && data.success) {
        setAvailabilityResult({
          available: data.available,
          message: data.message,
          conflicts: data.conflicts
        });
      } else {
        // Handle specific error messages from backend
        const errorMessage = data.message || 'حدث خطأ أثناء التحقق';
        setAvailabilityResult({
          available: false,
          message: errorMessage
        });
      }
    } catch (error) {
      setAvailabilityResult({
        available: false,
        message: 'فشل الاتصال بالخادم. يرجى التحقق من الاتصال بالإنترنت والمحاولة مرة أخرى.'
      });
    } finally {
      setCheckingAvailability(false);
    }
  };

  
  // Service toggle handler
  const handleServiceToggle = (service: any) => {
    const existingIndex = additionalItems.findIndex(item => {
      // Use the same matching logic as the selection display
      return item.serviceId === service._id || 
             item._id === service._id || 
             item._id?.endsWith(service._id) ||
             item.name === service.name;
    });
    
    if (existingIndex !== -1) {
      // Remove the service if it exists
      const updatedItems = additionalItems.filter((_, index) => index !== existingIndex);
      setAdditionalItems(updatedItems);
      
      // Calculate new additional charges total
      const newAdditionalCharges = updatedItems.reduce((total, item) => total + (item.price * item.quantity), 0);
      
      onFormDataChange({ 
        ...formData, 
        additionalItems: updatedItems,
        additionalCharges: newAdditionalCharges.toString()
      });
    } else {
      // Check if this service already exists in the current additionalItems (prevents duplicates)
      const alreadyExists = additionalItems.some(item => 
        item.serviceId === service._id || item._id?.endsWith(service._id) || item.name === service.name
      );
      
      if (alreadyExists) {
        return;
      }
      
      // Add the service if it doesn't exist in current state
      const newItems = [...additionalItems, {
        name: service.name,
        price: service.price,
        quantity: 1,
        serviceId: service._id
      }];
      setAdditionalItems(newItems);
      
      // Calculate new additional charges total
      const newAdditionalCharges = newItems.reduce((total, item) => total + (item.price * item.quantity), 0);
      
      onFormDataChange({ 
        ...formData, 
        additionalItems: newItems,
        additionalCharges: newAdditionalCharges.toString()
      });
    }
  };

  // Helper function to format date for input display (YYYY-MM-DD to DD/MM/YYYY)
  const formatDateForInput = (dateString: string) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      const day = date.getDate().toString().padStart(2, '0');
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    } catch (error) {
      return dateString;
    }
  };

  const handleChange = (field: string, value: any) => {
    onFormDataChange({
      ...formData,
      [field]: value
    });
  };

  const handleMultipleChanges = (updates: Record<string, string>) => {
    onFormDataChange({
      ...formData,
      ...updates
    });
  };

  const calculateTotal = () => {
    const packPrice = parseFloat(formData.packPrice) || 0;
    const additionalCharges = parseFloat(formData.additionalCharges) || 0;
    const discount = parseFloat(formData.discount) || 0;
    return Math.max(0, packPrice + additionalCharges - discount);
  };

  const calculateRemaining = () => {
    const total = calculateTotal();
    const paid = parseFloat(formData.paidAmount) || 0;
    return Math.max(0, total - paid);
  };

  const handleGenerateContract = async () => {
    if (!formData.customerName || !formData.date) {
      if (showNotification) {
        showNotification('warning', 'معلومات ناقصة', 'يرجى ملء اسم العميل وتاريخ الحجز أولاً');
      } else {
        alert('يرجى ملء اسم العميل وتاريخ الحجز أولاً');
      }
      return;
    }
    
    console.log('=== OPENING CONTRACT MODAL ===');
    
    if (editingReservation) {
      // For editing reservations: save and open contract without closing modal
      console.log('Editing reservation - saving before contract...');
      
      try {
        // Prepare the data for saving
        const reservationData = {
          customerName: formData.customerName,
          customerPhone: formData.customerPhone,
          customerEmail: formData.customerEmail,
          location: formData.location,
          groomName: formData.groomName,
          brideName: formData.brideName,
          hallName: formData.hallName,
          date: formData.date,
          period: formData.period,
          pack: formData.pack,
          typePhotographie: formData.typePhotographie,
          teamPreference: formData.teamPreference,
          assignedEmployers: formData.assignedEmployer 
            ? formData.assignedEmployer.split(',').filter(id => id.trim())
            : [],
          notes: formData.notes,
          additionalItems: formData.additionalItems || [],
          invoice: {
            packPrice: parseFloat(formData.packPrice) || 0,
            additionalCharges: parseFloat(formData.additionalCharges) || 0,
            discount: parseFloat(formData.discount) || 0,
            totalPrice: 0, // Will be calculated by backend
            paidAmount: parseFloat(formData.paidAmount) || 0,
            remainingAmount: 0 // Will be calculated by backend
          }
        };
        
        // Use onSaveOnly if available, otherwise fall back to direct API call
        if (onSaveOnly) {
          await onSaveOnly(reservationData);
        } else {
          // Direct API call as fallback
          const token = localStorage.getItem('token');
          const headers = {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` })
          };
          
          const response = await fetch(`https://dmtart.pro/konica/api/reservations/${(editingReservation as any)._id}`, {
            method: 'PUT',
            headers,
            body: JSON.stringify(reservationData),
          });
          
          if (!response.ok) {
            throw new Error('Failed to save reservation');
          }
          
          // Check what the API returns after saving
          const updatedReservation = await response.json();

          // Update the form data with the response from backend
          onFormDataChange({
            ...formData,
            location: updatedReservation.location || '',
            groomName: updatedReservation.groomName || '',
            brideName: updatedReservation.brideName || '',
            hallName: updatedReservation.hallName || ''
          });
        }
        
        // Show success message and open contract modal
        if (showNotification) {
          showNotification('success', 'تم تحديث الحجز', 'تم تحديث الحجز بنجاح. جاري فتح نافذة العقد...');
        }
        
        // Open contract modal after notification disappears
        setTimeout(() => {
          console.log('Save completed, opening contract modal');
          setShowContractModal(true);
        }, 800);
        
      } catch (error) {
        console.error('Error saving reservation:', error);
        if (showNotification) {
          showNotification('error', 'خطأ في الحفظ', 'حدث خطأ أثناء حفظ الحجز. يرجى المحاولة مرة أخرى.');
        } else {
          alert('حدث خطأ أثناء حفظ الحجز. يرجى المحاولة مرة أخرى.');
        }
      }
    } else {
      // For new reservations: require save first
      if (showNotification) {
        showNotification('info', 'مطلوب حفظ الحجز', 'يجب حفظ الحجز أولاً قبل إنشاء العقد. الرجاء النقر على "إنشاء الحجز" أولاً.');
      } else {
        alert('يجب حفظ الحجز أولاً قبل إنشاء العقد. الرجاء النقر على "إنشاء الحجز" أولاً.');
      }
    }
  };

  const handleContractGeneration = async (options: ContractOptions) => {
    setContractLoading(true);
    try {
      // Prepare reservation data for contract
      const reservationData = {
        customerName: formData.customerName,
        customerPhone: formData.customerPhone,
        customerEmail: formData.customerEmail,
        date: formData.date,
        period: formData.period,
        reservationType: formData.reservationType as 'single' | 'multi_day' | undefined,
        multiDayPeriods: formData.multiDayPeriods as Array<{
          startDate: string;
          endDate: string;
          startPeriod: 'morning' | 'evening';
          endPeriod: 'morning' | 'evening';
          description: string;
        }> | undefined,
        pack: packs.find(p => p._id === formData.pack),
        typePhotographie: eventTypes.find(t => t._id === formData.typePhotographie),
        teamPreference: formData.teamPreference,
        notes: formData.notes,
        location: formData.location,
        groomName: formData.groomName,
        brideName: formData.brideName,
        hallName: formData.hallName,
        additionalItems: formData.additionalItems || [],
        invoice: {
          packPrice: parseFloat(formData.packPrice) || 0,
          additionalCharges: parseFloat(formData.additionalCharges) || 0,
          discount: parseFloat(formData.discount) || 0,
          totalPrice: calculateTotal(),
          paidAmount: parseFloat(formData.paidAmount) || 0,
          remainingAmount: calculateRemaining()
        }
      };
      
      console.log('Final reservationData for contract:', reservationData);
      console.log('Calling generateHTMLContractPDF...');
      await generateHTMLContractPDF(reservationData, options);
      console.log('PDF generated successfully!');
      setContractGenerated(true);
      // Don't close the modal automatically - let user close it manually
    } catch (error) {
      console.error('Error generating contract:', error);
      alert('حدث خطأ أثناء إنشاء العقد. يرجى المحاولة مرة أخرى.');
    } finally {
      console.log('Setting contractLoading to false');
      setContractLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xl z-[99999999] flex items-center justify-center p-2 sm:p-4 animate-fade-in" onClick={(e) => {
      // Don't close if contract modal is open
      if (!showContractModal) {
        onClose();
      }
    }}>
      <div className={`bg-gray-800/40 backdrop-blur-2xl rounded-2xl sm:rounded-3xl p-4 sm:p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl ${showContractModal ? '' : 'transform transition-all duration-300 scale-100 animate-slide-up'} relative ${showContractModal ? 'z-[99999998]' : 'z-[100000000]'} border border-white/20 custom-scrollbar shadow-black/20`} onClick={(e) => e.stopPropagation()}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 gap-4">
          <h3 className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            {editingReservation ? 'تعديل الحجز' : 'إضافة حجز جديد'}
          </h3>
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white/80 transition-colors duration-200 hover:bg-white/10 p-2 rounded-xl"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <form onSubmit={onSubmit} className="space-y-6">
          {/* Customer Information */}
          <div className="bg-gray-900/30 backdrop-blur-lg rounded-xl sm:rounded-2xl p-3 sm:p-6 border border-white/20 shadow-black/10">
            <h4 className="text-base sm:text-lg font-semibold text-white mb-3 sm:mb-4 flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
              معلومات العميل
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-white/80 mb-1 sm:mb-2">
                  اسم العميل *
                </label>
                <input
                  type="text"
                  required
                  value={formData.customerName}
                  onChange={(e) => handleChange('customerName', e.target.value)}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-gray-800/50 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-200 text-white placeholder-white/40 text-sm sm:text-base"
                  placeholder="أدخل اسم العميل"
                />
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-white/80 mb-1 sm:mb-2">
                  رقم الهاتف *
                </label>
                <input
                  type="tel"
                  required
                  value={formData.customerPhone}
                  onChange={(e) => handleChange('customerPhone', e.target.value)}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-gray-800/50 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-200 text-white placeholder-white/40 text-sm sm:text-base"
                  placeholder="أدخل رقم الهاتف"
                />
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-white/80 mb-1 sm:mb-2">
                  البريد الإلكتروني
                </label>
                <input
                  type="email"
                  value={formData.customerEmail}
                  onChange={(e) => handleChange('customerEmail', e.target.value)}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-gray-800/50 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-200 text-white placeholder-white/40 text-sm sm:text-base"
                  placeholder="أدخل البريد الإلكتروني (اختياري)"
                />
              </div>
            </div>
          </div>

          {/* Wedding Information */}
          <div className="bg-gray-900/30 backdrop-blur-lg rounded-xl sm:rounded-2xl p-3 sm:p-6 border border-white/20 shadow-black/10">
            <h4 className="text-base sm:text-lg font-semibold text-white mb-3 sm:mb-4 flex items-center gap-2">
              <span className="w-2 h-2 bg-pink-500 rounded-full animate-pulse"></span>
              معلومات الزفاف
            </h4>
            {editingReservation && (
              <p className="text-xs text-white/60 mb-4">
                أضف معلومات الزفاف (اختياري) - سيتم حفظها عند تحديث الحجز
              </p>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-white/80 mb-1 sm:mb-2">
                  الموقع
                </label>
                <input
                  type="text"
                  value={formData.location || ''}
                  onChange={(e) => handleChange('location', e.target.value)}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-gray-800/50 border border-pink-500/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/50 focus:border-pink-500/50 transition-all duration-200 text-white placeholder-white/40 text-sm sm:text-base"
                  placeholder="أدخل الموقع"
                />
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-white/80 mb-1 sm:mb-2">
                  اسم الزوج
                </label>
                <input
                  type="text"
                  value={formData.groomName || ''}
                  onChange={(e) => handleChange('groomName', e.target.value)}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-gray-800/50 border border-pink-500/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/50 focus:border-pink-500/50 transition-all duration-200 text-white placeholder-white/40 text-sm sm:text-base"
                  placeholder="أدخل اسم الزوج"
                />
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-white/80 mb-1 sm:mb-2">
                  اسم العروس
                </label>
                <input
                  type="text"
                  value={formData.brideName || ''}
                  onChange={(e) => handleChange('brideName', e.target.value)}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-gray-800/50 border border-pink-500/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/50 focus:border-pink-500/50 transition-all duration-200 text-white placeholder-white/40 text-sm sm:text-base"
                  placeholder="أدخل اسم العروس"
                />
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-white/80 mb-1 sm:mb-2">
                  قاعة الحفلات
                </label>
                <input
                  type="text"
                  value={formData.hallName || ''}
                  onChange={(e) => handleChange('hallName', e.target.value)}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-gray-800/50 border border-pink-500/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/50 focus:border-pink-500/50 transition-all duration-200 text-white placeholder-white/40 text-sm sm:text-base"
                  placeholder="أدخل اسم قاعة الحفلات"
                />
              </div>
            </div>
          </div>

          {/* Reservation Details */}
          <div className="bg-gray-900/30 backdrop-blur-lg rounded-xl sm:rounded-2xl p-3 sm:p-6 border border-white/20 shadow-black/10">
            <h4 className="text-lg sm:text-xl font-bold text-white mb-4 sm:mb-6">
              تفاصيل الحجز
            </h4>
            
            {/* Reservation Type Selection */}
            <div className="mb-4">
              <label className="block text-xs sm:text-sm font-semibold text-white/80 mb-2">
                نوع الحجز *
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => handleChange('reservationType', 'single')}
                  className={`p-3 rounded-lg border-2 transition-all duration-200 ${
                    formData.reservationType === 'single'
                      ? 'border-blue-500 bg-blue-500/20 text-blue-300'
                      : 'border-gray-600 text-gray-400 hover:border-gray-500'
                  }`}
                >
                  <div className="font-medium text-sm">حجز يوم واحد</div>
                  <div className="text-xs opacity-75">لحفلات يوم واحد فقط</div>
                </button>
                <button
                  type="button"
                  onClick={() => handleChange('reservationType', 'multi_day')}
                  className={`p-3 rounded-lg border-2 transition-all duration-200 ${
                    formData.reservationType === 'multi_day'
                      ? 'border-blue-500 bg-blue-500/20 text-blue-300'
                      : 'border-gray-600 text-gray-400 hover:border-gray-500'
                  }`}
                >
                  <div className="font-medium text-sm">حجز متعدد الأيام</div>
                  <div className="text-xs opacity-75">لفترات متعددة</div>
                </button>
              </div>
            </div>

            {/* Date/Period Selection based on type */}
            {formData.reservationType === 'single' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-white/80 mb-1 sm:mb-2">
                    تاريخ الحجز *
                  </label>
                  <DatePicker
                    selected={formData.date ? new Date(formData.date) : null}
                    onChange={(date: Date | null) => {
                      if (date) {
                        // Check if date is valid (not NaN)
                        if (isNaN(date.getTime())) {
                          return; // Invalid date, don't update
                        }
                        
                        // Check if year is reasonable (between 1900 and 2100)
                        const year = date.getFullYear();
                        if (year < 1900 || year > 2100) {
                          return; // Invalid year, don't update
                        }
                        
                        const dateString = date.toISOString().split('T')[0];
                        handleChange('date', dateString);
                      }
                    }}
                    dateFormat="dd/MM/yyyy"
                    placeholderText=""
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-gray-800/50 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-200 text-white placeholder-white/40 text-sm sm:text-base"
                    required
                    showYearDropdown
                    scrollableYearDropdown
                    yearDropdownItemNumber={100}
                    minDate={new Date(1900, 0, 1)}
                    maxDate={new Date(2100, 11, 31)}
                  />
                <p className="text-xs text-white/40 mt-1">Format: DD/MM/YYYY (Valid dates only)</p>
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-white/80 mb-1 sm:mb-2">
                  الفترة *
                </label>
                <select
                  required
                  value={formData.period}
                  onChange={(e) => handleChange('period', e.target.value)}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-gray-800/50 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-200 text-white text-sm sm:text-base"
                >
                  <option value="">اختر الفترة</option>
                  <option value="morning">صباح</option>
                  <option value="evening">مساء</option>
                </select>
              </div>
              </div>
            ) : (
              <div>
                <MultiDayPeriodsSelector
                  periods={typeof formData.multiDayPeriods === 'string' ? JSON.parse(formData.multiDayPeriods || '[]') : (formData.multiDayPeriods || [])}
                  onChange={(periods) => handleChange('multiDayPeriods', periods)}
                  error=""
                />
              </div>
            )}
              
          {/* Availability Check Section */}
          <div className="mt-4 p-4 bg-gray-900/30 backdrop-blur-lg rounded-xl border border-white/20">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-white font-semibold flex items-center gap-2">
                <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                تحقق من توفر التاريخ
              </h4>
              <button
                type="button"
                onClick={checkAvailability}
                disabled={checkingAvailability}
                className="bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-400 px-4 py-2 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium border border-yellow-500/30"
              >
                {checkingAvailability ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    جاري التحقق...
                  </span>
                ) : (
                  'تحقق من التوفر'
                )}
              </button>
            </div>
            
            {availabilityResult && (
              <div className={`p-3 rounded-lg text-sm ${
                availabilityResult.available 
                  ? 'bg-green-500/20 border border-green-500/30 text-green-400' 
                  : 'bg-red-500/20 border border-red-500/30 text-red-400'
              }`}>
                <div className="flex items-start gap-2">
                  <span className="text-lg">
                    {availabilityResult.available ? '✅' : '❌'}
                  </span>
                  <div>
                    <p className="font-medium">
                      {availabilityResult.available ? 'التاريخ متاح' : 'التاريخ غير متاح'}
                    </p>
                    <p className="text-xs mt-1 opacity-80">
                      {availabilityResult.message}
                    </p>
                    {availabilityResult.conflicts && availabilityResult.conflicts.length > 0 && (
                      <div className="mt-2 text-xs">
                        <p className="font-medium mb-1">التعارضات:</p>
                        <ul className="space-y-1">
                          {availabilityResult.conflicts.map((conflict, index) => (
                            <li key={index} className="opacity-80">
                              • {conflict.message}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
              
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-white mb-1 sm:mb-2" style={{ color: 'white' }}>
                  الباقة *
                </label>
                <select
                  required
                  value={formData.pack || ''}
                  onChange={(e) => {
                    const packId = e.target.value;
                    const selectedPack = packs.find(p => p._id === packId);
                    
                    // Update both pack and packPrice in a single call
                    const updates: Record<string, string> = {
                      pack: packId
                    };
                    
                    if (selectedPack) {
                      updates.packPrice = selectedPack.price.toString();
                    }
                    
                    handleMultipleChanges(updates);
                  }}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-200 text-white"
                >
                  <option value="">اختر الباقة</option>
                  {packs && packs.length > 0 ? (
                    packs.map((pack) => (
                      <option key={pack._id} value={pack._id.toString()}>
                        {pack.name} - DA {pack.price}
                      </option>
                    ))
                  ) : (
                    <option value="" disabled>لا توجد باقات متاحة</option>
                  )}
                </select>
                {(!packs || packs.length === 0) && (
                  <p className="text-xs text-red-400 mt-1">
                    لا توجد باقات متاحة. الرجاء إضافة باقات أولاً.
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-white mb-1 sm:mb-2" style={{ color: 'white' }}>
                  نوع التصوير *
                </label>
                <select
                  required
                  value={formData.typePhotographie}
                  onChange={(e) => handleChange('typePhotographie', e.target.value)}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-200 text-white"
                >
                  <option value="">اختر نوع التصوير</option>
                  {eventTypes && eventTypes.length > 0 ? (
                    eventTypes.map((type) => (
                      <option key={type._id} value={type._id}>
                        {type.name}
                      </option>
                    ))
                  ) : (
                    <option value="" disabled>لا توجد أنواع تصوير متاحة</option>
                  )}
                </select>
                {(!eventTypes || eventTypes.length === 0) && (
                  <p className="text-xs text-red-400 mt-1">
                    لا توجد أنواع تصوير متاحة. الرجاء إضافة أنواع التصوير أولاً.
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-white/80 mb-1 sm:mb-2">
                  تفضيل الفريق *
                </label>
                <select
                  required
                  value={formData.teamPreference}
                  onChange={(e) => handleChange('teamPreference', e.target.value)}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-200 text-white"
                >
                  <option value="">اختر تفضيل الفريق</option>
                  <option value="females">فريق نسائي</option>
                  <option value="males">فريق رجالي</option>
                  <option value="any">لا يهم</option>
                </select>
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-white/80 mb-1 sm:mb-2">
                  الموظفين المسؤولين
                </label>
                <div className="max-h-40 overflow-y-auto border border-white/20 rounded-xl p-4 bg-gradient-to-br from-gray-800/50 to-gray-900/50 shadow-inner">
                  {users.filter((user) => user.role === 'employer').length === 0 ? (
                    <div className="text-center py-4">
                      <svg className="w-8 h-8 mx-auto  mb-2 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      <p className="text-sm text-white/40">لا يوجد موظفين متاحين</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {users.filter((user) => user.role === 'employer').map((user) => (
                        <label key={user._id} className="flex  items-center space-x-3 space-x-reverse cursor-pointer group">
                          <div className="relative mx-2">
                            <input
                              type="checkbox"
                              checked={formData.assignedEmployer ? formData.assignedEmployer.split(',').map(id => id.trim()).includes(user._id) : false}
                              onChange={(e) => {
                                const currentEmployers = formData.assignedEmployer ? formData.assignedEmployer.split(',').map(id => id.trim()) : [];
                                if (e.target.checked) {
                                  currentEmployers.push(user._id);
                                } else {
                                  const index = currentEmployers.indexOf(user._id);
                                  if (index > -1) {
                                    currentEmployers.splice(index, 1);
                                  }
                                }
                                handleChange('assignedEmployer', currentEmployers.join(','));
                              }}
                              className="sr-only peer"
                            />
                            <div className="w-5 h-5 bg-gray-700 border-2 border-white/30 rounded-md transition-all duration-200 peer-checked:border-blue-500 peer-checked:bg-blue-500 group-hover:border-white/40">
                              <svg className="w-3 h-3 text-white mx-auto mt-0.5 opacity-0 peer-checked:opacity-100 transition-opacity duration-200" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            </div>
                          </div>
                          <div className="flex-1">
                            <span className="text-sm font-medium text-white/80 group-hover:text-white transition-colors duration-200">
                              {user.fullName || user.username}
                            </span>
                            <div className="text-xs text-white/40">
                              موظف
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
                {formData.assignedEmployer && (
                  <div className="mt-3 flex items-center space-x-2 space-x-reverse">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <p className="text-sm text-green-400 font-medium">
                      تم اختيار {formData.assignedEmployer.split(',').length} موظفين
                    </p>
                  </div>
                )}
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-xs sm:text-sm font-semibold text-white/80 mb-1 sm:mb-2">
                ملاحظات
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => handleChange('notes', e.target.value)}
                className="w-full px-4 py-3 bg-gray-800/50 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-200 resize-none text-white placeholder-white/40"
                placeholder="أدخل أي ملاحظات إضافية"
                rows={3}
              />
            </div>

            {/* Additional Services Section */}
            {extraServices.length > 0 && (
              <div className="mt-6">
                <label className="block text-xs sm:text-sm font-semibold text-white/80 mb-3">
                  🎨 الخدمات الإضافية
                </label>
                <div className="space-y-3">
                  {extraServices.map((service) => {
                    const isSelected = additionalItems.some(item => {
                      // Check for serviceId (new items) or _id (saved items) or name matching
                      return item.serviceId === service._id || 
                             item._id === service._id || 
                             item._id?.endsWith(service._id) ||
                             item.name === service.name;
                    });
                    return (
                      <div
                        key={service._id}
                        className={`p-3 rounded-xl border cursor-pointer transition-all duration-200 ${
                          isSelected
                            ? 'bg-blue-500/20 border-blue-500/50'
                            : 'bg-gray-800/50 border-white/20 hover:bg-gray-800/70'
                        }`}
                        onClick={() => handleServiceToggle(service)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3 space-x-reverse">
                            <div
                              className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                                isSelected
                                  ? 'bg-blue-500 border-blue-500'
                                  : 'border-gray-400'
                              }`}
                            >
                              {isSelected && (
                                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path
                                    fillRule="evenodd"
                                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                              )}
                            </div>
                            <div>
                              <p className="text-white font-medium text-sm">{service.name}</p>
                              <p className="text-white/60 text-xs">{service.description}</p>
                            </div>
                          </div>
                          <div className="text-left">
                            <p className="text-blue-400 font-semibold text-sm">{service.price} DA</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                {/* Selected Services Summary */}
                {additionalItems.length > 0 && (
                  <div className="mt-4 p-3 bg-gray-900/50 rounded-xl border border-white/10">
                    <p className="text-white/80 font-medium text-sm mb-2">الخدمات المختارة:</p>
                    <div className="space-y-1">
                      {additionalItems.map((item, index) => (
                        <div key={index} className="flex justify-between items-center text-xs">
                          <span className="text-white/70">{item.name}</span>
                          <span className="text-blue-400 font-medium">{item.price} DA</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-2 pt-2 border-t border-white/10 flex justify-between items-center">
                      <span className="text-white font-medium text-sm">إجمالي الإضافات:</span>
                      <span className="text-blue-400 font-bold">
                        {additionalItems.reduce((total, item) => total + (item.price * item.quantity), 0)} DA
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

          {/* Financial Information */}
          <div className="bg-gray-900/30 backdrop-blur-lg rounded-xl sm:rounded-2xl p-3 sm:p-6 border border-white/20 shadow-black/10">
            <h4 className="text-base sm:text-lg font-semibold text-white mb-3 sm:mb-4 flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full"></span>
              المعلومات المالية
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-white mb-1 sm:mb-2" style={{ color: 'white' }}>
                  سعر الباقة *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={formData.packPrice}
                  onChange={(e) => handleChange('packPrice', e.target.value)}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-200 text-white placeholder-white/40"
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-white/80 mb-1 sm:mb-2">
                  رسوم إضافية
                  <span className="text-xs text-blue-400 mr-2">(تُحسب تلقائياً من الخدمات)</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.additionalCharges}
                  readOnly
                  className="w-full px-4 py-3 bg-gray-700/50 border border-blue-500/30 rounded-xl text-blue-400 font-medium cursor-not-allowed"
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-white/80 mb-1 sm:mb-2">
                  الخصم
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.discount}
                  onChange={(e) => handleChange('discount', e.target.value)}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-200 text-white placeholder-white/40"
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-white/80 mb-1 sm:mb-2">
                  المبلغ المدفوع
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.paidAmount}
                  onChange={(e) => handleChange('paidAmount', e.target.value)}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-200 text-white placeholder-white/40"
                  placeholder="0.00"
                />
              </div>
            </div>
            
            {/* Summary */}
            <div className="mt-4 p-3 sm:p-4 bg-blue-900/20 backdrop-blur-lg rounded-xl border border-blue-500/30 shadow-black/10">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-white">الإجمالي:</span>
                <span className="text-xl font-bold text-blue-400">DA {calculateTotal().toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center mt-2">
                <span className="text-sm text-white/60">المبلغ المتبقي:</span>
                <span className="text-lg font-semibold text-orange-400">DA {calculateRemaining().toFixed(2)}</span>
              </div>
            </div>
          </div>
          
                    
          <div className="flex gap-3 pt-4 sm:pt-6">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-white py-2 sm:py-3 px-3 sm:px-6 rounded-xl hover:from-blue-600 hover:via-purple-600 hover:to-pink-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] hover:shadow-xl shadow-lg font-semibold relative overflow-hidden group text-sm sm:text-base"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
              <span className="relative z-10">
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    {editingReservation ? 'جاري التحديث...' : 'جاري الحفظ...'}
                  </span>
                ) : (
                  editingReservation ? 'تحديث الحجز' : 'إنشاء الحجز'
                )}
              </span>
            </button>
            <button
              type="button"
              onClick={handleGenerateContract}
              // Temporarily always enabled for testing
              // disabled={!formData.customerName || !formData.date}
              className="flex-1 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 text-white py-2 sm:py-3 px-3 sm:px-6 rounded-xl hover:from-green-600 hover:via-emerald-600 hover:to-teal-600 transition-all duration-300 transform hover:scale-[1.02] hover:shadow-xl shadow-lg font-semibold relative overflow-hidden group text-sm sm:text-base"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
              <span className="relative z-10">📄 إنشاء عقد</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-700/50 text-white/80 py-2 sm:py-3 px-3 sm:px-6 rounded-xl hover:bg-gray-600/50 hover:text-white transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg font-semibold border border-white/10 backdrop-blur-sm text-sm sm:text-base"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>

      {/* Contract Modal */}
      <ContractModal
        show={showContractModal}
        onClose={() => {
          console.log('Closing contract modal');
          setShowContractModal(false);
          setContractGenerated(false); // Reset the success state
        }}
        onGenerateContract={handleContractGeneration}
        loading={contractLoading}
        contractGenerated={contractGenerated}
        reservationData={{
          customerName: formData.customerName,
          customerPhone: formData.customerPhone,
          customerEmail: formData.customerEmail,
          date: formData.date,
          period: formData.period,
          reservationType: formData.reservationType,
          multiDayPeriods: formData.multiDayPeriods,
          pack: packs.find(p => p._id === formData.pack),
          typePhotographie: eventTypes.find(t => t._id === formData.typePhotographie),
          teamPreference: formData.teamPreference,
          notes: formData.notes,
          invoice: {
            packPrice: parseFloat(formData.packPrice) || 0,
            additionalCharges: parseFloat(formData.additionalCharges) || 0,
            discount: parseFloat(formData.discount) || 0,
            totalPrice: calculateTotal(),
            paidAmount: parseFloat(formData.paidAmount) || 0,
            remainingAmount: calculateRemaining()
          }
        }}
      />
    </div>
  );
};

// Separate notification component that uses portal
const NotificationPortal: React.FC<{ notification: any; setNotification: any }> = ({ notification, setNotification }) => {
  if (!notification.show) return null;
  
  return (
    <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-[9999999999]">
      <div className={`px-6 py-4 rounded-lg shadow-lg text-white ${
        notification.type === 'success' ? 'bg-green-500' :
        notification.type === 'error' ? 'bg-red-500' :
        notification.type === 'warning' ? 'bg-yellow-500' :
        'bg-blue-500'
      }`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-bold">{notification.title}</p>
            <p className="text-sm">{notification.message}</p>
          </div>
          <button
            onClick={() => setNotification((prev: any) => ({ ...prev, show: false }))}
            className="ml-4 text-white/80 hover:text-white"
          >
            ×
          </button>
        </div>
      </div>
    </div>
  );
};

// Wrapper component that renders both modal and notification
const ReservationFormModalWithNotification: React.FC<ReservationFormModalProps> = (props) => {
  const [notification, setNotification] = useState<{
    show: boolean;
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message: string;
  }>({
    show: false,
    type: 'info',
    title: '',
    message: ''
  });
  
  // Create the showNotification function
  const showNotification = (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => {
    setNotification({ show: true, type, title, message });
    setTimeout(() => {
      setNotification((prev: any) => ({ ...prev, show: false }));
    }, 2000);
  };
  
  return (
    <>
      <ReservationFormModal {...props} showNotification={showNotification} />
      <NotificationPortal notification={notification} setNotification={setNotification} />
    </>
  );
};

export default ReservationFormModalWithNotification;
