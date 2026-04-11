'use client';

interface StatsStoryProps {
  stat: {
    id: string;
    title: string;
    value: string;
    icon: React.ReactNode;
    gradientColors: string;
    badgeColor: string;
  };
}

export const StatsStory: React.FC<StatsStoryProps> = ({ stat }) => {
  return (
    <div className="relative group">
      <div className={`absolute -inset-4 bg-gradient-to-br ${stat.gradientColors} rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-all duration-700`}></div>
      <div className="relative bg-gradient-to-br from-white/15 via-white/10 to-white/5 backdrop-blur-2xl rounded-3xl border border-white/30 shadow-2xl p-6 hover:from-white/25 hover:via-white/15 hover:to-white/10 hover:shadow-4xl transition-all duration-700">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-white">{stat.title}</p>
          </div>
          <div className={`absolute -bottom-1 -right-1 w-5 h-5 ${stat.badgeColor} rounded-full flex items-center justify-center`}>
            <span className="text-white text-xs font-bold p-2">{stat.value}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatsStory;
