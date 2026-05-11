'use client';

import React from 'react';
import Image from 'next/image';

// Add shimmer animation
const shimmerAnimation = `
  @keyframes shimmer {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(100%); }
  }
  .animate-shimmer {
    animation: shimmer 2s infinite;
  }
`;

// Inject shimmer styles
if (typeof window !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = shimmerAnimation;
  document.head.appendChild(style);
}

const LoadingSpinner = ({ 
  size = 'medium', 
  text = 'جاري التحميل...',
  fullScreen = false,
  isVisible = true,
  progress = 0 
}: {
  size?: 'small' | 'medium' | 'large';
  text?: string;
  fullScreen?: boolean;
  isVisible?: boolean;
  progress?: number;
}) => {
  const [shouldRender, setShouldRender] = React.useState(isVisible);
  
  React.useEffect(() => {
    if (isVisible) {
      setShouldRender(true);
    } else {
      const timer = setTimeout(() => {
        setShouldRender(false);
      }, 1500); // Wait for fade out animation
      return () => clearTimeout(timer);
    }
  }, [isVisible]);
  
  if (!shouldRender) return null;
  const sizeClasses = {
    small: 'w-16 h-16',
    medium: 'w-24 h-24',
    large: 'w-40 h-40'
  };

  const logoSizeClasses = {
    small: 'w-10 h-10',
    medium: 'w-16 h-16',
    large: 'w-20 h-20'
  };

  const textSizeClasses = {
    small: 'text-base',
    medium: 'text-xl',
    large: 'text-2xl'
  };

  const containerClasses = fullScreen 
    ? `fixed inset-0 z-[99999] flex items-center justify-center bg-gradient-to-br from-[#003049] via-[#780000] to-[#003049] backdrop-blur-sm transition-opacity duration-1500 ease-in-out ${isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`
    : `flex items-center justify-center min-h-screen w-full bg-gradient-to-br from-[#FDF0D5] to-[#669BBC]/20 transition-opacity duration-1500 ease-in-out ${isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`;

  return (
    <div className={containerClasses}>
      <div className={`flex flex-col items-center justify-center space-y-6 space-x-reverse transition-opacity duration-1000 ease-in-out ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
        {/* Logo container with smooth rotation */}
        <div className="relative">
          {/* Rotating ring background */}
          <div className={`${sizeClasses[size]} rounded-full border-4 border-transparent border-t-[#669BBC] border-[#C1121F] border-b-[#003049] animate-spin shadow-2xl shadow-[#669BBC]/20`}></div>
          
          {/* Logo in center (not rotating) */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className={`${logoSizeClasses[size]} bg-gradient-to-br from-slate-800 to-slate-900 rounded-full p-2 shadow-2xl shadow-black/50 border border-white/80`}>
              <Image
                src="https://res.cloudinary.com/ddltz8kza/image/upload/v1778378807/logo_white2_ugn1rl.png"
                alt="KONICA"
                width={size === 'small' ? 32 : size === 'medium' ? 48 : 64}
                height={size === 'small' ? 32 : size === 'medium' ? 48 : 64}
                className="w-full h-full object-contain"
              />
            </div>
          </div>
          
          {/* Orbiting dots */}
          <div  className={`absolute inset-0 ${sizeClasses[size]}`}>
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1">
              <div className="w-3 h-3 bg-[#669BBC] rounded-full animate-ping shadow-lg shadow-[#669BBC]/50"></div>
            </div>
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1">
              <div className="w-3 h-3 bg-[#C1121F] rounded-full animate-ping shadow-lg shadow-[#C1121F]/50" style={{ animationDelay: '0.3s' }}></div>
            </div>
            <div className="absolute left-0 top-1/2  transform -translate-y-1/2 -translate-x-1">
              <div className="w-3 h-3 bg-[#003049] rounded-full animate-ping shadow-lg shadow-[#003049]/50" style={{ animationDelay: '0.6s' }}></div>
            </div>
            <div className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-1">
              <div className="w-3 h-3 bg-[#FDF0D5] rounded-full animate-ping shadow-lg shadow-[#FDF0D5]/50" style={{ animationDelay: '0.9s' }}></div>
            </div>
          </div>
        </div>
        
        {/* Loading text with gradient */}
        <div className={`text-center ${textSizeClasses[size]}`}>
          <div className="relative inline-block">
            <div className="absolute inset-0 bg-gradient-to-r from-[#669BBC] via-[#C1121F] to-[#003049] blur-xl opacity-70 animate-pulse"></div>
            <div className="relative bg-gradient-to-r from-[#FDF0D5] via-[#669BBC] to-[#C1121F] bg-clip-text text-transparent font-black tracking-wider animate-pulse drop-shadow-2xl">
              {text}
            </div>
          </div>
        </div>
        
        {/* Progress bar */}
        {progress > 0 && (
          <div className="w-full max-w-xs">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[#FDF0D5] text-sm font-medium">Loading Progress</span>
              <span className="text-[#669BBC] text-sm font-bold">{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-[#003049]/30 rounded-full h-3 overflow-hidden backdrop-blur-sm border border-[#669BBC]/20">
              <div 
                className="h-full bg-gradient-to-r from-[#669BBC] via-[#C1121F] to-[#003049] rounded-full transition-all duration-300 ease-out relative overflow-hidden"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
              </div>
            </div>
          </div>
        )}
        
        {/* Loading dots */}
        <div className="flex space-x-5">
          <div className="w-4 h-4 bg-[#669BBC] rounded-full animate-bounce shadow-lg shadow-[#669BBC]/30" style={{ animationDelay: '0s' }}></div>
          <div className="w-4 h-4 bg-[#C1121F] rounded-full animate-bounce shadow-lg shadow-[#C1121F]/30" style={{ animationDelay: '0.15s' }}></div>
          <div className="w-4 h-4 bg-[#003049] rounded-full animate-bounce shadow-lg shadow-[#003049]/30" style={{ animationDelay: '0.3s' }}></div>
          <div className="w-4 h-4 bg-[#FDF0D5] rounded-full animate-bounce shadow-lg shadow-[#FDF0D5]/30" style={{ animationDelay: '0.45s' }}></div>
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner;
