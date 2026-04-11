'use client';

import React from 'react';

interface Package {
  id: string;
  name: string;
  price: string;
  features: string[];
  popular: boolean;
}

interface PackagesProps {
  packages: Package[];
  onSelectPackage: (id: string) => void;
}

const Packages: React.FC<PackagesProps> = ({ packages, onSelectPackage }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {packages.map((pkg, index) => (
        <div
          key={pkg.id}
          className="group relative"
          style={{
            animation: `fadeInUp 0.8s ease-out ${0.2 + index * 0.1}s forwards`
          }}
        >
          {/* Simple floating aura */}
          <div className="absolute -inset-4 bg-gradient-to-br from-blue-500/15 via-purple-500/15 to-pink-500/15 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-all duration-700"></div>
          
          {/* Main card container */}
          <div className="relative bg-gradient-to-br from-white/15 via-white/10 to-white/5 backdrop-blur-xl rounded-2xl border border-white/30 shadow-xl p-6 hover:from-white/25 hover:via-white/15 hover:to-white/10 hover:shadow-2xl hover:scale-105 transition-all duration-700 cursor-pointer overflow-hidden">
            
            {/* Minimal background particles */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-2 right-2 w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
              <div className="absolute bottom-3 left-3 w-2 h-2 bg-purple-400 rounded-full animate-ping" style={{ animationDelay: '0.6s' }}></div>
            </div>
            
            {/* Popular badge */}
            {pkg.popular && (
              <div className="absolute top-2 left-2 z-20">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-amber-400 rounded-full blur-lg animate-pulse"></div>
                  <div className="relative bg-gradient-to-r from-yellow-400 to-amber-500 text-yellow-900 px-3 py-1 rounded-full text-xs font-bold shadow-xl border border-yellow-300/50">
                    الأكثر شهرة
                  </div>
                </div>
              </div>
            )}
            
            {/* Package header */}
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold mb-3 bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent group-hover:from-blue-200 group-hover:via-purple-200 group-hover:to-pink-200 transition-all duration-500">
                {pkg.name}
              </h3>
              
              {/* Price display */}
              <div className="relative inline-block">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400/30 via-purple-400/30 to-pink-400/30 rounded-xl blur-lg group-hover:blur-xl transition-all duration-500"></div>
                <p className="relative text-3xl font-bold bg-gradient-to-r from-blue-200 via-purple-200 to-pink-200 bg-clip-text text-transparent drop-shadow-lg">
                  {pkg.price}
                </p>
              </div>
            </div>
            
            {/* Features list */}
            <ul className="space-y-3 mb-6">
              {pkg.features.map((feature, featureIndex) => (
                <li 
                  key={featureIndex} 
                  className="group/item flex items-center p-2 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300"
                  style={{
                    animation: `fadeInUp 0.6s ease-out ${0.6 + index * 0.1 + featureIndex * 0.1}s forwards`
                  }}
                >
                  <div className="relative ml-3">
                    <div className="absolute inset-0 bg-gradient-to-br from-green-400 to-emerald-400 rounded-full blur-md opacity-0 group-hover/item:opacity-100 transition-opacity duration-300"></div>
                    <svg className="relative w-5 h-5 text-green-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-white/90 font-medium group-hover/item:text-white transition-colors duration-300 text-sm">
                    {feature}
                  </span>
                </li>
              ))}
            </ul>
            
            {/* CTA button */}
            <button 
              onClick={() => onSelectPackage(pkg.id)}
              className="group/btn relative w-full py-3 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-white rounded-xl font-bold hover:from-blue-600 hover:via-purple-600 hover:to-pink-600 transition-all duration-500 shadow-lg hover:shadow-xl hover:scale-105 overflow-hidden"
            >
              <span className="relative z-10">اختر هذه الباقة</span>
              
              {/* Shimmer effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover/btn:opacity-100 transition-all duration-1000 -translate-x-full group-hover/btn:translate-x-full"></div>
              
              {/* Glow effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-400/40 via-purple-400/40 to-pink-400/40 blur-lg opacity-0 group-hover/btn:opacity-100 transition-opacity duration-500"></div>
            </button>
            
            {/* Hover overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-all duration-700 rounded-2xl"></div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Packages;
