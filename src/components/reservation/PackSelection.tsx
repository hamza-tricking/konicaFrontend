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
  selectedPack: string;
  onPackSelect: (packId: string) => void;
}

export const PackSelection: React.FC<PackSelectionProps> = ({
  lang = 'fr',
  packs,
  selectedPack,
  onPackSelect,
}) => {
  const { pack: t, currency } = getReservationT(lang);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">{t.title}</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {packs.map((pack) => (
          <div
            key={pack._id}
            onClick={() => onPackSelect(pack._id)}
            className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
              selectedPack === pack._id
                ? 'border-red-700 bg-red-50'
                : 'border-gray-300 hover:border-gray-400'
            }`}
          >
            <h3 className="font-bold text-lg mb-2">{pack.name}</h3>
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
        ))}
      </div>
    </div>
  );
};
