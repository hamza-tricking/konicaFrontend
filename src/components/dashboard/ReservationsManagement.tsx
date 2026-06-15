'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import ContractModal, { ContractOptions } from './ContractModal';
import { generateHTMLContractPDF } from '@/utils/htmlContractGenerator';
import LoadingSpinner from '../LoadingSpinner';

interface ReservationsManagementProps {
  initialReservations?: any[];
  token?: string;
  onNotification?: (notification: {
    show: boolean;
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message: string;
    onConfirm?: () => void;
  }) => void;
  onEditReservation?: (reservation: any) => void;
  onAddReservation?: () => void;
}

const ReservationsManagement: React.FC<ReservationsManagementProps> = ({ 
  initialReservations = [],
  token,
  onNotification,
  onEditReservation,
  onAddReservation
}) => {
  const [reservations, setReservations] = useState<any[]>(initialReservations);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showContractModal, setShowContractModal] = useState(false);
  const [contractLoading, setContractLoading] = useState(false);
  const [contractGenerated, setContractGenerated] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState<any>(null);
  const [showPastReservationsWarning, setShowPastReservationsWarning] = useState(false);
  const [updatingPastReservations, setUpdatingPastReservations] = useState(false);

  // Update internal reservations when initialReservations prop changes
  useEffect(() => {
    if (initialReservations.length > 0) {
      setReservations(initialReservations);
    }
  }, [initialReservations]);

  // Load reservations from API
  const loadReservations = async () => {
    try {
      setLoading(true);
      const headers = {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
      };
      const response = await fetch('https://dmtart.pro/konica/api/reservations', { headers });
      if (response.ok) {
        const data = await response.json();
        setReservations(data);
      }
    } catch (error) {
      console.error('Error loading reservations:', error);
    } finally {
      setLoading(false);
    }
  };

  // Initialize reservations on component mount
  useEffect(() => {
    loadReservations();
  }, []);

  // Body scroll lock for warning modal
  useEffect(() => {
    if (showPastReservationsWarning) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [showPastReservationsWarning]);

  const handleStatusChange = async (reservationId: string, newStatus: string) => {
    try {
      setLoading(true);
      
      // Find the reservation to get its current data
      const reservation = reservations.find(r => r._id === reservationId);
      if (!reservation) return;
      
      // Prepare update data
      const updateData: any = { status: newStatus };
      
      // If status is being changed to "completed" (English or Arabic), mark payment as fully paid
      if (newStatus === 'completed' || newStatus === 'مكتمل') {
        updateData.invoice = {
          ...reservation.invoice,
          paidAmount: reservation.invoice.totalPrice,
          remainingAmount: 0
        };
      }
      
      const response = await fetch(`https://dmtart.pro/konica/api/reservations/${reservationId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` })
        },
        body: JSON.stringify(updateData),
      });

      if (response.ok) {
        const updatedReservation = await response.json();
        setReservations(reservations.map(r => r._id === reservationId ? updatedReservation : r));
        
        if (onNotification) {
          onNotification({
            show: true,
            type: 'success',
            title: 'تم تحديث الحالة',
            message: `تم تحديث حالة الحجز إلى "${getStatusText(newStatus)}"${(newStatus === 'completed' || newStatus === 'مكتمل') ? ' وتم تسديد المبلغ بالكامل' : ''}.`
          });
        }
      } else {
        if (onNotification) {
          onNotification({
            show: true,
            type: 'error',
            title: 'خطأء في التحديث',
            message: 'حدث خطأ ما أثناء تحديث حالة الحجز. يرجى المحاولة مرة أخرى.'
          });
        }
      }
    } catch (error) {
      console.error('Error updating reservation status:', error);
      if (onNotification) {
        onNotification({
          show: true,
          type: 'error',
          title: 'خطأء في الاتصال',
          message: 'حدث خطأ في الاتصال بالخادم. يرجى التحقق من اتصال الإنترنت والمحاولة مرة أخرى.'
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    const reservationToDelete = reservations.find(r => r._id === id);
    
    onNotification?.({
      show: true,
      type: 'warning',
      title: 'تأكيد الحذف',
      message: `هل أنت متأكد من حذف حجز "${reservationToDelete?.customerName}"؟ لا يمكن التراجع عن هذا الإجراء.`,
      onConfirm: async () => {
        try {
          const response = await fetch(`https://dmtart.pro/konica/api/reservations/${id}`, {
            method: 'DELETE',
            headers: {
              ...(token && { 'Authorization': `Bearer ${token}` })
            }
          });

          if (response.ok) {
            setReservations(reservations.filter(r => r._id !== id));
            onNotification?.({
              show: true,
              type: 'success',
              title: 'تم حذف الحجز',
              message: `تم حذف حجز "${reservationToDelete?.customerName}" من النظام بنجاح.`
            });
          } else {
            onNotification?.({
              show: true,
              type: 'error',
              title: 'خطأء في الحذف',
              message: 'حدث خطأ ما أثناء حذف الحجز. يرجى المحاولة مرة أخرى.'
            });
          }
        } catch (error) {
          onNotification?.({
            show: true,
            type: 'error',
            title: 'خطأء في الاتصال',
            message: 'حدث خطأ في الاتصال بالخادم. يرجى التحقق من اتصال الإنترنت والمحاولة مرة أخرى.'
          });
        }
      }
    });
  };

  // Contract generation handler
  const handleGenerateContract = (reservation: any) => {
    setSelectedReservation(reservation);
    setShowContractModal(true);
  };

  const handleContractGeneration = async (options: ContractOptions) => {
    if (!selectedReservation) return;
    
    setContractLoading(true);
    try {
      const r = selectedReservation;
      const reservationData = {
        customerName: r.customerName,
        customerPhone: r.customerPhone,
        customerEmail: r.customerEmail,
        date: r.date,
        period: r.period,
        reservationType: r.reservationType as 'single' | 'multi_day' | undefined,
        multiDayPeriods: r.multiDayPeriods as Array<{
          date: string;
          period: 'morning' | 'evening';
          description: string;
        }> | undefined,
        pack: r.pack,
        typePhotographie: r.typePhotographie,
        teamPreference: r.teamPreference,
        notes: r.notes,
        location: r.location,
        groomName: r.groomName,
        brideName: r.brideName,
        hallName: r.hallName,
        additionalItems: r.additionalItems || [],
        manualCharges: r.manualCharges || [],
        invoice: {
          packPrice: r.invoice?.packPrice || 0,
          additionalCharges: r.invoice?.additionalCharges || 0,
          discount: r.invoice?.discount || 0,
          totalPrice: r.invoice?.totalPrice || 0,
          paidAmount: r.invoice?.paidAmount || 0,
          remainingAmount: r.invoice?.remainingAmount || 0,
        },
      };

      await generateHTMLContractPDF(reservationData, options);
      setContractGenerated(true);
      onNotification?.({
        show: true,
        type: 'success',
        title: 'تم إنشاء العقد',
        message: `تم إنشاء عقد PDF للعميل "${r.customerName}" بنجاح.`
      });
    } catch (error) {
      console.error('Error generating contract:', error);
      onNotification?.({
        show: true,
        type: 'error',
        title: 'خطأء في إنشاء العقد',
        message: 'حدث خطأ ما أثناء إنشاء العقد. يرجى المحاولة مرة أخرى.'
      });
    } finally {
      setContractLoading(false);
    }
  };

  const handleMarkPastReservationsCompleted = async () => {
    setUpdatingPastReservations(true);
    try {
      const response = await fetch('https://dmtart.pro/konica/api/reservations/mark-past-completed', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` })
        }
      });

      if (response.ok) {
        const result = await response.json();
        
        // Reload reservations to get updated data
        await loadReservations();
        
        onNotification?.({
          show: true,
          type: 'success',
          title: 'تم تحديث الحجوزات بنجاح',
          message: `تم تغيير حالة ${result.updatedCount} حجز من الماضي إلى "مكتمل".`
        });
        setShowPastReservationsWarning(false);
      } else {
        const errorData = await response.json();
        onNotification?.({
          show: true,
          type: 'error',
          title: 'خطأء في التحديث',
          message: errorData.message || 'حدث خطأ ما أثناء تحديث الحجوزات. يرجى المحاولة مرة أخرى.'
        });
      }
    } catch (error) {
      console.error('Error marking past reservations as completed:', error);
      onNotification?.({
        show: true,
        type: 'error',
        title: 'خطأء في الاتصال',
        message: 'حدث خطأ في الاتصال بالخادم. يرجى التحقق من اتصال الإنترنت والمحاولة مرة أخرى.'
      });
    } finally {
      setUpdatingPastReservations(false);
    }
  };

  // Helper to get the effective date for sorting/filtering (handles multi-day)
  const getReservationSortDate = (reservation: any): Date => {
    if (reservation.reservationType === 'multi_day' && reservation.multiDayPeriods?.length > 0) {
      return new Date(reservation.multiDayPeriods[0].date);
    }
    return new Date(reservation.date);
  };

  // Filter reservations
  const filteredReservations = reservations
    .filter(reservation => {
      const reservationDate = getReservationSortDate(reservation).setHours(0, 0, 0, 0);
      const matchesStatus = filterStatus === 'all' || reservation.status === filterStatus || (filterStatus === 'past' && reservationDate < new Date().setHours(0, 0, 0, 0));
      const matchesSearch = searchTerm === '' || 
        reservation.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        reservation.customerPhone.includes(searchTerm) ||
        (reservation.customerEmail && reservation.customerEmail.toLowerCase().includes(searchTerm.toLowerCase()));
      
      return matchesStatus && matchesSearch;
    })
    .sort((a, b) => {
      const now = new Date().setHours(0, 0, 0, 0);
      const dateA = getReservationSortDate(a).getTime();
      const dateB = getReservationSortDate(b).getTime();
      const aIsPast = dateA < now;
      const bIsPast = dateB < now;

      if (aIsPast !== bIsPast) return aIsPast ? 1 : -1;
      return aIsPast ? dateB - dateA : dateA - dateB;
    });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const formatPrice = (price: number) => {
    return `DA ${price.toLocaleString('en-US')}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500/20 text-yellow-300';
      case 'confirmed': return 'bg-blue-500/20 text-blue-300';
      case 'completed': return 'bg-green-500/20 text-green-300';
      case 'cancelled': return 'bg-red-500/20 text-red-300';
      default: return 'bg-gray-500/20 text-gray-300';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'في الانتظار';
      case 'confirmed': return 'مؤكد';
      case 'completed': return 'مكتمل';
      case 'cancelled': return 'ملغي';
      default: return status;
    }
  };

  const getPeriodText = (period: string) => {
    return period === 'morning' ? 'صباح' : 'مساء';
  };

  const getTeamText = (team: string) => {
    switch (team) {
      case 'females': return 'فريق نسائي';
      case 'males': return 'فريق رجالي';
      case 'any': return 'لا يهم';
      default: return team;
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 gap-4">
        <h2 className="text-xl sm:text-2xl font-bold text-white">🗂️ إدارة الحجوزات</h2>
        <div className="flex flex-wrap gap-3 w-full sm:w-auto">
          <button
            onClick={() => setShowPastReservationsWarning(true)}
            className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-2 rounded-xl hover:from-orange-600 hover:to-red-600 transition-all duration-200 transform hover:scale-105"
          >
            ⚡ تحويل كل الحجوزات الماضية إلى مكتمل
          </button>
          <button
            onClick={onAddReservation}
            className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-4 py-2 rounded-xl hover:from-blue-600 hover:to-purple-600 transition-all duration-200 transform hover:scale-105"
          >
            إضافة حجز جديد
          </button>
          <input
            type="text"
            placeholder="البحث بالاسم، الهاتف، أو الإيميل..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-4 py-2 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all" className="bg-gray-800">جميع الحالات</option>
            <option value="past" className="bg-gray-800">الحجوزات الماضية</option>
            <option value="pending" className="bg-gray-800">في الانتظار</option>
            <option value="confirmed" className="bg-gray-800">مؤكد</option>
            <option value="completed" className="bg-gray-800">مكتمل</option>
            <option value="cancelled" className="bg-gray-800">ملغي</option>
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner size="medium" text="جاري تحميل الحجوزات..." />
      ) : filteredReservations.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-white/50 mb-4">
            <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-white/50 text-lg mb-4">
            {searchTerm || filterStatus !== 'all' ? 'لا توجد حجوزات مطابقة للبحث' : 'لا توجد حجوزات حالياً'}
          </p>
          <p className="text-white/30 text-sm">
            {searchTerm || filterStatus !== 'all' ? 'جرب تغيير معايير البحث' : 'ستظهر الحجوزات هنا عند إضافتها'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/20">
                <th className="text-right p-3 text-white/80 font-medium">العميل</th>
                <th className="text-right p-3 text-white/80 font-medium">التاريخ والوقت</th>
                <th className="text-right p-3 text-white/80 font-medium">الباقة</th>
                <th className="text-right p-3 text-white/80 font-medium">نوع التصوير</th>
                <th className="text-right p-3 text-white/80 font-medium">الفريق</th>
                <th className="text-right p-3 text-white/80 font-medium">الإجمالي</th>
                <th className="text-right p-3 text-white/80 font-medium">الحالة</th>
                <th className="text-right p-3 text-white/80 font-medium">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filteredReservations.map((reservation) => (
                <tr key={reservation._id} className="border-b border-white/10 hover:bg-white/5 transition-colors">
                  <td className="p-3">
                    <div>
                      <div className="font-medium text-white">{reservation.customerName}</div>
                      <div className="text-xs text-white/50">{reservation.customerPhone}</div>
                      {reservation.customerEmail && (
                        <div className="text-xs text-white/40 truncate max-w-[150px]">{reservation.customerEmail}</div>
                      )}
                    </div>
                  </td>
                  <td className="p-3">
                    <div>
                      {reservation.reservationType === 'multi_day' ? (
                        <>
                          <div className="text-white/80 text-sm">
                            {reservation.multiDayPeriods && reservation.multiDayPeriods.length > 0 ? (
                              <div className="flex flex-col gap-1">
                                {reservation.multiDayPeriods.map((slot: any, idx: number) => (
                                  <div key={idx} className="flex items-center gap-1">
                                    <span className="text-blue-400 text-xs">•</span>
                                    <span>{formatDate(slot.date)}</span>
                                    <span className={`text-xs px-1.5 py-0.5 rounded ${
                                      slot.period === 'morning' ? 'bg-yellow-500/20 text-yellow-300' : 'bg-indigo-500/20 text-indigo-300'
                                    }`}>
                                      {getPeriodText(slot.period)}
                                    </span>
                                    {slot.description && (
                                      <span className="text-xs text-white/40 truncate max-w-[80px]">({slot.description})</span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            ) : (
                              'غير محدد'
                            )}
                          </div>
                          <div className="text-xs text-blue-400 mt-1">
                            {reservation.multiDayPeriods?.length || 0} مواعيد
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="text-white/80 text-sm">{formatDate(reservation.date)}</div>
                          <div className="text-xs text-white/50">{getPeriodText(reservation.period)}</div>
                        </>
                      )}
                    </div>
                  </td>
                  <td className="p-3">
                    <div>
                      {reservation.packs && reservation.packs.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {reservation.packs.map((pack: any, idx: number) => (
                            <span key={idx} className="text-white/80 text-sm font-medium">
                              {pack?.name || 'غير محدد'}{idx < reservation.packs.length - 1 ? ', ' : ''}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <div className="text-white/80 text-sm font-medium">{reservation.pack?.name || 'غير محدد'}</div>
                      )}
                      <div className="text-xs text-green-400">{formatPrice(reservation.invoice?.packPrice || 0)}</div>
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="text-white/80 text-sm">{reservation.typePhotographie?.name || 'غير محدد'}</div>
                  </td>
                  <td className="p-3">
                    <div>
                      <div className="text-white/80 text-sm">{getTeamText(reservation.teamPreference)}</div>
                      {reservation.assignedEmployers && reservation.assignedEmployers.length > 0 && (
                        <div className="text-xs text-white/50">
                          {reservation.assignedEmployers.map((employer: any, index: number) => (
                            <span key={employer._id}>
                              {employer.fullName || employer.username}
                              {index < reservation.assignedEmployers.length - 1 && ', '}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="p-3">
                    <div>
                      <div className="text-white/80 text-sm font-medium">
                        {formatPrice(
                          (reservation.invoice.packPrice || 0) + 
                          (reservation.invoice.additionalCharges || 0) - 
                          (reservation.invoice.discount || 0)
                        )}
                      </div>
                      {reservation.invoice.paidAmount > 0 && (
                        <div className="text-xs text-green-400">مدفوع: {formatPrice(reservation.invoice.paidAmount)}</div>
                      )}
                      {reservation.invoice.remainingAmount > 0 && (
                        <div className="text-xs text-orange-400">متبقي: {formatPrice(reservation.invoice.remainingAmount)}</div>
                      )}
                    </div>
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-lg text-xs ${getStatusColor(reservation.status)}`}>
                      {getStatusText(reservation.status)}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <select
                        value={reservation.status}
                        onChange={(e) => handleStatusChange(reservation._id, e.target.value)}
                        className="text-xs px-2 py-1 bg-white/10 border border-white/20 rounded text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        <option value="pending" className="bg-gray-800">في الانتظار</option>
                        <option value="confirmed" className="bg-gray-800">مؤكد</option>
                        <option value="completed" className="bg-gray-800">مكتمل</option>
                        <option value="cancelled" className="bg-gray-800">ملغي</option>
                      </select>
                      <button
                        onClick={() => onEditReservation?.(reservation)}
                        className="text-blue-400 hover:text-blue-300 transition-colors duration-200"
                        title="تعديل"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleGenerateContract(reservation)}
                        className="text-green-400 hover:text-green-300 transition-colors duration-200"
                        title="إنشاء عقد"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(reservation._id)}
                        className="text-red-400 hover:text-red-300 transition-colors duration-200"
                        title="حذف"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Contract Modal */}
      <ContractModal
        show={showContractModal}
        onClose={() => {
          setShowContractModal(false);
          setContractGenerated(false); // Reset the success state
        }}
        onGenerateContract={handleContractGeneration}
        loading={contractLoading}
        contractGenerated={contractGenerated}
        reservationData={selectedReservation}
      />

      {/* Past Reservations Warning Modal */}
      {showPastReservationsWarning && createPortal(
        <div className="fixed inset-0 z-[999999] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl border border-white/20 shadow-2xl max-w-md w-full mx-4">
            <div className="p-6">
              <div className="flex items-center justify-center w-16 h-16 bg-orange-500/20 rounded-full mx-auto mb-4">
                <svg className="w-8 h-8 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              
              <h3 className="text-xl font-bold text-white text-center mb-3">
                تحذير هام
              </h3>
              
              <p className="text-white/80 text-center mb-6 leading-relaxed">
                هل أنت متأكد من أنك تريد تغيير حالة جميع الحجوزات التي قبل اليوم إلى "مكتمل"؟
                <br /><br />
                <span className="text-orange-400 font-medium">⚠️ كن حذراً</span> - لا يمكن التراجع عن هذا الإجراء!
              </p>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setShowPastReservationsWarning(false)}
                  disabled={updatingPastReservations}
                  className="flex-1 px-4 py-3 bg-gray-700 text-white rounded-xl hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleMarkPastReservationsCompleted}
                  disabled={updatingPastReservations}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl hover:from-orange-600 hover:to-red-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {updatingPastReservations ? (
                    <LoadingSpinner size="small" text="جاري التحديث..." />
                  ) : (
                    'تأكيد التحديث'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default ReservationsManagement;
