'use client';

interface CustomerInfo {
  name: string;
  phone: string;
  email: string;
  location: string;
  groomName: string;
  brideName: string;
  hallName: string;
}

interface CustomerInfoProps {
  customerInfo: CustomerInfo;
  onInfoChange: (info: CustomerInfo) => void;
  error?: string;
}

export const CustomerInfoForm: React.FC<CustomerInfoProps> = ({
  customerInfo,
  onInfoChange,
  error
}) => {
  const handleChange = (field: keyof CustomerInfo, value: string) => {
    onInfoChange({
      ...customerInfo,
      [field]: value
    });
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">معلومات العميل والزفاف</h2>
      
      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-red-500 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-red-700 font-medium">{error}</span>
          </div>
        </div>
      )}
      
      {/* Customer Information */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-4">معلومات العميل</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">الاسم الكامل</label>
            <input
              type="text"
              value={customerInfo.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900"
              placeholder="أدخل اسمك الكامل"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">رقم الهاتف</label>
            <input
              type="tel"
              value={customerInfo.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900"
              placeholder="أدخل رقم هاتفك"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">
              البريد الإلكتروني <span className="text-gray-500 text-xs">(اختياري)</span>
            </label>
            <input
              type="email"
              value={customerInfo.email}
              onChange={(e) => handleChange('email', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900"
              placeholder="أدخل بريدك الإلكتروني"
            />
          </div>
        </div>
      </div>

      {/* Wedding Information */}
      <div>
        <h3 className="text-lg font-semibold mb-4">معلومات الزفاف</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">الموقع</label>
            <input
              type="text"
              value={customerInfo.location || ''}
              onChange={(e) => handleChange('location', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900"
              placeholder="أدخل الموقع"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">
              اسم الزوج <span className="text-gray-500 text-xs">(اختياري)</span>
            </label>
            <input
              type="text"
              value={customerInfo.groomName || ''}
              onChange={(e) => handleChange('groomName', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900"
              placeholder="أدخل اسم الزوج"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">
              اسم العروس <span className="text-gray-500 text-xs">(اختياري)</span>
            </label>
            <input
              type="text"
              value={customerInfo.brideName || ''}
              onChange={(e) => handleChange('brideName', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900"
              placeholder="أدخل اسم العروس"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">
              قاعة الحفلات <span className="text-gray-500 text-xs">(اختياري)</span>
            </label>
            <input
              type="text"
              value={customerInfo.hallName || ''}
              onChange={(e) => handleChange('hallName', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900"
              placeholder="أدخل اسم قاعة الحفلات"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
