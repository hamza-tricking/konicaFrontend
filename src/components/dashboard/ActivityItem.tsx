'use client';

interface ActivityDataProps {
  title: string;
  subtitle: string;
  time: string;
  color: string;
}

export const ActivityItem: React.FC<ActivityDataProps> = ({ title, subtitle, time, color }) => {
  return (
    <div className="flex items-start space-x-3 space-x-reverse ">
      <div className={`w-2 h-2 ${color} rounded-full mt-2`}></div>
      <div className="flex-1">
        <p className="text-sm font-medium text-white">{title}</p>
        <p className="text-xs text-white/70">{subtitle}</p>
        <p className="text-xs text-white/50">{time}</p>
      </div>
    </div>
  );
};

export default ActivityItem;
