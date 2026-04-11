'use client';

import React from 'react';

interface Service {
  icon: string;
  title: string;
  description: string;
  image: string;
}

interface ServicesProps {
  services: Service[];
}

const Services: React.FC<ServicesProps> = ({ services }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
      {services.map((service, index) => (
        <div
          key={index}
          className="group relative"
          style={{
            animation: `fadeInUp 0.8s ease-out ${0.2 + index * 0.1}s forwards`
          }}
        >
          {/* Card container with advanced glass morphism */}
          <div className="relative bg-gradient-to-br from-white/15 via-white/10 to-white/5 backdrop-blur-2xl rounded-3xl border border-white/30 shadow-2xl p-8 hover:from-white/25 hover:via-white/15 hover:to-white/10 hover:shadow-4xl hover:scale-105 transition-all duration-700 cursor-pointer overflow-hidden">
            
            {/* Animated background particles */}
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-2 right-2 w-4 h-4 bg-blue-400 rounded-full animate-pulse"></div>
              <div className="absolute top-8 left-4 w-3 h-3 bg-purple-400 rounded-full animate-ping" style={{ animationDelay: '0.5s' }}></div>
              <div className="absolute bottom-6 right-6 w-2 h-2 bg-pink-400 rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
              <div className="absolute bottom-2 left-2 w-3 h-3 bg-blue-300 rounded-full animate-ping" style={{ animationDelay: '1.5s' }}></div>
            </div>
            
            {/* Modern icon container */}
            <div className="relative mx-auto mb-8">
              <div className="relative inline-block">
                {/* Background circle */}
                <div className="absolute inset-0 w-24 h-24 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-full shadow-2xl group-hover:shadow-3xl group-hover:scale-110 transition-all duration-500"></div>
                
                {/* Inner circle */}
                <div className="absolute inset-2 w-20 h-20 bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 rounded-full flex items-center justify-center">
                  <span className="text-4xl text-white filter drop-shadow-lg group-hover:scale-125 transition-transform duration-300">{service.icon}</span>
                </div>
                
                {/* Rotating ring */}
                <div className="absolute inset-0 w-24 h-24 border-4 border-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text rounded-full opacity-0 group-hover:opacity-30 transition-all duration-500">
                  <div className="absolute inset-0 w-24 h-24 border-4 border-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text rounded-full animate-spin" style={{ animationDuration: '4s' }}></div>
                </div>
                
                {/* Glow effect */}
                <div className="absolute inset-0 w-24 h-24 bg-gradient-to-br from-blue-400/40 via-purple-400/40 to-pink-400/40 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              </div>
            </div>
            
            {/* Enhanced text with gradient effects */}
            <div className="relative text-center">
              <h3 className="text-2xl font-bold mb-4 bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent group-hover:from-blue-200 group-hover:via-purple-200 group-hover:to-pink-200 transition-all duration-500">
                {service.title}
              </h3>
              <p className="text-white/80 text-sm leading-relaxed group-hover:text-white/95 transition-colors duration-500">
                {service.description}
              </p>
            </div>
            
            {/* Advanced hover overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 via-purple-500/20 to-pink-500/20 opacity-0 group-hover:opacity-100 transition-all duration-700 rounded-3xl"></div>
            
            {/* Shimmer effect on hover */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-1000 -translate-x-full group-hover:translate-x-full rounded-3xl"></div>
          </div>
          
          {/* Floating effect */}
          <div className="absolute -inset-4 bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-all duration-700"></div>
        </div>
      ))}
    </div>
  );
};

export default Services;
