'use client';

interface ActivityItem {
  id: number;
  title: string;
  subtitle: string;
  time: string;
  color: string;
}

interface RecentActivityProps {
  activities: ActivityItem[];
  title?: string;
}

const ActivityItem: React.FC<{ activity: ActivityItem }> = ({ activity }) => (
  <div className="group relative">
    <div className="absolute top-0 right-0 w-2 h-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 animate-pulse"></div>
    <div className="flex items-start space-x-3 space-x-reverse">
      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${activity.color} group-hover:scale-110 transition-transform duration-200`}>
        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-white group-hover:text-blue-300 transition-colors duration-200">
          {activity.title}
        </p>
        <p className="text-xs text-white/70 mt-1 truncate">
          {activity.subtitle}
        </p>
        <p className="text-xs text-white/50 mt-1">
          {activity.time}
        </p>
      </div>
    </div>
  </div>
);

const RecentActivity: React.FC<RecentActivityProps> = ({ 
  activities, 
  title = "النشاط الأخير" 
}) => {
  const getActivityIcon = (title: string) => {
    if (title.includes('حجز') || title.includes('حجز')) {
      return (
        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      );
    } else if (title.includes('دفع') || title.includes('مدفوع')) {
      return (
        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
        </svg>
      );
    } else if (title.includes('مستخدم') || title.includes('عميل')) {
      return (
        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
        </svg>
      );
    } else {
      return (
        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      );
    }
  };

  const getActivityColor = (color: string) => {
    return color;
  };

  const formatTimeAgo = (time: string) => {
    // Simple time formatting - in a real app, you'd calculate actual time differences
    return time;
  };

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        <div className="flex items-center space-x-2 space-x-reverse">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <span className="text-xs text-white/70">مباشر</span>
        </div>
      </div>
      
      {activities.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-white/50 text-sm">لا يوجد نشاط حديث</p>
        </div>
      ) : (
        <div className="space-y-4">
          {activities.map((activity) => (
            <div key={activity.id} className="group">
              <div className="flex items-start space-x-3 space-x-reverse">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getActivityColor(activity.color)} group-hover:scale-110 transition-transform duration-200`}>
                  {getActivityIcon(activity.title)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white group-hover:text-blue-300 transition-colors duration-200">
                    {activity.title}
                  </p>
                  <p className="text-xs text-white/70 mt-1 truncate">
                    {activity.subtitle}
                  </p>
                  <p className="text-xs text-white/50 mt-1">
                    {formatTimeAgo(activity.time)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {activities.length > 0 && (
        <div className="mt-4 pt-4 border-t border-white/10">
          <button className="text-sm text-blue-300 hover:text-blue-200 transition-colors duration-200">
            عرض جميع الأنشطة →
          </button>
        </div>
      )}
    </div>
  );
};

export default RecentActivity;
