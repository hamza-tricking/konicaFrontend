'use client';

import React from 'react';

interface BrandFeature {
  icon: string;
  title: string;
  description: string;
  image: string;
}

interface BrandFeaturesProps {
  features: BrandFeature[];
}

const BrandFeatures: React.FC<BrandFeaturesProps> = ({ features }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {features.map((feature, index) => (
        <div
          key={index}
          className="group relative bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 rounded-2xl p-6 border border-purple-500/20 hover:border-purple-400/40 transition-all duration-500 overflow-hidden"
          style={{
            animation: `fadeInUp 0.8s ease-out ${0.4 + index * 0.15}s forwards`
          }}
        >
          {/* Background glow effect */}
          <div className="absolute inset-0 bg-gradient-to-br from-purple-600/10 via-pink-600/10 to-blue-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
          
          {/* Icon container with unique design */}
          <div className="relative mb-4 inline-block">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-600 via-pink-600 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300">
              <span className="text-3xl filter drop-shadow-lg">{feature.icon}</span>
            </div>
            {/* Rotating border effect */}
            <div className="absolute inset-0 w-16 h-16 border-2 border-purple-400/30 rounded-2xl group-hover:border-purple-400/60 transition-all duration-300">
              <div className="absolute inset-0 border-2 border-pink-400/30 rounded-2xl group-hover:border-pink-400/60 transition-all duration-300" style={{ animationDelay: '0.1s' }}></div>
            </div>
          </div>
          
          {/* Content with modern typography */}
          <div className="relative z-10">
            <h3 className="text-xl font-bold text-white mb-3 group-hover:text-purple-200 transition-colors duration-300">
              {feature.title}
            </h3>
            <p className="text-gray-300 leading-relaxed group-hover:text-gray-200 transition-colors duration-300">
              {feature.description}
            </p>
          </div>
          
          {/* Decorative elements */}
          <div className="absolute top-4 right-4 w-2 h-2 bg-purple-400 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
          <div className="absolute bottom-4 left-4 w-3 h-3 bg-pink-400 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300" style={{ animationDelay: '0.2s' }}></div>
          
          {/* Hover line effect */}
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left"></div>
        </div>
      ))}
    </div>
  );
};

export default BrandFeatures;
