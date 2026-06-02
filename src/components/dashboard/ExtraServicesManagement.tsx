'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { decodeImageUrl } from '@/utils/imageUtils';

interface ExtraService {
  _id: string;
  name: string;
  description?: string;
  photo?: string;
  price: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ExtraServicesManagementProps {
  initialServices?: ExtraService[];
  onNotification?: (notification: {
    show: boolean;
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message: string;
    onConfirm?: () => void;
  }) => void;
  onAddService?: () => void;
  onEditService?: (service: ExtraService) => void;
  onServiceDelete?: (deletedId: string) => void;
}

const ExtraServicesManagement: React.FC<ExtraServicesManagementProps> = ({ 
  initialServices = [],
  onNotification,
  onAddService,
  onEditService,
  onServiceDelete
}) => {
  const [services, setServices] = useState<ExtraService[]>(initialServices);
  const [loading, setLoading] = useState(false);
  const [expandedDescriptions, setExpandedDescriptions] = useState<Set<string>>(new Set());

  // Update internal services when initialServices prop changes
  useEffect(() => {
    if (initialServices.length > 0) {
      setServices(initialServices);
    }
  }, [initialServices]);

  // Load services from API
  const loadServices = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('https://dmtart.pro/konica/api/extra-services', {
        headers: {
          ...(token && { 'Authorization': `Bearer ${token}` })
        }
      });
      if (response.ok) {
        const data = await response.json();
        setServices(data);
      }
    } catch (error) {
      console.error('Error loading extra services:', error);
    }
  };

  // Initialize services on component mount
  useEffect(() => {
    loadServices();
  }, []);

  const toggleDescription = (serviceId: string) => {
    const newExpanded = new Set(expandedDescriptions);
    if (newExpanded.has(serviceId)) {
      newExpanded.delete(serviceId);
    } else {
      newExpanded.add(serviceId);
    }
    setExpandedDescriptions(newExpanded);
  };

  const handleDelete = async (id: string) => {
    const serviceToDelete = services.find(s => s._id === id);
    
    onNotification?.({
      show: true,
      type: 'warning',
      title: 'تأكيد الحذف',
      message: `هل أنت متأكد من حذف الخدمة "${serviceToDelete?.name}"؟ لا يمكن التراجع عن هذا الإجراء.`,
      onConfirm: async () => {
        try {
          const token = localStorage.getItem('token');
          const response = await fetch(`https://dmtart.pro/konica/api/extra-services/${id}`, {
            method: 'DELETE',
            headers: {
              ...(token && { 'Authorization': `Bearer ${token}` })
            }
          });

          if (response.ok) {
            setServices(services.filter(s => s._id !== id));
            onServiceDelete?.(id); // Notify parent component
            onNotification?.({
              show: true,
              type: 'success',
              title: 'تم حذف الخدمة',
              message: `تم حذف الخدمة "${serviceToDelete?.name}" من النظام بنجاح.`
            });
          } else {
            onNotification?.({
              show: true,
              type: 'error',
              title: 'خطأء في الحذف',
              message: 'حدث خطأ ما أثناء حذف الخدمة. يرجى المحاولة مرة أخرى.'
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

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 gap-4">
        <h2 className="text-xl sm:text-2xl font-bold text-white">🎨 إدارة الخدمات الإضافية</h2>
        <button
          onClick={onAddService}
          className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all duration-200 transform hover:scale-105 w-full sm:w-auto text-sm sm:text-base"
        >
          إضافة خدمة جديدة
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
        </div>
      ) : services.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-white/50 mb-4">
            <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <p className="text-white/50 text-lg mb-4">لا توجد خدمات إضافية حالياً</p>
          <p className="text-white/30 text-sm mb-6">قم بإضافة الخدمات الإضافية لعرضها هنا</p>
          <button
            onClick={onAddService}
            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all duration-200 transform hover:scale-105"
          >
            إضافة خدمة جديدة
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="text-right p-3 text-white/80 font-medium border border-white/15 bg-white/5">الخدمة</th>
                <th className="text-right p-3 text-white/80 font-medium border border-white/15 bg-white/5">الوصف</th>
                <th className="text-right p-3 text-white/80 font-medium border border-white/15 bg-white/5">السعر</th>
                <th className="text-right p-3 text-white/80 font-medium border border-white/15 bg-white/5">الحالة</th>
                <th className="text-right p-3 text-white/80 font-medium border border-white/15 bg-white/5">تاريخ الإضافة</th>
                <th className="text-right p-3 text-white/80 font-medium border border-white/15 bg-white/5">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {services.map((service) => (
                <tr key={service._id} className="hover:bg-white/5 transition-colors">
                  <td className="p-3 border border-white/10">
                    <div className="flex items-center space-x-3 space-x-reverse">
                      {service.photo && (
                        <Image 
                          src={decodeImageUrl(service.photo)} 
                          alt={service.name}
                          width={40}
                          height={40}
                          className="w-10 h-10 rounded-full object-cover mx-2"
                        />
                      )}
                      <div>
                        <div className="font-medium text-white">{service.name}</div>
                        <div className="text-xs text-white/50">
                          {formatDate(service.createdAt)}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 border border-white/10">
                    <div className="max-w-xs">
                      {service.description ? (
                        <div className="flex items-start gap-2">
                          <div className="flex-1">
                            {expandedDescriptions.has(service._id) ? (
                              <span className="text-white/80 text-sm">{service.description}</span>
                            ) : (
                              <span className="text-white/80 text-sm">
                                {service.description.length > 50 
                                  ? `${service.description.substring(0, 50)}...` 
                                  : service.description
                                }
                              </span>
                            )}
                          </div>
                          {service.description.length > 50 && (
                            <button
                              onClick={() => toggleDescription(service._id)}
                              className="text-white/40 hover:text-white/60 transition-colors duration-200 flex-shrink-0"
                              title={expandedDescriptions.has(service._id) ? "إخفاء النص الكامل" : "عرض النص الكامل"}
                            >
                              {expandedDescriptions.has(service._id) ? (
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
                  <td className="p-3 border border-white/10">
                    <span className="text-blue-400 font-medium">DA {(service.price || 0).toLocaleString()}</span>
                  </td>
                  <td className="p-3 border border-white/10">
                    <span className={`px-2 py-1 rounded-lg text-xs ${
                      service.isActive 
                        ? 'bg-green-500/20 text-green-300' 
                        : 'bg-red-500/20 text-red-300'
                    }`}>
                      {service.isActive ? 'نشط' : 'غير نشط'}
                    </span>
                  </td>
                  <td className="p-3 border border-white/10">
                    <span className="text-white/60 text-sm">
                      {formatDate(service.createdAt)}
                    </span>
                  </td>
                  <td className="p-3 border border-white/10">
                    <div className="flex gap-2">
                      <button
                        onClick={() => onEditService?.(service)}
                        className="text-blue-400 hover:text-blue-300 transition-colors duration-200"
                        title="تعديل"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(service._id)}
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

export default ExtraServicesManagement;
