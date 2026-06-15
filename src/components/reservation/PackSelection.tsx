'use client';

import {
  getReservationT,
  type ReservationLang,
} from './reservationTranslations';

interface Pack {
  _id: string;
  name: string;
  description: string;
  price: number;
  features: string[];
  photo?: string;
}

interface PackSelectionProps {
  lang?: ReservationLang;
  packs: Pack[];
  selectedPacks: string[];
  onPackSelect: (packId: string) => void;
  onPackRemove: (packId: string) => void;
}

export const PackSelection: React.FC<PackSelectionProps> = ({
  lang = 'fr',
  packs,
  selectedPacks,
  onPackSelect,
  onPackRemove,
}) => {
  const { pack: t, currency } = getReservationT(lang);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">{t.title}</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {packs.map((pack) => {
          const isSelected = selectedPacks.includes(pack._id);
          return (
            <div
              key={pack._id}
              onClick={() => isSelected ? onPackRemove(pack._id) : onPackSelect(pack._id)}
              className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                isSelected
                  ? 'border-red-700 bg-red-50'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-lg">{pack.name}</h3>
                {isSelected && (
                  <span className="text-red-700 text-sm font-medium bg-red-100 px-2 py-1 rounded">
                    ✓ {lang === 'ar' ? 'محدد' : 'Sélectionné'}
                  </span>
                )}
              </div>
              <p className="text-gray-600 mb-3">{pack.description}</p>
              <div className="text-xl font-bold text-red-700 mb-3">
                {pack.price} {currency}
              </div>
              <ul className="space-y-1">
                {pack.features.map((feature, index) => (
                  <li key={index} className="text-sm text-gray-600 flex items-center">
                    <span className="text-green-500 mr-2">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Selected Packs Tags */}
      {selectedPacks.length > 0 && (
        <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-sm font-semibold text-gray-700 mb-3">
            {lang === 'ar' ? 'الباقات المحددة:' : 'Packs sélectionnés:'}
          </p>
          <div className="flex flex-wrap gap-2">
            {selectedPacks.map((packId) => {
              const pack = packs.find(p => p._id === packId);
              if (!pack) return null;
              return (
                <span
                  key={packId}
                  className="inline-flex items-center gap-2 bg-red-700 text-white px-3 py-1.5 rounded-full text-sm font-medium"
                >
                  {pack.name}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onPackRemove(packId);
                    }}
                    className="hover:bg-red-800 rounded-full p-0.5 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </span>
              );
            })}
          </div>
          <div className="mt-2 text-sm text-gray-500">
            {lang === 'ar'
              ? `الإجمالي: ${selectedPacks.reduce((sum, id) => {
                  const p = packs.find(pk => pk._id === id);
                  return sum + (p ? p.price : 0);
                }, 0)} ${currency}`
              : `Total: ${selectedPacks.reduce((sum, id) => {
                  const p = packs.find(pk => pk._id === id);
                  return sum + (p ? p.price : 0);
                }, 0)} ${currency}`
            }
          </div>
        </div>
      )}
    </div>
  );
};
