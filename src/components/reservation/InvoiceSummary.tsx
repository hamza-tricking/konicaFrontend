'use client';

interface Invoice {
  packPrice: number;
  additionalItemsTotal: number;
  discount: number;
  totalPrice: number;
}

interface InvoiceSummaryProps {
  invoice: Invoice;
  selectedPackName?: string;
}

export const InvoiceSummary: React.FC<InvoiceSummaryProps> = ({
  invoice,
  selectedPackName
}) => {
  return (
    <div className="bg-gray-50 p-6 rounded-lg">
      <h3 className="text-xl font-bold mb-4">ملخص الفاتورة</h3>
      
      <div className="space-y-3">
        {selectedPackName && (
          <div className="flex justify-between">
            <span>الباقة المختارة:</span>
            <span className="font-semibold">{selectedPackName}</span>
          </div>
        )}
        
        <div className="flex justify-between">
          <span>سعر الباقة:</span>
          <span className="font-semibold">{invoice.packPrice} دج</span>
        </div>
        
        <div className="flex justify-between">
          <span>إجمالي الإضافات:</span>
          <span className="font-semibold">{invoice.additionalItemsTotal} دج</span>
        </div>
        
        <div className="flex justify-between">
          <span>الخصم:</span>
          <span className="font-semibold">{invoice.discount} دج</span>
        </div>
        
        <div className="border-t pt-3">
          <div className="flex justify-between text-lg font-bold">
            <span>الإجمالي:</span>
            <span className="text-blue-900">{invoice.totalPrice} دج</span>
          </div>
        </div>
      </div>
    </div>
  );
};
