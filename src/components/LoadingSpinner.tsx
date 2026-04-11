'use client';

import React from 'react';
import Image from 'next/image';

const LoadingSpinner = ({ 
  size = 'medium', 
  text = 'جاري التحميل...',
  fullScreen = false 
}: {
  size?: 'small' | 'medium' | 'large';
  text?: string;
  fullScreen?: boolean;
}) => {
  const sizeClasses = {
    small: 'w-12 h-12',
    medium: 'w-20 h-20',
    large: 'w-32 h-32'
  };

  const logoSizeClasses = {
    small: 'w-8 h-8',
    medium: 'w-12 h-12',
    large: 'w-16 h-16'
  };

  const textSizeClasses = {
    small: 'text-sm',
    medium: 'text-lg',
    large: 'text-xl'
  };

  const containerClasses = fullScreen 
    ? 'fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900'
    : 'flex items-center justify-center min-h-screen w-full';

  return (
    <div className={containerClasses}>
      <div className="flex flex-col items-center justify-center space-y-6 space-x-reverse">
        {/* Logo container with smooth rotation */}
        <div className="relative">
          {/* Rotating ring background */}
          <div className={`${sizeClasses[size]} rounded-full border-4 border-transparent border-t-blue-500 border-r-purple-500 border-b-pink-500 animate-spin`}></div>
          
          {/* Logo in center (not rotating) */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className={`${logoSizeClasses[size]} bg-white rounded-full p-1 shadow-lg`}>
              <Image
                src="/logo.png"
                alt="KONICA"
                width={size === 'small' ? 24 : size === 'medium' ? 40 : 56}
                height={size === 'small' ? 24 : size === 'medium' ? 40 : 56}
                className="w-full h-full object-contain"
              />
            </div>
          </div>
          
          {/* Orbiting dots */}
          <div className={`absolute inset-0 ${sizeClasses[size]}`}>
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1">
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-ping"></div>
            </div>
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1">
              <div className="w-2 h-2 bg-purple-400 rounded-full animate-ping" style={{ animationDelay: '0.3s' }}></div>
            </div>
            <div className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1">
              <div className="w-2 h-2 bg-pink-400 rounded-full animate-ping" style={{ animationDelay: '0.6s' }}></div>
            </div>
            <div className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-1">
              <div className="w-2 h-2 bg-yellow-400 rounded-full animate-ping" style={{ animationDelay: '0.9s' }}></div>
            </div>
          </div>
        </div>
        
        {/* Loading text with gradient */}
        <div className={`text-center ${textSizeClasses[size]}`}>
          <div className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent font-bold animate-pulse">
            {text}
          </div>
        </div>
        
        {/* Loading dots */}
        <div className="flex space-x-2 space-x-reverse">
          <div className="w-3 h-3 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
          <div className="w-3 h-3 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></div>
          <div className="w-3 h-3 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></div>
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner;
