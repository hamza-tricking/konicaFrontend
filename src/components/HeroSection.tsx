'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import HeroButton from './HeroButton';
import { ReservationAvailabilityModal } from './ReservationAvailabilityModal';

interface HeroSectionProps {
  onBooking: () => void;
  onGalleryClick: () => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({ onBooking, onGalleryClick }) => {
  const router = useRouter();
  const [showAvailabilityModal, setShowAvailabilityModal] = useState(false);
  const [selectedReservationType, setSelectedReservationType] = useState<'single' | 'multi_day'>('single');

  const handleReservationTypeClick = (type: 'single' | 'multi_day') => {
    setSelectedReservationType(type);
    setShowAvailabilityModal(true);
  };

  return (
    <section className="relative h-screen flex items-center justify-center overflow-hidden">
      {/* Hero Background Image */}
      <div className="absolute inset-0">
        <img
          src="https://picsum.photos/seed/hero/1920/1080.jpg"
          alt="KONICA Photography"
          className="w-full h-full object-cover"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/50" />
      </div>
      
      {/* Background Pattern */}
      <div 
        className="absolute inset-0 opacity-20"
      />
      
      {/* Hero Content */}
      <div className="relative z-10 text-center text-white px-4">
        <h1 className="text-5xl md:text-7xl font-bold mb-6 animate-fade-in-up">
          <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            KONICA
          </span>
        </h1>
        <p className="text-xl md:text-2xl mb-8 max-w-2xl mx-auto animate-fade-in-up animation-delay-200">
          نوثق أجمل لحظاتك باحترافية وإبداع
        </p>
        
        <div className="flex flex-col mb-4 sm:flex-row gap-4 justify-center animate-fade-in-up animation-delay-400">
          <HeroButton onClick={onBooking}>
            احجز الآن
          </HeroButton>
          <HeroButton onClick={onGalleryClick} variant="secondary">
            معرض الأعمال
          </HeroButton>
        </div>
        
        {/* Date Availability Search Bar */}
        <div className="mb-8 animate-fade-in-up animation-delay-300">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 max-w-lg mx-auto border border-white/20">
            <h3 className="text-lg font-semibold mb-4 text-white">تحقق من توفر التاريخ</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={() => handleReservationTypeClick('single')}
                className="p-4 rounded-lg border-2 border-white/30 text-white hover:border-white/50 hover:bg-white/10 transition-all duration-200 text-center"
              >
                <div className="font-medium text-sm">حجز يوم واحد</div>
                <div className="text-xs opacity-75 mt-1">لحفلات يوم واحد فقط</div>
              </button>
              <button
                onClick={() => handleReservationTypeClick('multi_day')}
                className="p-4 rounded-lg border-2 border-white/30 text-white hover:border-white/50 hover:bg-white/10 transition-all duration-200 text-center"
              >
                <div className="font-medium text-sm">حجز متعدد الأيام</div>
                <div className="text-xs opacity-75 mt-1">لفترات متعددة</div>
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
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <svg className="w-6 h-6 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
