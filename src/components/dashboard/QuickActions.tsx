'use client';

interface QuickActionData {
  title: string;
  description: string;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  action: string;
}

interface QuickActionsProps {
  actions: QuickActionData[];
  onActionClick: (action: string) => void;
  title?: string;
  columns?: 1 | 2 | 3 | 4;
}

const QuickActionButton: React.FC<{
  title: string;
  description: string;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  action: string;
  onAction: (action: string) => void;
}> = ({ title, description, icon, iconBg, iconColor, action, onAction }) => (
  <button 
    onClick={() => onAction(action)}
    className="relative group w-full text-left"
  >
    <div className={`absolute inset-0 ${iconBg} rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-all duration-500`}></div>
    <div className="relative bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:bg-white/20 hover:shadow-2xl transition-all duration-500 text-center">
      <div className={`w-12 h-12 ${iconBg} rounded-2xl flex items-center justify-center mb-4 mx-auto group-hover:scale-110 transition-transform duration-300`}>
        <div className={iconColor}>{icon}</div>
      </div>
      <p className="font-medium text-white">{title}</p>
      <p className="text-sm text-white/70">{description}</p>
    </div>
  </button>
);

export const QuickActions: React.FC<QuickActionsProps> = ({ 
  actions, 
  onActionClick, 
  title = "إجراءات سريعة",
  columns = 2 
}) => {
  const getGridCols = () => {
    switch (columns) {
      case 1:
        return 'grid-cols-1';
      case 2:
        return 'grid-cols-1 sm:grid-cols-2';
      case 3:
        return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
      case 4:
        return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';
      default:
        return 'grid-cols-1 sm:grid-cols-2';
    }
  };

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        <div className="flex items-center space-x-2 space-x-reverse">
          <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
          <span className="text-xs text-white/70">سريع</span>
        </div>
      </div>
      <div className={`grid ${getGridCols()} gap-4`}>
        {actions.map((action, index) => (
          <QuickActionButton
            key={index}
            title={action.title}
            description={action.description}
            icon={action.icon}
            iconBg={action.iconBg}
            iconColor={action.iconColor}
            action={action.action}
            onAction={onActionClick}
          />
        ))}
      </div>
      
      {actions.length === 0 && (
        <div className="text-center py-8">
          <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <p className="text-white/50 text-sm">لا توجد إجراءات سريعة متاحة</p>
        </div>
      )}
    </div>
  );
};

export default QuickActions;
