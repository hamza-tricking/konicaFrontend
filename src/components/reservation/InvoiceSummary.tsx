'use client';

import {
  getReservationT,
  type ReservationLang,
} from './reservationTranslations';

interface Invoice {
  packPrice: number;
  additionalItemsTotal: number;
  discount: number;
  totalPrice: number;
}

interface InvoiceSummaryProps {
  lang?: ReservationLang;
  invoice: Invoice;
  selectedPackNames?: string[];
}

export const InvoiceSummary: React.FC<InvoiceSummaryProps> = ({
  lang = 'fr',
  invoice,
  selectedPackNames,
}) => {
  const { invoice: t, currency } = getReservationT(lang);

  return (
    <div className="bg-gray-50 p-6 rounded-lg">
      <h3 className="text-xl font-bold mb-4">{t.title}</h3>

      <div className="space-y-3">
        {selectedPackNames && selectedPackNames.length > 0 && (
          <div className="flex justify-between">
            <span>{t.selectedPack}</span>
            <span className="font-semibold text-right">
              {selectedPackNames.join(', ')}
            </span>
          </div>
        )}

        <div className="flex justify-between">
          <span>{t.packPrice}</span>
          <span className="font-semibold">{invoice.packPrice} {currency}</span>
        </div>

        <div className="flex justify-between">
          <span>{t.extrasTotal}</span>
          <span className="font-semibold">{invoice.additionalItemsTotal} {currency}</span>
        </div>

        <div className="flex justify-between">
          <span>{t.discount}</span>
          <span className="font-semibold">{invoice.discount} {currency}</span>
        </div>

        <div className="border-t pt-3">
          <div className="flex justify-between text-lg font-bold">
            <span>{t.total}</span>
            <span className="text-red-700">{invoice.totalPrice} {currency}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
