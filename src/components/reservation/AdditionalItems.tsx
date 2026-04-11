'use client';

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
  additionalItems: AdditionalItem[];
  extraServices: ExtraService[];
  onServiceToggle: (service: ExtraService) => void;
  onRemoveItem: (index: number) => void;
  clientNotes: string;
  onNotesChange: (notes: string) => void;
}

export const AdditionalItems: React.FC<AdditionalItemsProps> = ({
  additionalItems,
  extraServices,
  onServiceToggle,
  onRemoveItem,
  clientNotes,
  onNotesChange
}) => {
  const isServiceSelected = (serviceId: string) => {
    return additionalItems.some(item => item.serviceId === serviceId);
  };

  const handleCheckboxChange = (service: ExtraService) => {
    onServiceToggle(service);
  };
  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">الخدمات الإضافية</h2>
      
      {/* Extra Services Selection */}
      <div className="space-y-4 mb-8">
        {extraServices.map((service) => {
          const isSelected = isServiceSelected(service._id);
          return (
            <div key={service._id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 space-x-reverse">
                    <input
                      type="checkbox"
                      id={`service-${service._id}`}
                      checked={isSelected}
                      onChange={() => handleCheckboxChange(service)}
                      className="w-5 h-5 text-blue-900 border-gray-300 rounded focus:ring-blue-900"
                    />
                    <h3 className="font-semibold text-lg">{service.name}</h3>
                  </div>
                  {service.description && (
                    <p className="text-gray-600 mt-2 pr-8">{service.description}</p>
                  )}
                  <p className="text-blue-900 font-medium mt-1 pr-8">{service.price} دج</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Services Summary */}
      {additionalItems.length > 0 && (
        <div className="bg-gray-50 p-4 rounded-lg mb-6">
          <h3 className="font-semibold mb-3">الخدمات المختارة</h3>
          <div className="space-y-2">
            {additionalItems.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <span>{item.name}</span>
                <div className="flex items-center space-x-2 space-x-reverse">
                  <span className="text-gray-600 mx-2">
                    {item.price} دج × {item.quantity} = {item.price * item.quantity} دج
                  </span>
                  <button
                    onClick={() => onRemoveItem(index)}
                    className="bg-red-500 text-white px-2 py-1 rounded text-sm hover:bg-red-600 transition-colors"
                  >
                    حذف
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Client Notes */}
      <div>
        <h3 className="font-semibold mb-3">ملاحظات إضافية</h3>
        <textarea
          value={clientNotes}
          onChange={(e) => onNotesChange(e.target.value)}
          rows={4}
          className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900"
          placeholder="أي ملاحظات إضافية تود إضافتها..."
        />
      </div>
    </div>
  );
};
