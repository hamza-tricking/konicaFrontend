'use client';

import { useEffect } from 'react';
import DotGrid from "@/components/test";
import Image from 'next/image';

// Add custom styles for blob animation
const blobAnimation = `
  @keyframes blob {
    0% {
      transform: translate(0px, 0px) scale(1);
    }
    33% {
      transform: translate(30px, -50px) scale(1.1);
    }
    66% {
      transform: translate(-20px, 20px) scale(0.9);
    }
    100% {
      transform: translate(0px, 0px) scale(1);
    }
  }
  .animate-blob {
    animation: blob 7s infinite;
  }
  .animation-delay-2000 {
    animation-delay: 2s;
  }
  .animation-delay-4000 {
    animation-delay: 4s;
  }
  .animation-delay-6000 {
    animation-delay: 6s;
  }
`;

export default function AboutPage() {
  // Inject custom styles
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = blobAnimation;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return (
    <div className="bg-white" dir="rtl">
      {/* Header with Logo */}
      <header className="relative pt-0 pb-6 px-4">
        {/* Corner Graphics */}
        <div className="absolute top-0 left-0 w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 lg:w-[28rem] lg:h-[28rem] overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full">
            <div 
              className="absolute top-0 left-0 w-full h-full bg-red-700"
              style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}
            />
            <div className="absolute top-0 left-0 w-full h-full bg-white p-1" style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)', zIndex: 99999 }}>
              <Image
                src="/konica home page/the top left2.jpg"
                alt="Corner decoration"
                fill
                className="object-cover"
                style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}
              />
            </div>
          </div>
        </div>
        
        <div className="absolute top-0 right-0 w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 lg:w-80 lg:h-80 overflow-hidden">
          <div className="absolute top-0 right-0 w-full h-full">
            <div 
              className="absolute top-0 right-1 w-full h-full bg-red-700"
              style={{ clipPath: 'circle(100% at 100% 0%)' }}
            />
            <div className="absolute top-0 right-0 w-full h-full bg-white p-1" style={{ clipPath: 'circle(100% at 100% 0%)', zIndex: 99999 }}>
              <Image
                src="/konica home page/the top right.jpg"
                alt="Corner decoration"
                fill
                className="object-cover"
                style={{ clipPath: 'circle(calc(100% - 4px) at 100% 0%)' }}
              />
            </div>
          </div>
        </div>

        {/* Logo and Text */}
        <div className="relative z-10 flex flex-col items-center px-4">
          <Image
            src="/logo2.png"
            alt="KONICA VISION PRODUCTION"
            width={200}
            height={80}
            className="h-16 w-auto object-contain mb-2 sm:h-20 sm:mb-3"
          />
          
          <div className="flex items-center gap-2 sm:gap-4 mb-2">
            <div className="w-16 sm:w-24 h-0.5 bg-red-700"></div>
            <span className="text-red-700 font-bold tracking-wider text-xs sm:text-sm">PRODUCTION</span>
            <div className="w-16 sm:w-24 h-0.5 bg-red-700"></div>
          </div>
          
          <p className="text-xs text-gray-600 font-light tracking-wide hidden sm:block whitespace-pre-line" style={{ letterSpacing: '0.1em' }}>SOCIÉTÉ DE PRODUCTION{'\n'}ET DE DIFFUSION MÉDIATIQUE</p>
        </div>
      </header>

      <main className="relative z-10 px-6 py-4 max-w-7xl mx-auto bg-white">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-bold text-center mb-12">
              <span className="text-black">عن</span>{' '}
              <span className="text-red-700">كونيكا</span>
            </h1>
            
            <div className="relative group">
              <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 p-8 overflow-hidden relative z-10">
                <div style={{ width: '100%', height: '600px', position: 'relative' }}>
                  <DotGrid
                    dotSize={5}
                    gap={15}
                    baseColor="#E5E7EB"
                    activeColor="#B91C1C"
                    proximity={120}
                    shockRadius={250}
                    shockStrength={5}
                    resistance={750}
                    returnDuration={1.5}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}