# 🚀 React Performance Guidelines

## 📋 قواعد تجنب مشاكل الأداء والـ Typing Lag

### 🔴 الأهم: تجنب هذه المشاكل

#### 1. ❌ NEVER استخدام `backdrop-blur-md` على Mac
```jsx
// خطير جداً على Mac - يسبب 60-70% من المشكلة
<div className="fixed inset-0 bg-black/70 backdrop-blur-md z-[99999999]...">

// ✅ الحل الآمن
<div className="fixed inset-0 bg-black/70 z-[99999999]...">
```

#### 2. ❌ NEVER استخدام `transition-all` على Form Inputs
```jsx
// سيء - يُشغل GPU على كل الخصائص
className="... transition-all duration-200 ..."

// ✡️ جيد - فقط ما يلزم
className="... transition-colors duration-200 ..."
```

#### 3. ❌ NEVER تحديث Parent State مع كل حرف
```jsx
// سيء جداً - كل حرف يسبب re-render في الأب
const handleChange = (field, value) => {
  onFormDataChange({ ...formData, [field]: value });
};
```

### ✅ الحلول الصحيحة

#### 1. 🎯 استخدام Local State فقط
```jsx
const [localForm, setLocalForm] = useState(formData);

const handleChange = (field, value) => {
  setLocalForm({ ...localForm, [field]: value }); // ✅ سريع محلي فقط
};

// تحديث الأب عند الإرسال فقط
<form onSubmit={(e) => {
  e.preventDefault();
  onFormDataChange(localForm); // ✅ تحديث واحد فقط
  onSubmit(e);
}}>
```

#### 2. 🎯 استخدام Debounce (إذا لزم)
```jsx
// فقط إذا كنت تحتاج تحديث الأب فوراً
const debounceTimeoutRef = useRef(null);

const debouncedUpdate = (data) => {
  if (debounceTimeoutRef.current) {
    clearTimeout(debounceTimeoutRef.current);
  }
  debounceTimeoutRef.current = setTimeout(() => {
    onFormDataChange(data);
  }, 300);
};

// Cleanup
useEffect(() => {
  return () => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }
  };
}, []);
```

#### 3. 🎯 إضافة `name` attribute لكل Input
```jsx
// مهم لـ FormData extraction
<input
  name="fieldName"
  value={localForm.fieldName}
  onChange={(e) => handleChange('fieldName', e.target.value)}
/>
```

### 📝 Template للمكونات الآمنة

```jsx
'use client';

import React, { useState, useEffect } from 'react';

const SafeFormModal: React.FC<FormModalProps> = ({
  show,
  onClose,
  onSubmit,
  loading,
  editingItem,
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
    // ✅ بدون backdrop-blur-md
    <div className="fixed inset-0 bg-black/70 z-[99999999] flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-3xl p-8 max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl transform transition-colors duration-300 scale-100 animate-slide-up relative z-[100000000] border border-gray-200">
        <form onSubmit={(e) => {
          e.preventDefault();
          onFormDataChange(localForm); // ✅ تحديث واحد فقط
          onSubmit(e);
        }} className="space-y-5">
          <input
            name="fieldName"
            value={localForm.fieldName}
            onChange={(e) => handleChange('fieldName', e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 bg-gray-50 hover:bg-white"
          />
        </form>
      </div>
    </div>
  );
};
```

### 🔍 Checklist قبل المراجعة

#### ✅ ما يجب التحقق منه:
- [ ] لا يوجد `backdrop-blur-md`
- [ ] لا يوجد `transition-all` على inputs
- [ ] يستخدم local state للتحديثات الفورية
- [ ] كل input لديه `name` attribute
- [ ] تحديث الأب يحدث فقط عند الإرسال
- [ ] لا يوجد `onFormDataChange` في `handleChange`

#### ❌ ما يجب تجنبه:
- [ ] `backdrop-blur-md` في أي مكان
- [ ] `transition-all` على form elements
- [ ] `onFormDataChange` في كل keystroke
- [ ] State updates غير ضرورية
- [ ] Heavy CSS animations على forms

### 🎯 الأولويات

1. **الأولوية القصوى:** إزالة `backdrop-blur-md`
2. **الأولوية العالية:** استخدام local state فقط
3. **الأولوية المتوسطة:** تحسين `transition-all`
4. **الأولوية المنخفضة:** إضافة `name` attributes

### 📱 Mac-Specific ملاحظات

- **`backdrop-blur-md`** أخطر شيء على Mac/Safari
- **Font rendering** يجعل re-renders أكثر وضوحًا
- **GPU acceleration** يختلف عن Windows
- **CSS transitions** تتصرف بشكل مختلف

### 🚀 النتيجة المتوقعة

اتباع هذه القواعد يضمن:
- ⚡ **استجابة فورية** للمستخدم
- 📱 **أداء مثالي** على Mac
- 🧠 **كود نظيف** وسهل الصيانة
- 🔄 **re-renders فعالة** فقط عند الحاجة

---

**ملاحظة:** هذه القواعد مبنية على تجربة عملية مع مشاكل الأداء الفعلية على Mac. اتبعها دائماً لتجنب مشاكل الـ typing lag.
