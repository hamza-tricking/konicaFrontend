interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  isLoading?: boolean;
}

export default function SectionHeader({ title, subtitle, isLoading = false }: SectionHeaderProps) {
  return (
    <div className={`text-center mb-24 ${!isLoading ? 'animate-fade-in-up' : ''}`} style={{ animation: 'fadeInUp 0.8s ease-out forwards' }}>
      <h2 className="text-6xl md:text-7xl font-bold relative mb-8">
        <span className="bg-gradient-to-r from-blue-300 via-purple-300 to-pink-300 bg-clip-text text-transparent drop-shadow-3xl filter">
          {title}
        </span>
        {/* Animated background glow */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 blur-3xl -z-10 animate-pulse"></div>
      </h2>
      {/* Enhanced decorative elements */}
      <div className="relative flex items-center justify-center gap-4">
        <div className="w-20 h-0.5 bg-gradient-to-r from-transparent via-blue-400 to-purple-400"></div>
        <div className="w-3 h-3 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full animate-pulse"></div>
        <div className="w-20 h-0.5 bg-gradient-to-r from-purple-400 via-pink-400 to-transparent"></div>
      </div>
      {/* Subtitle */}
      {subtitle && (
        <p className="text-xl text-white/70 mt-6 font-light tracking-wide">
          {subtitle}
        </p>
      )}
    </div>
  );
}
