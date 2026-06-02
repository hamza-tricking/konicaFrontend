'use client';

import {
  getReservationT,
  type ReservationLang,
} from './reservationTranslations';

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
  lang?: ReservationLang;
  customerInfo: CustomerInfo;
  onInfoChange: (info: CustomerInfo) => void;
  error?: string;
}

export const CustomerInfoForm: React.FC<CustomerInfoProps> = ({
  lang = 'fr',
  customerInfo,
  onInfoChange,
  error,
}) => {
  const t = getReservationT(lang).customer;

  const handleChange = (field: keyof CustomerInfo, value: string) => {
    onInfoChange({
      ...customerInfo,
      [field]: value,
    });
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">{t.title}</h2>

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

      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-4">{t.customerSection}</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">{t.fullName}</label>
            <input
              type="text"
              value={customerInfo.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className="w-full p-3 bg-red-700 text-white border border-red-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 placeholder-white/60"
              placeholder={t.fullNamePlaceholder}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">{t.phone}</label>
            <input
              type="tel"
              value={customerInfo.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              className="w-full p-3 bg-red-700 text-white border border-red-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 placeholder-white/60"
              placeholder={t.phonePlaceholder}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">
              {t.email}{' '}
              <span className="text-gray-500 text-xs">{t.optional}</span>
            </label>
            <input
              type="email"
              value={customerInfo.email}
              onChange={(e) => handleChange('email', e.target.value)}
              className="w-full p-3 bg-red-700 text-white border border-red-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 placeholder-white/60"
              placeholder={t.emailPlaceholder}
            />
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">{t.weddingSection}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">{t.location}</label>
            <input
              type="text"
              value={customerInfo.location || ''}
              onChange={(e) => handleChange('location', e.target.value)}
              className="w-full p-3 bg-red-700 text-white border border-red-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 placeholder-white/60"
              placeholder={t.locationPlaceholder}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">
              {t.groomName}{' '}
              <span className="text-gray-500 text-xs">{t.optional}</span>
            </label>
            <input
              type="text"
              value={customerInfo.groomName || ''}
              onChange={(e) => handleChange('groomName', e.target.value)}
              className="w-full p-3 bg-red-700 text-white border border-red-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 placeholder-white/60"
              placeholder={t.groomPlaceholder}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">
              {t.brideName}{' '}
              <span className="text-gray-500 text-xs">{t.optional}</span>
            </label>
            <input
              type="text"
              value={customerInfo.brideName || ''}
              onChange={(e) => handleChange('brideName', e.target.value)}
              className="w-full p-3 bg-red-700 text-white border border-red-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 placeholder-white/60"
              placeholder={t.bridePlaceholder}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">
              {t.hallName}{' '}
              <span className="text-gray-500 text-xs">{t.optional}</span>
            </label>
            <input
              type="text"
              value={customerInfo.hallName || ''}
              onChange={(e) => handleChange('hallName', e.target.value)}
              className="w-full p-3 bg-red-700 text-white border border-red-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 placeholder-white/60"
              placeholder={t.hallPlaceholder}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
