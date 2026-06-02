'use client';

import {
  getReservationT,
  type ReservationLang,
} from './reservationTranslations';

interface AdditionalItem {
  name: string;
  price: number;
  quantity: number;
  serviceId?: string;
}

interface ExtraService {
  _id: string;
  name: string;
  description: string;
  photo?: string;
  isActive: boolean;
  price: number;
}

interface AdditionalItemsProps {
  lang?: ReservationLang;
  additionalItems: AdditionalItem[];
  extraServices: ExtraService[];
  onServiceToggle: (service: ExtraService) => void;
  onRemoveItem: (index: number) => void;
  clientNotes: string;
  onNotesChange: (notes: string) => void;
}

export const AdditionalItems: React.FC<AdditionalItemsProps> = ({
  lang = 'fr',
  additionalItems,
  extraServices,
  onServiceToggle,
  onRemoveItem,
  clientNotes,
  onNotesChange,
}) => {
  const { additional: t, currency } = getReservationT(lang);

  const isServiceSelected = (serviceId: string) => {
    return additionalItems.some((item) => item.serviceId === serviceId);
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">{t.title}</h2>

      <div className="space-y-4 mb-8">
        {extraServices.map((service) => {
          const isSelected = isServiceSelected(service._id);
          return (
            <div key={service._id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id={`service-${service._id}`}
                      checked={isSelected}
                      onChange={() => onServiceToggle(service)}
                      className="w-5 h-5 text-red-700 border-gray-300 rounded focus:ring-red-700"
                    />
                    <h3 className="font-semibold text-lg">{service.name}</h3>
                  </div>
                  {service.description && (
                    <p className="text-gray-600 mt-2 ps-8">{service.description}</p>
                  )}
                  <p className="text-red-700 font-medium mt-1 ps-8">
                    {service.price} {currency}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {additionalItems.length > 0 && (
        <div className="bg-gray-50 p-4 rounded-lg mb-6">
          <h3 className="font-semibold mb-3">{t.selectedServices}</h3>
          <div className="space-y-2">
            {additionalItems.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <span>{item.name}</span>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">
                    {t.priceTimes(item.price, item.quantity, item.price * item.quantity)}
                  </span>
                  <button
                    onClick={() => onRemoveItem(index)}
                    className="bg-red-500 text-white px-2 py-1 rounded text-sm hover:bg-red-600 transition-colors"
                  >
                    {t.delete}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="font-semibold mb-3">{t.notesTitle}</h3>
        <textarea
          value={clientNotes}
          onChange={(e) => onNotesChange(e.target.value)}
          rows={4}
          className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-700"
          placeholder={t.notesPlaceholder}
        />
      </div>
    </div>
  );
};
