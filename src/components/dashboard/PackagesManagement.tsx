'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { decodeImageUrl } from '@/utils/imageUtils';

interface Pack {
  _id: string;
  name: string;
  description?: string;
  price: number;
  features: string[];
  photo?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface PackagesManagementProps {
  initialPackages?: Pack[];
  onNotification?: (notification: {
    show: boolean;
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message: string;
    onConfirm?: () => void;
  }) => void;
  onToggleForm?: () => void;
  showForm?: boolean;
  editingPack?: Pack | null;
  onSetEditingPack?: (pack: Pack | null) => void;
  formData: {
    name: string;
    description: string;
    price: string;
    features: string;
    photo: string;
  };
  onSetFormData?: (data: any) => void;
  onSubmit?: (e: React.FormEvent<HTMLFormElement>) => void;
  loading?: boolean;
  token?: string;
  onPackDelete?: (deletedId: string) => void;
}

const PackagesManagement: React.FC<PackagesManagementProps> = ({ 
  initialPackages = [],
  onNotification,
  showForm: externalShowForm,
  onToggleForm,
  editingPack: externalEditingPack,
  onSetEditingPack,
  formData: externalFormData,
  onSetFormData,
  onSubmit: externalOnSubmit,
  loading: externalLoading,
  token,
  onPackDelete
}) => {
  const [packages, setPackages] = useState<Pack[]>(initialPackages);
  const [internalLoading, setInternalLoading] = useState(false);
  const [internalShowForm, setInternalShowForm] = useState(false);
  const [internalEditingPack, setInternalEditingPack] = useState<Pack | null>(null);
  const [internalFormData, setInternalFormData] = useState({
    name: '',
    description: '',
    price: '',
    features: '',
    photo: ''
  });
  const [expandedFeatures, setExpandedFeatures] = useState<Set<string>>(new Set());
  const [expandedDescriptions, setExpandedDescriptions] = useState<Set<string>>(new Set());

  // Use external props if provided, otherwise use internal state
  const loading = externalLoading ?? internalLoading;
  const showForm = externalShowForm ?? internalShowForm;
  const editingPack = externalEditingPack ?? internalEditingPack;
  const formData = externalFormData ?? internalFormData;

  const setLoading = externalLoading ? () => {} : setInternalLoading;
  const setShowForm = onToggleForm || setInternalShowForm;
  const setEditingPack = onSetEditingPack || setInternalEditingPack;
  const setFormData = onSetFormData || setInternalFormData;

  const toggleFeatures = (packId: string) => {
    const newExpanded = new Set(expandedFeatures);
    if (newExpanded.has(packId)) {
      newExpanded.delete(packId);
    } else {
      newExpanded.add(packId);
    }
    setExpandedFeatures(newExpanded);
  };

  const toggleDescription = (packId: string) => {
    const newExpanded = new Set(expandedDescriptions);
    if (newExpanded.has(packId)) {
      newExpanded.delete(packId);
    } else {
      newExpanded.add(packId);
    }
    setExpandedDescriptions(newExpanded);
  };

  // Load packages from API
  const loadPackages = async () => {
    try {
      const response = await fetch('https://dmtart.pro/konica/api/packs');
      if (response.ok) {
        let data = await response.json();
        data = data.sort((a: Pack, b: Pack) => a.price - b.price);
        if (!externalLoading && !onToggleForm) {
          // Only update internal state if we're not controlled by parent
          setPackages(data);
        }
      }
    } catch (error) {
      console.error('Error loading packages:', error);
    }
  };

  // Initialize packages on component mount
  useEffect(() => {
    if (!externalLoading && !onToggleForm) {
      loadPackages();
    }
  }, []);

  // Update internal packages when initialPackages prop changes
  useEffect(() => {
    if (initialPackages.length > 0) {
      setPackages([...initialPackages].sort((a, b) => a.price - b.price));
    }
  }, [initialPackages]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    if (externalOnSubmit) {
      externalOnSubmit(e);
      return;
    }
    
    e.preventDefault();
    setLoading(true);

    try {
      const featuresArray = formData.features.split(',').map(f => f.trim()).filter(f => f);
      const packData = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        features: featuresArray,
        photo: formData.photo || null
      };

      if (editingPack) {
        // Update existing pack
        const response = await fetch(`https://dmtart.pro/konica/api/packs/${editingPack._id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(packData),
        });

        if (response.ok) {
          const updatedPack = await response.json();
          setPackages(packages.map(p => p._id === editingPack._id ? updatedPack : p));
          onNotification?.({
            show: true,
            type: 'success',
            title: 'تم تحديث الباقة بنجاح',
            message: `تم تحديث الباقة "${packData.name}" بنجاح.`
          });
        }
      } else {
        // Create new pack
        const response = await fetch('https://dmtart.pro/konica/api/packs', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(packData),
        });

        if (response.ok) {
          const newPack = await response.json();
          setPackages([...packages, newPack].sort((a, b) => a.price - b.price));
          onNotification?.({
            show: true,
            type: 'success',
            title: 'تم إضافة الباقة بنجاح',
            message: `تم إضافة الباقة "${packData.name}" بنجاح إلى النظام.`
          });
        }
      }

      // Reset form
      setFormData({ name: '', description: '', price: '', features: '', photo: '' });
      setEditingPack(null);
      setShowForm(false);
    } catch (error) {
      onNotification?.({
        show: true,
        type: 'error',
        title: 'خطأء في حفظ الباقة',
        message: 'حدث خطأ ما أثناء حفظ الباقة. يرجى المحاولة مرة أخرى.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (pack: Pack) => {
    if (onSetEditingPack) {
      onSetEditingPack(pack);
      onSetFormData?.({
        name: pack.name,
        description: pack.description || '',
        price: pack.price.toString(),
        features: pack.features.join(', '),
        photo: pack.photo || ''
      });
      setShowForm(true);
    } else {
      // Fallback to internal state
      setEditingPack(pack);
      setFormData({
        name: pack.name,
        description: pack.description || '',
        price: pack.price.toString(),
        features: pack.features.join(', '),
        photo: pack.photo || ''
      });
      setShowForm(true);
    }
  };

  const handleDelete = async (id: string) => {
    const packToDelete = packages.find(p => p._id === id);
    
    onNotification?.({
      show: true,
      type: 'warning',
      title: 'تأكيد الحذف',
      message: `هل أنت متأكد من حذف الباقة "${packToDelete?.name}"؟ لا يمكن التراجع عن هذا الإجراء.`,
      onConfirm: async () => {
        try {
          const response = await fetch(`https://dmtart.pro/konica/api/packs/${id}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });

          if (response.ok) {
            if (!externalLoading) {
              // Only update internal state if we're not controlled by parent
              setPackages(packages.filter(p => p._id !== id));
            }
            onPackDelete?.(id); // Notify parent component
            onNotification?.({
              show: true,
              type: 'success',
              title: 'تم حذف الباقة',
              message: `تم حذف الباقة "${packToDelete?.name}" من النظام بنجاح.`
            });
          } else {
            onNotification?.({
              show: true,
              type: 'error',
              title: 'خطأء في الحذف',
              message: 'حدث خطأ ما أثناء حذف الباقة. يرجى المحاولة مرة أخرى.'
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

  const formatPrice = (price: number) => {
    return `DA ${price.toLocaleString('en-US')}`;
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 gap-4">
        <h2 className="text-xl sm:text-2xl font-bold text-white">💰 إدارة الباقات</h2>
        <button
          onClick={() => setShowForm(true)}
          className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-2 rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all duration-200 transform hover:scale-105 w-full sm:w-auto text-sm sm:text-base"
        >
          ➕ إضافة باقة جديدة
        </button>
      </div>
      
      {/* Packages Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-white">
          <thead >
            <tr className="border-b border-white/20">
              <th className="text-right p-3 ">اسم الباقة</th>
              <th className="text-right p-3 ">الوصف</th>
              <th className="text-right p-3">السعر</th>
              <th className="text-right p-3">المميزات</th>
              <th className="text-right p-3">الحالة</th>
              <th className="text-right p-3">الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {packages.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center p-8 text-white/50">
                  لا توجد باقات حالياً
                </td>
              </tr>
            ) : (
              packages.map((pack) => (
                <tr key={pack._id} className="border-b  border-white/10 hover:bg-white/5 transition-colors">
                  <td className="p-1">
                    <div className="flex items-center space-x-3 space-x-reverse">
                      {pack.photo && (
                        <Image 
                          src={decodeImageUrl(pack.photo)} 
                          alt={pack.name}
                          width={40}
                          height={40}
                          className="w-10 h-10 rounded-full object-cover mx-2"
                        />
                      )}
                      <div>
                        <div className="font-medium">{pack.name}</div>
                        <div className="text-xs text-white/50">
                          {(() => {
                            const date = new Date(pack.createdAt);
                            const day = date.getDate().toString().padStart(2, '0');
                            const month = (date.getMonth() + 1).toString().padStart(2, '0');
                            const year = date.getFullYear();
                            return `${day}/${month}/${year}`;
                          })()}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="max-w-xs">
                      {pack.description ? (
                        <div className="flex items-start gap-2">
                          <div className="flex-1">
                            {expandedDescriptions.has(pack._id) ? (
                              <span className="text-white/80 text-sm">{pack.description}</span>
                            ) : (
                              <span className="text-white/80 text-sm">
                                {pack.description.length > 50 
                                  ? `${pack.description.substring(0, 50)}...` 
                                  : pack.description
                                }
                              </span>
                            )}
                          </div>
                          {pack.description.length > 50 && (
                            <button
                              onClick={() => toggleDescription(pack._id)}
                              className="text-white/40 hover:text-white/60 transition-colors duration-200 flex-shrink-0"
                              title={expandedDescriptions.has(pack._id) ? "إخفاء النص الكامل" : "عرض النص الكامل"}
                            >
                              {expandedDescriptions.has(pack._id) ? (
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
                    <span className="text-green-400 font-bold">
                      {formatPrice(pack.price)}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1">
                      {pack.features.slice(0, 2).map((feature, index) => (
                        <span 
                          key={index}
                          className="px-2 py-1 bg-blue-500/20 text-blue-300 text-xs rounded-lg"
                        >
                          {feature}
                        </span>
                      ))}
                      {pack.features.length > 2 && (
                        <button
                          onClick={() => toggleFeatures(pack._id)}
                          className="px-2 py-1 bg-gray-500/20 text-gray-300 text-xs rounded-lg hover:bg-gray-500/30 transition-colors cursor-pointer"
                        >
                          {expandedFeatures.has(pack._id) 
                            ? pack.features.slice(2).map((feature, index) => (
                                <span key={index} className="ml-1">
                                  {feature}
                                </span>
                              ))
                            : `+${pack.features.length - 2}`
                          }
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-lg text-xs ${
                      pack.isActive 
                        ? 'bg-green-500/20 text-green-300' 
                        : 'bg-red-500/20 text-red-300'
                    }`}>
                      {pack.isActive ? 'نشط' : 'غير نشط'}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(pack)}
                        className="bg-blue-500/20 text-blue-300 px-3 py-1 rounded-lg hover:bg-blue-500/30 transition-colors text-sm"
                      >
                        تعديل
                      </button>
                      <button
                        onClick={() => handleDelete(pack._id)}
                        className="bg-red-500/20 text-red-300 px-3 py-1 rounded-lg hover:bg-red-500/30 transition-colors text-sm"
                      >
                        حذف
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PackagesManagement;
