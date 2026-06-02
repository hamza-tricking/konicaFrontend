'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { decodeImageUrl } from '@/utils/imageUtils';

interface EventType {
  _id: string;
  name: string;
  description?: string;
  photo?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface EventTypesManagementProps {
  initialEventTypes?: EventType[];
  onNotification?: (notification: {
    show: boolean;
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message: string;
    onConfirm?: () => void;
  }) => void;
  onAddEventType?: () => void;
  onEditEventType?: (eventType: EventType) => void;
  onEventTypeDelete?: (deletedId: string) => void;
}

const EventTypesManagement: React.FC<EventTypesManagementProps> = ({ 
  initialEventTypes = [],
  onNotification,
  onAddEventType,
  onEditEventType,
  onEventTypeDelete
}) => {
  const [eventTypes, setEventTypes] = useState<EventType[]>(initialEventTypes);
  const [loading, setLoading] = useState(false);
  const [expandedDescriptions, setExpandedDescriptions] = useState<Set<string>>(new Set());

  // Update internal eventTypes when initialEventTypes prop changes
  useEffect(() => {
    if (initialEventTypes.length > 0) {
      setEventTypes(initialEventTypes);
    }
  }, [initialEventTypes]);

  // Load event types from API
  const loadEventTypes = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('https://dmtart.pro/konica/api/type-photographie', {
        headers: {
          ...(token && { 'Authorization': `Bearer ${token}` })
        }
      });
      if (response.ok) {
        const data = await response.json();
        setEventTypes(data);
      }
    } catch (error) {
      console.error('Error loading event types:', error);
    }
  };

  // Initialize event types on component mount
  useEffect(() => {
    loadEventTypes();
  }, []);

  const toggleDescription = (eventTypeId: string) => {
    const newExpanded = new Set(expandedDescriptions);
    if (newExpanded.has(eventTypeId)) {
      newExpanded.delete(eventTypeId);
    } else {
      newExpanded.add(eventTypeId);
    }
    setExpandedDescriptions(newExpanded);
  };

  const handleDelete = async (id: string) => {
    const eventTypeToDelete = eventTypes.find(et => et._id === id);
    
    onNotification?.({
      show: true,
      type: 'warning',
      title: 'تأكيد الحذف',
      message: `هل أنت متأكد من حذف نوع المناسبة "${eventTypeToDelete?.name}"؟ لا يمكن التراجع عن هذا الإجراء.`,
      onConfirm: async () => {
        try {
          const token = localStorage.getItem('token');
          const response = await fetch(`https://dmtart.pro/konica/api/type-photographie/${id}`, {
            method: 'DELETE',
            headers: {
              ...(token && { 'Authorization': `Bearer ${token}` })
            }
          });

          if (response.ok) {
            setEventTypes(eventTypes.filter(et => et._id !== id));
            onEventTypeDelete?.(id); // Notify parent component
            onNotification?.({
              show: true,
              type: 'success',
              title: 'تم حذف نوع المناسبة',
              message: `تم حذف نوع المناسبة "${eventTypeToDelete?.name}" من النظام بنجاح.`
            });
          } else {
            onNotification?.({
              show: true,
              type: 'error',
              title: 'خطأء في الحذف',
              message: 'حدث خطأ ما أثناء حذف نوع المناسبة. يرجى المحاولة مرة أخرى.'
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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

    console.log("render modal");
  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 gap-4">
        <h2 className="text-xl sm:text-2xl font-bold text-white">🎉 إدارة أنواع المناسبات</h2>
        <button
          onClick={onAddEventType}
          className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-4 py-2 rounded-xl hover:from-yellow-600 hover:to-orange-600 transition-all duration-200 transform hover:scale-105 w-full sm:w-auto text-sm sm:text-base"
        >
          إضافة نوع مناسبة جديد
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
        </div>
      ) : eventTypes.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-white/50 mb-4">
            <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <p className="text-white/50 text-lg mb-4">لا توجد أنواع مناسبات حالياً</p>
          <p className="text-white/30 text-sm mb-6">قم بإضافة أنواع المناسبات لعرضها هنا</p>
          <button
            onClick={onAddEventType}
            className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-6 py-3 rounded-xl hover:from-yellow-600 hover:to-orange-600 transition-all duration-200 transform hover:scale-105"
          >
            إضافة نوع مناسبة جديد
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/20">
                <th className="text-right p-3 text-white/80 font-medium">نوع المناسبة</th>
                <th className="text-right p-3 text-white/80 font-medium">الوصف</th>
                <th className="text-right p-3 text-white/80 font-medium">الحالة</th>
                <th className="text-right p-3 text-white/80 font-medium">تاريخ الإضافة</th>
                <th className="text-right p-3 text-white/80 font-medium">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {eventTypes.map((eventType) => (
                <tr key={eventType._id} className="border-b border-white/10 hover:bg-white/5 transition-colors">
                  <td className="p-3">
                    <div className="flex items-center space-x-3 space-x-reverse">
                      {eventType.photo && (
                        <Image 
                          src={decodeImageUrl(eventType.photo)} 
                          alt={eventType.name}
                          width={40}
                          height={40}
                          className="w-10 h-10 rounded-full object-cover mx-2"
                        />
                      )}
                      <div>
                        <div className="font-medium text-white">{eventType.name}</div>
                        <div className="text-xs text-white/50">
                          {formatDate(eventType.createdAt)}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="max-w-xs">
                      {eventType.description ? (
                        <div className="flex items-start gap-2">
                          <div className="flex-1">
                            {expandedDescriptions.has(eventType._id) ? (
                              <span className="text-white/80 text-sm">{eventType.description}</span>
                            ) : (
                              <span className="text-white/80 text-sm">
                                {eventType.description.length > 50 
                                  ? `${eventType.description.substring(0, 50)}...` 
                                  : eventType.description
                                }
                              </span>
                            )}
                          </div>
                          {eventType.description.length > 50 && (
                            <button
                              onClick={() => toggleDescription(eventType._id)}
                              className="text-white/40 hover:text-white/60 transition-colors duration-200 flex-shrink-0"
                              title={expandedDescriptions.has(eventType._id) ? "إخفاء النص الكامل" : "عرض النص الكامل"}
                            >
                              {expandedDescriptions.has(eventType._id) ? (
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                                </svg>
                              ) : (
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                              )}
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="text-white/40 text-sm">-</span>
                      )}
                    </div>
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-lg text-xs ${
                      eventType.isActive 
                        ? 'bg-green-500/20 text-green-300' 
                        : 'bg-red-500/20 text-red-300'
                    }`}>
                      {eventType.isActive ? 'نشط' : 'غير نشط'}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className="text-white/60 text-sm">
                      {formatDate(eventType.createdAt)}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => onEditEventType?.(eventType)}
                        className="text-blue-400 hover:text-blue-300 transition-colors duration-200"
                        title="تعديل"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(eventType._id)}
                        className="text-red-400 hover:text-red-300 transition-colors duration-200"
                        title="حذف"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
    </div>
  );
};

export default EventTypesManagement;
