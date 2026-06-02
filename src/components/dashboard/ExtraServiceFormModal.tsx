'use client';

import React, { useState, useEffect } from 'react';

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

export interface ExtraServiceFormValues {
  name: string;
  description: string;
  photo: string;
  price: string;
}

interface ExtraServiceFormModalProps {
  show: boolean;
  onClose: () => void;
  onSubmit: (formValues: ExtraServiceFormValues) => void;
  loading: boolean;
  editingService: ExtraService | null;
  formData: ExtraServiceFormValues;
  onFormDataChange: (data: ExtraServiceFormValues) => void;
}

const ExtraServiceFormModal: React.FC<ExtraServiceFormModalProps> = ({
  show,
  onClose,
  onSubmit,
  loading,
  editingService,
  formData,
  onFormDataChange
}) => {
  const [localForm, setLocalForm] = useState(formData);

  // Update local form when parent formData changes (for edit mode)
  useEffect(() => {
    setLocalForm(formData);
  }, [formData]);

  if (!show) return null;

  const handleChange = (field: string, value: string) => {
    setLocalForm({ ...localForm, [field]: value }); // ✅ سريع محلي فقط
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-[99999999] flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-3xl p-8 max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl transform transition-colors duration-300 scale-100 animate-slide-up relative z-[100000000] border border-gray-200">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 gap-4">
          <h3 className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            {editingService ? 'تعديل الخدمة الإضافية' : 'إضافة خدمة إضافية جديدة'}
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
        
        <form onSubmit={(e) => {
          e.preventDefault();
          onFormDataChange(localForm);
          onSubmit(localForm);
        }} className="space-y-5">
          <div className="group">
            <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-purple-600 transition-colors">
              اسم الخدمة *
            </label>
            <input
              type="text"
              name="name"
              required
              value={localForm.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors duration-200 bg-gray-50 hover:bg-white"
              placeholder="أدخل اسم الخدمة الإضافية"
            />
          </div>
          
          <div className="group">
            <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-purple-600 transition-colors">
              الوصف
            </label>
            <textarea
              name="description"
              value={localForm.description}
              onChange={(e) => handleChange('description', e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors duration-200 bg-gray-50 hover:bg-white resize-none"
              placeholder="أدخل وصف الخدمة الإضافية"
              rows={3}
            />
          </div>
          
          <div className="group">
            <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-purple-600 transition-colors">
              السعر *
            </label>
            <input
              type="number"
              name="price"
              required
              min="0"
              step="0.01"
              value={localForm.price}
              onChange={(e) => handleChange('price', e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors duration-200 bg-gray-50 hover:bg-white"
              placeholder="أدخل سعر الخدمة"
            />
          </div>
          
          <div className="group">
            <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-purple-600 transition-colors">
              رابط الصورة
            </label>
            <input
              type="text"
              name="photo"
              value={localForm.photo}
              onChange={(e) => handleChange('photo', e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors duration-200 bg-gray-50 hover:bg-white"
              placeholder="أدخل رابط الصورة (Google Drive أو رابط مباشر)"
            />
            {localForm.photo && (
              <p className="mt-2 text-xs text-gray-500 break-all">{localForm.photo}</p>
            )}
          </div>
          
          <div className="flex gap-3 pt-6">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-xl hover:from-purple-700 hover:to-pink-700 transition-colors duration-200 disabled:opacity-50 transform hover:scale-[1.02] shadow-lg font-semibold"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  جاري الحفظ...
                </span>
              ) : (
                editingService ? 'تحديث الخدمة' : 'إنشاء الخدمة'
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl hover:bg-gray-200 transition-colors duration-200 transform hover:scale-[1.02] font-semibold"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ExtraServiceFormModal;
