'use client';

import React from 'react';

interface HeroButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
  animationDelay?: number;
}

const HeroButton: React.FC<HeroButtonProps> = ({ 
  onClick, 
  children, 
  variant = 'primary'
}) => {
  const baseClasses = "px-8 py-4 rounded-full font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-xl";
  
  const variantClasses = variant === 'primary' 
    ? "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
    : "bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white border border-white/30";

  return (
    <button
      onClick={onClick}
      className={`${baseClasses} ${variantClasses}`}
    >
      {children}
    </button>
  );
};

export default HeroButton;
