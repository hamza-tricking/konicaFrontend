'use client';

interface RecentActivitiesProps {
  activities: Array<{
    id: number;
    title: string;
    subtitle: string;
    time: string;
    color: string;
  }>;
}

export const RecentActivities: React.FC<RecentActivitiesProps> = ({ activities }) => {
  return (
    <div className="space-y-4">
      {activities.map((activity, index) => (
        <div key={activity.id} className="flex items-start space-x-3 space-x-reverse ">
          <div className={`w-2 h-2 ${activity.color} rounded-full mt-2`}></div>
          <div className="flex-1">
            <p className="text-sm font-medium text-white">{activity.title}</p>
            <p className="text-xs text-white/70">{activity.subtitle}</p>
            <p className="text-xs text-white/50">{activity.time}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default RecentActivities;
