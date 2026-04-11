'use client';

interface StatStoryProps {
  id: string;
  title: string;
  value: string;
  icon: React.ReactNode;
  gradientColors: string;
  badgeColor: string;
  onClick: () => void;
}

interface StatDetailModalProps {
  selectedStat: string | null;
  onClose: () => void;
  statsData: any[];
  reservations: any[];
}

// Stats Story Component
const StatStory = ({ 
  id, 
  title, 
  value, 
  icon, 
  gradientColors, 
  badgeColor, 
  onClick 
}: StatStoryProps) => (
  <div 
    onClick={onClick}
    className="flex flex-col items-center cursor-pointer group"
  >
    <div className="relative">
      <div className={`w-14 h-14 bg-gradient-to-tr ${gradientColors} rounded-full p-0.5`}>
        <div className="w-full h-full bg-white rounded-full p-0.5">
          <div className={`w-full h-full bg-gradient-to-tr ${gradientColors} rounded-full flex items-center justify-center`}>
            {icon}
          </div>
        </div>
      </div>
    
    </div>
    <p className="text-xs text-white mt-1 text-center">{title}</p>
  </div>
);

// Stat Detail Modal Component
const StatDetailModal = ({ selectedStat, onClose, statsData, reservations }: StatDetailModalProps) => {
  if (!selectedStat) return null;

  const getStatValue = (statId: string) => {
    const stat = statsData.find(s => s.id === statId);
    return stat?.value || '0';
  };

  return (
    <div className="fixed inset-0 bg-black/40 bg-opacity-50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-xl font-bold text-gray-900">
            {selectedStat === 'bookings' && 'تفاصيل الحجوزات'}
            {selectedStat === 'packages' && 'تفاصيل الباقات'}
            {selectedStat === 'customers' && 'تفاصيل العملاء'}
            {selectedStat === 'revenue' && 'تفاصيل الإيرادات'}
          </h3>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        {selectedStat === 'bookings' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">إجمالي الحجوزات</span>
              <span className="text-2xl font-bold text-blue-600">{getStatValue('bookings')}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">هذا الشهر</span>
              <span className="text-green-600 text-sm">+12%</span>
            </div>
            <div className="border-t pt-4">
              <p className="text-sm text-gray-600 mb-2">آخر الحجوزات:</p>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {reservations.slice(0, 5).map((reservation: any, index: number) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span>{reservation.customerName || reservation.groomName} - {reservation.pack?.name || reservation.typePhotographie?.name}</span>
                    <span className="text-gray-500">منذ دقائق</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {selectedStat === 'packages' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">الباقات النشطة</span>
              <span className="text-2xl font-bold text-purple-600">{getStatValue('packages')}</span>
            </div>
            <div className="border-t pt-4">
              <p className="text-sm text-gray-600 mb-2">الباقات المتاحة:</p>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {reservations
                  .filter((res: any, index: number, self: any[]) => 
                    res.pack?.name && self.findIndex(r => r.pack?.name === res.pack?.name) === index
                  )
                  .map((reservation: any, index: number) => (
                    <div key={index} className="flex justify-between text-sm p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <span className="font-medium">{reservation.pack?.name}</span>
                      <span className="text-purple-600 font-bold">
                        {reservation.pack?.price ? `${reservation.pack.price.toLocaleString()} د.ج` : 'سعر غير محدد'}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {selectedStat === 'customers' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">إجمالي العملاء</span>
              <span className="text-2xl font-bold text-green-600">{getStatValue('customers')}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">هذا الشهر</span>
              <span className="text-green-600 text-sm">+8%</span>
            </div>
            <div className="border-t pt-4">
              <p className="text-sm text-gray-600 mb-2">العملاء الجدد:</p>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>سارة محمد</span>
                  <span className="text-gray-500">منذ 3 ساعات</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>أحمد علي</span>
                  <span className="text-gray-500">منذ يوم</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {selectedStat === 'revenue' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">إجمالي الإيرادات</span>
              <span className="text-2xl font-bold text-yellow-600">48,500 ريال</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">هذا الشهر</span>
              <span className="text-green-600 text-sm">+15%</span>
            </div>
            <div className="border-t pt-4">
              <p className="text-sm text-gray-600 mb-2">آخر الدفعات:</p>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>حجز #1250</span>
                  <span className="text-green-600">5,000 ريال</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>حجز #1249</span>
                  <span className="text-green-600">3,000 ريال</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

interface StatsCardsProps {
  statsData: any[];
  reservations: any[];
  selectedStat: string | null;
  onStatClick: (statId: string) => void;
  onModalClose: () => void;
}

export const StatsCards: React.FC<StatsCardsProps> = ({ 
  statsData, 
  reservations, 
  selectedStat, 
  onStatClick, 
  onModalClose 
}) => {
  return (
    <>
      {/* Stats Stories - Instagram Style */}
      <div className="mb-8">
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20">
          <div className="flex gap-4 overflow-x-auto pb-2">
            {statsData.map((stat) => (
              <StatStory
                key={stat.id}
                {...stat}
                onClick={() => onStatClick(stat.id)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Stat Detail Modal */}
      <StatDetailModal
        selectedStat={selectedStat}
        onClose={onModalClose}
        statsData={statsData}
        reservations={reservations}
      />
    </>
  );
};

export default StatsCards;
