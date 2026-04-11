'use client';

import React from 'react';

interface GalleryImage {
  id: number;
  title: string;
  category: string;
  image: string;
}

interface GalleryProps {
  images: GalleryImage[];
}

const Gallery: React.FC<GalleryProps> = ({ images }) => {
  return (
    <>
      {/* Mobile Layout - Vertical Stack */}
      <div className="md:hidden space-y-6">
        {images.map((image, index) => (
          <div
            key={image.id}
            className="relative group overflow-hidden rounded-3xl shadow-2xl transition-all duration-500"
            style={{
              animation: `slideInLeft 0.8s ease-out ${0.1 + index * 0.15}s forwards`
            }}
          >
            {/* Image Container */}
            <div className="relative h-80">
              <img
                src={image.image}
                alt={image.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = '';
                  e.currentTarget.style.display = 'none';
                }}
              />
              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent"></div>
            </div>
            
            {/* Content Overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-white mb-1">{image.title}</h3>
                  <p className="text-sm text-white/80">{image.category}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </button>
                  <button className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
            
            {/* Hover Effects */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 via-purple-500/20 to-pink-500/20 opacity-0 group-hover:opacity-100 transition-all duration-500"></div>
          </div>
        ))}
      </div>

      {/* Desktop/Tablet Layout - Grid */}
      <div className="hidden md:grid grid-cols-1 lg:grid-cols-3 gap-6">
        {images.map((image, index) => (
          <div
            key={image.id}
            className="relative group overflow-hidden rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
            style={{
              animation: `fadeInUp 0.6s ease-out ${0.1 + index * 0.1}s forwards`
            }}
          >
            <div className="aspect-w-4 aspect-h-3 h-64">
              <img
                src={image.image}
                alt={image.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = '';
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end">
              <div className="p-6 text-white">
                <p className="font-semibold text-lg">{image.title}</p>
                <p className="text-sm opacity-90">{image.category}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default Gallery;
