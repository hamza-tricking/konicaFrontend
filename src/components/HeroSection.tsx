'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import HeroButton from './HeroButton';
import { ReservationAvailabilityModal } from './ReservationAvailabilityModal';
import { HERO_VIDEO_URL } from '@/lib/videoPreloader';

// Custom styles for 1024x608 screen
const customStyles = `
  @media (width: 1024px) and (height: 608px) {
    .hero-title-custom {
      font-size: 1.5rem !important;
    }
    .hero-content-custom {
      max-width: 20rem !important;
      padding: 1rem 1.5rem !important;
    }
    .hero-card-custom {
      padding: 0.75rem !important;
      max-width: 20rem !important;
    }
    .hero-card-title-custom {
      font-size: 0.875rem !important;
      margin-bottom: 0.5rem !important;
    }
    .hero-button-custom {
      padding: 0.5rem !important;
    }
    .hero-button-text-custom {
      font-size: 0.875rem !important;
    }
  }
`;

interface HeroSectionProps {
  onBooking: () => void;
  onGalleryClick: () => void;
  heroVideoReady?: boolean;
}

const HeroSection: React.FC<HeroSectionProps> = ({ onBooking, onGalleryClick, heroVideoReady = false }) => {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showAvailabilityModal, setShowAvailabilityModal] = useState(false);
  const [selectedReservationType, setSelectedReservationType] = useState<'single' | 'multi_day'>('single');

  useEffect(() => {
    const styleElement = document.createElement('style');
    styleElement.textContent = customStyles;
    document.head.appendChild(styleElement);
    
    return () => {
      document.head.removeChild(styleElement);
    };
  }, []);

  // Simple video playback - wait for heroVideoReady then play
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !heroVideoReady) return;

    const attemptPlay = async () => {
      try {
        // Simple and direct - just try to play
        await video.play();
        console.log('🎬 Hero video started playing successfully');
      } catch (error) {
        console.log('🎬 Video not ready, waiting for canplay...');
        // If it fails, wait for canplay event
        const handleCanPlay = async () => {
          try {
            await video.play();
            console.log('🎬 Hero video started playing after canplay');
          } catch (playError) {
            console.error('❌ Still failed to play:', playError);
          }
        };
        video.addEventListener('canplay', handleCanPlay, { once: true });
      }
    };

    // Small delay to ensure DOM is ready
    setTimeout(attemptPlay, 100);
  }, [heroVideoReady]);

  const handleReservationTypeClick = (type: 'single' | 'multi_day') => {
    setSelectedReservationType(type);
    setShowAvailabilityModal(true);
  };

  return (
    <section className="relative  h-screen inset-0 flex items-end justify-end overflow-hidden">
      {/* Hero Background Video */}
      <div className="absolute inset-0">
        <video
          ref={videoRef}
          loop
          src="https://res.cloudinary.com/ddltz8kza/video/upload/v1778290573/Make_object_rotate_falling_202604280917_jjoquw.mp4"
          autoPlay
          muted
          playsInline
          preload="auto"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/50" />
      </div>
      
      {/* Background Pattern */}
      <div 
        className="absolute inset-0 opacity-20"
      />
      
      {/* KONICA-VISION Text - Mobile/Tablet: Under Navbar, Desktop: Left Center */}
      <div className="absolute left-4 sm:left-8 lg:left-12 top-24 mt-4 lg:top-1/2 lg:-translate-y-1/2 z-10">
        <h1 className="text-2xl sm:text-2xl md:text-3xl lg:text-6xl font-bold text-white tracking-wider animate-fade-in text-left hero-title-custom">
          KONICA-VISION
        </h1>
      </div>
      
      {/* Hero Content - Desktop: Right, Mobile: Bottom */}
      <div className="relative z-10 text-right text-white px-4 sm:px-6 md:px-8 pb-4 sm:pb-6 md:pb-8 ml-auto mr-0 max-w-full sm:max-w-md md:max-w-xl hero-content-custom">
        
        {/* Date Availability Search Bar - Mobile: Bottom One Line */}
        <div className="mb-18 sm:mb-8 animate-fade-in-up animation-delay-300">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl sm:rounded-xl md:rounded-2xl p-3 sm:p-2 md:p-4 lg:p-12 max-w-full sm:max-w-xs md:max-w-xl ml-auto mr-0 border border-white/20 hero-card-custom">
            <h3 className="text-sm sm:text-xs md:text-lg font-semibold mb-2 sm:mb-1 md:mb-4 text-white text-center md:text-right hero-card-title-custom">تحقق من توفر التاريخ</h3>
            <div className="flex flex-row md:grid md:grid-cols-2 gap-2 sm:gap-2">
              <button
                onClick={() => handleReservationTypeClick('single')}
                className="p-2 sm:p-1 md:p-3 rounded-xl sm:rounded-lg md:rounded-xl border-2 border-white/30 text-white hover:border-white/50 hover:bg-white/10 transition-all duration-200 text-center hero-button-custom"
              >
                <div className="font-medium text-sm sm:text-xs md:text-base hero-button-text-custom">حجز يوم واحد</div>
                <div className="text-xs opacity-75 mt-1 sm:mt-0 hidden sm:hidden md:block">لحفلات يوم واحد فقط</div>
              </button>
              <button
                onClick={() => handleReservationTypeClick('multi_day')}
                className="p-2 sm:p-1 md:p-3 rounded-xl sm:rounded-lg md:rounded-xl border-2 border-white/30 text-white hover:border-white/50 hover:bg-white/10 transition-all duration-200 text-center hero-button-custom"
              >
                <div className="font-medium text-sm sm:text-xs md:text-base hero-button-text-custom">حجز متعدد الأيام</div>
                <div className="text-xs opacity-75 mt-1 sm:mt-0 hidden sm:hidden md:block">لفترات متعددة</div>
              </button>
            </div>
          </div>
        </div>

        {/* Reservation Availability Modal */}
        <ReservationAvailabilityModal
          show={showAvailabilityModal}
          onClose={() => setShowAvailabilityModal(false)}
          reservationType={selectedReservationType}
        />
        
        {/* Scroll Indicator */}
        <div className="absolute bottom-4 sm:bottom-6 md:bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <svg className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
