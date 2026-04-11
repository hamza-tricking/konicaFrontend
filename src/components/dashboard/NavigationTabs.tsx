'use client';

interface TabItem {
  id: 'overview' | 'reservations' | 'orders' | 'users' | 'packages' | 'services' | 'events' | 'finance' | 'history' | 'notifications';
  label: string;
  icon: string;
}

interface NavigationTabsProps {
  activeTab: string;
  userRole: string;
  onTabChange: (tabId: 'overview' | 'reservations' | 'orders' | 'users' | 'packages' | 'services' | 'events' | 'finance' | 'history' | 'notifications') => void;
}

const NavigationTabs: React.FC<NavigationTabsProps> = ({ activeTab, userRole, onTabChange }) => {
  // Define tabs based on user role
  const getTabsForRole = (role: string): TabItem[] => {
    if (role === 'admin') {
      return [
        { id: 'overview', label: '📊 نظرة عامة', icon: '📊' },
        { id: 'reservations', label: '🗂️ الحجوزات', icon: '🗂️' },
        { id: 'orders', label: '📋 الطلبات', icon: '📋' },
        { id: 'users', label: '👥 المستخدمين', icon: '👥' },
        { id: 'packages', label: '💰 الباقات', icon: '💰' },
        { id: 'services', label: '🎨 الخدمات الاضافية', icon: '🎨' },
        { id: 'events', label: '🎉 نوع المناسبات', icon: '🎉' },
        { id: 'finance', label: '💼 المالية', icon: '💼' },
        { id: 'history', label: '📜 التاريخ', icon: '📜' },
        { id: 'notifications', label: '🔔 الإشعارات', icon: '🔔' }
      ];
    } else if (role === 'sous admin') {
      return [
        { id: 'reservations', label: '🗂️ الحجوزات', icon: '🗂️' },
        { id: 'orders', label: '📋 الطلبات', icon: '📋' },
        { id: 'history', label: '📜 التاريخ', icon: '📜' },
        { id: 'notifications', label: '🔔 الإشعارات', icon: '🔔' }
      ];
    } else if (role === 'employer') {
      return [
        { id: 'overview', label: '📊 نظرة عامة', icon: '📊' },
        { id: 'reservations', label: '🗂️ حجوزاتي', icon: '🗂️' },
        { id: 'history', label: '� تاريخي', icon: '�' },
        { id: 'notifications', label: '🔔 إشعاراتي', icon: '🔔' }
      ];
    } else {
      return [
        { id: 'overview', label: '📊 نظرة عامة', icon: '📊' },
        { id: 'reservations', label: '🗂️ حجوزاتي', icon: '🗂️' },
        { id: 'history', label: '📜 تاريخي', icon: '📜' },
        { id: 'notifications', label: '� إشعاراتي', icon: '�' }
      ];
    }
  };

  const tabs = getTabsForRole(userRole);

  return (
    <div className="flex flex-wrap justify-center gap-4 mb-8">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`group relative px-6 py-3 rounded-xl font-semibold transition-all duration-500 transform hover:scale-105 ${
            activeTab === tab.id
              ? 'bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-white shadow-2xl scale-105'
              : 'bg-white/10 text-white/70 hover:bg-white/20 hover:text-white hover:shadow-xl'
          }`}
        >
          {tab.label}
          
          {/* Hover effects */}
          {activeTab !== tab.id && (
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          )}
        </button>
      ))}
    </div>
  );
};

export default NavigationTabs;
