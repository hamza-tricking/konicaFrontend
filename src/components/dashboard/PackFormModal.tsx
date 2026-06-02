'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';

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

interface PackFormModalProps {
  show: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  loading: boolean;
  editingPack: Pack | null;
  formData: {
    name: string;
    description: string;
    price: string;
    features: string;
    photo: string;
  };
  onFormDataChange: (data: any) => void;
}

const PackFormModal: React.FC<PackFormModalProps> = ({
  show,
  onClose,
  onSubmit,
  loading,
  editingPack,
  formData,
  onFormDataChange
}) => {
  const [featureInput, setFeatureInput] = useState('');
  const [localForm, setLocalForm] = useState(formData);

  // Update local form when parent formData changes (for edit mode)
  useEffect(() => {
    setLocalForm(formData);
  }, [formData]);

  // Memoized features list
  const featuresList = useMemo(() => {
    return localForm.features
      ? localForm.features.split(',').filter(f => f.trim())
      : [];
  }, [localForm.features]);

  if (!show) return null;

  const handleChange = (field: string, value: string) => {
    setLocalForm({ ...localForm, [field]: value }); // ✅ سريع محلي فقط
  };

  const addFeature = () => {
    const trimmed = featureInput.trim();
    if (trimmed && !featuresList.includes(trimmed)) {
      const newFeatures = [...featuresList, trimmed];
      setLocalForm({ ...localForm, features: newFeatures.join(', ') });
      setFeatureInput('');
    }
  };

  const removeFeature = (index: number) => {
    const newFeatures = featuresList.filter((_, i) => i !== index);
    setLocalForm({ ...localForm, features: newFeatures.join(', ') });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addFeature();
    }
  };


  return (
    <div className="fixed inset-0 bg-black/70 z-[99999999] flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-3xl p-8 max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl transform transition-all duration-300 scale-100 animate-slide-up relative z-[100000000] border border-gray-200">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 gap-4">
          <h3 className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
            {editingPack ? 'تعديل الباقة' : 'إضافة باقة جديدة'}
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
          onFormDataChange(localForm); // ✅ تحديث واحد فقط
          onSubmit(e);
        }} className="space-y-5">
          <div className="group">
            <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-green-600 transition-colors">
              اسم الباقة *
            </label>
            <input
              type="text"
              name="name"
              required
              value={localForm.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors duration-200 bg-gray-50 hover:bg-white"
              placeholder="أدخل اسم الباقة"
            />
          </div>
          
          <div className="group">
            <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-green-600 transition-colors">
              الوصف
            </label>
            <textarea
              name="description"
              value={localForm.description}
              onChange={(e) => handleChange('description', e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors duration-200 bg-gray-50 hover:bg-white resize-none"
              placeholder="أدخل وصف الباقة"
              rows={3}
            />
          </div>
          
          <div className="group">
            <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-green-600 transition-colors">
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
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors duration-200 bg-gray-50 hover:bg-white"
              placeholder="أدخل السعر"
            />
          </div>
          
          <div className="group">
            <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-green-600 transition-colors">
              الميزات *
            </label>
            
            {/* Feature Input */}
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={featureInput}
                onChange={(e) => setFeatureInput(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors duration-200 bg-gray-50 hover:bg-white"
                placeholder="أدخل ميزة واضغط Enter أو انقر إضافة"
              />
              <button
                type="button"
                onClick={addFeature}
                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors duration-200 font-medium"
              >
                إضافة
              </button>
            </div>
            
            {/* Features Tags */}
            {featuresList.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {featuresList.map((feature, index) => (
                  <div
                    key={index}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium"
                  >
                    {feature}
                    <button
                      type="button"
                      onClick={() => removeFeature(index)}
                      className="text-green-600 hover:text-green-800 transition-colors duration-200"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
            
            {featuresList.length === 0 && (
              <p className="text-xs text-gray-500">
                أضف ميزة واحدة على الأقل
              </p>
            )}
            
            {/* Hidden input to store features for FormData */}
            <input
              type="hidden"
              name="features"
              value={featuresList.join(', ')}
            />
          </div>
          
          <div className="group">
            <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-green-600 transition-colors">
              رابط الصورة
            </label>
            <input
              type="url"
              name="photo"
              value={localForm.photo}
              onChange={(e) => handleChange('photo', e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors duration-200 bg-gray-50 hover:bg-white"
              placeholder="أدخل رابط الصورة (اختياري)"
            />
          </div>
          
          <div className="flex gap-3 pt-6">
            <button
              type="submit"
              disabled={loading || featuresList.length === 0}
              className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3 rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all duration-200 disabled:opacity-50 transform hover:scale-[1.02] shadow-lg font-semibold"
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
                editingPack ? 'تحديث الباقة' : 'إنشاء الباقة'
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl hover:bg-gray-200 transition-all duration-200 transform hover:scale-[1.02] font-semibold"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PackFormModal;
