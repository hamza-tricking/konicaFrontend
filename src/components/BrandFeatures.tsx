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
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {features.map((feature, index) => (
        <div
          key={index}
          className="bg-white/10 backdrop-blur-md rounded-2xl overflow-hidden shadow-xl border border-white/20"
          style={{
            animation: `${index === 0 ? 'slideInLeft' : index === 1 ? 'fadeInUp' : 'slideInRight'} 0.8s ease-out ${0.6 + index * 0.2}s forwards`
          }}
        >
          <div className="h-48 overflow-hidden">
            <img
              src={`https://picsum.photos/seed/${feature.image}/400/200.jpg`}
              alt={feature.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
          <div className="p-6">
            <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
            <p className="text-white/80">{feature.description}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default BrandFeatures;
