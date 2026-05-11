'use client';

import React, { useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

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
  const [swiper, setSwiper] = useState<any>(null);

  const ServiceCard = ({ service, index }: { service: Service; index: number }) => (
    <div
      key={index}
      className="group relative h-full"
      style={{
        animation: `fadeInUp 0.8s ease-out ${0.2 + index * 0.1}s forwards`
      }}
    >
      {/* Tall vertical card with dark radial gradient */}
      <div className="relative bg-gradient-to-br from-[#343045] via-[#2A2540] to-[#211E2E] rounded-[40px] p-8 hover:shadow-[0_0_25px_rgba(192,183,232,0.4)] hover:translate-y-[-5px] transition-all duration-300 cursor-pointer overflow-hidden min-h-[400px] flex flex-col items-center">
        
        {/* Icon circle at top with thick border (Hydra style) */}
        <div className="relative mb-6">
          {/* Thick circular border */}
          <div className="w-24 h-24 rounded-full border-4 border-gradient-to-r from-purple-500 via-pink-500 to-blue-500 bg-gradient-to-br from-purple-600 via-pink-600 to-blue-600 flex items-center justify-center shadow-2xl">
            <span className="text-4xl text-white filter drop-shadow-lg">{service.icon}</span>
          </div>
          
          {/* Glow effect */}
          <div className="absolute inset-0 w-24 h-24 bg-gradient-to-br from-purple-400/40 via-pink-400/40 to-blue-400/40 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        </div>
        
        {/* Centered text with underline */}
        <div className="text-center flex-1 flex flex-col justify-center">
          <h3 className="text-xl font-bold text-white uppercase tracking-wider mb-2">
            {service.title}
          </h3>
          
          {/* Thin horizontal underline */}
          <div className="w-1/2 h-0.5 bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 mx-auto mb-4"></div>
          
          <p className="text-white/70 text-sm leading-relaxed mb-6">
            {service.description}
          </p>
        </div>
        
        {/* Pill-shaped button at bottom */}
        <button className="relative px-8 py-3 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 text-black font-bold rounded-full hover:shadow-lg transition-all duration-300 hover:scale-105">
          LEARN MORE
        </button>
        
        {/* Subtle inner glow on hover */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-[40px] pointer-events-none"></div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop: Grid layout */}
      <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-8">
        {services.map((service, index) => (
          <ServiceCard key={index} service={service} index={index} />
        ))}
      </div>

      {/* Mobile: Swiper carousel */}
      <div className="md:hidden relative">
        <Swiper
          modules={[Navigation, Pagination]}
          spaceBetween={20}
          slidesPerView={1}
          centeredSlides={true}
          loop={true}
          pagination={{
            clickable: true,
            bulletClass: 'swiper-pagination-bullet',
            bulletActiveClass: 'swiper-pagination-bullet-active',
          }}
          navigation={{
            prevEl: '.swiper-button-prev',
            nextEl: '.swiper-button-next',
          }}
          onSwiper={(swiper) => setSwiper(swiper)}
          className="pb-16"
        >
          {services.map((service, index) => (
            <SwiperSlide key={index}>
              <ServiceCard service={service} index={index} />
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Navigation buttons - only visible on mobile */}
        <button 
          className="swiper-button-prev absolute right-4 top-1/2 -translate-y-1/2 z-10 w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white shadow-lg hover:scale-110 transition-all duration-300 md:hidden"
          onClick={() => swiper?.slidePrev()}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        <button 
          className="swiper-button-next absolute left-4 top-1/2 -translate-y-1/2 z-10 w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white shadow-lg hover:scale-110 transition-all duration-300 md:hidden"
          onClick={() => swiper?.slideNext()}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </div>

      {/* Custom styles for pagination */}
      <style jsx>{`
        .swiper-pagination-bullet {
          width: 8px;
          height: 8px;
          background: rgba(255, 255, 255, 0.3);
          opacity: 1;
          transition: all 0.3s;
        }
        .swiper-pagination-bullet-active {
          background: linear-gradient(135deg, #a855f7, #ec4899, #3b82f6);
          transform: scale(1.2);
        }
        .swiper {
          padding-bottom: 60px !important;
        }
      `}</style>
    </>
  );
};

export default Services;
