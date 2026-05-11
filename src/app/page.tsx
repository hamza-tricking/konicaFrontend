'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import BrandIntroduction from '@/components/BrandIntroduction';
import SectionHeader from '@/components/SectionHeader';
import Services from '@/components/Services';
import Packages from '@/components/Packages';
import Gallery from '@/components/Gallery';
import ContactSection from '@/components/ContactSection';
import Footer from '@/components/Footer';
import LoadingSpinner from '@/components/LoadingSpinner';
import AnimatedBackground from '@/components/AnimatedBackground';
import ScrollVideoAnimation from '@/components/ScrollVideoAnimation';
import { preloadVideoAsync, extractFramesFromVideo, HERO_VIDEO_URL, SCROLL_VIDEO_URL } from '@/lib/videoPreloader';

export default function HomePage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [weddingPackages, setWeddingPackages] = useState<any[]>([]);
  const [preloadedFrames, setPreloadedFrames] = useState<HTMLImageElement[]>([]);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [heroVideoReady, setHeroVideoReady] = useState(false);

  // Start preloading - hero video controls spinner, scroll video loads independently
  useEffect(() => {
    console.log('🎬 Starting loading - hero video controls spinner...');
    
    // Preload hero video and control spinner with actual loading progress
    (async () => {
      try {
        console.log('📹 Hero video preloading started...');
        
        const heroVideo = await preloadVideoAsync(
          HERO_VIDEO_URL,
          (progress) => setLoadingProgress(progress)
        );
        
        console.log('✅ Hero video fully loaded and ready to play');
        setLoadingProgress(100);
        setHeroVideoReady(true);
        
        // Expose globally for HeroSection
        if (typeof window !== 'undefined') {
          (window as any).__heroVideoReady = true;
        }
        
        // Start scroll video loading in background (doesn't block spinner)
        (async () => {
          try {
            console.log('🎥 Background loading scroll video frames...');
            
            const frames = await extractFramesFromVideo(
              SCROLL_VIDEO_URL, 
              30, 
              0.8
            );
            
            console.log('✅ Scroll video frames ready in background:', frames.length);
            console.log('🎯 ScrollVideoAnimation will use frames when ready');
            
            setPreloadedFrames(frames);
          } catch (error) {
            console.error('❌ Background scroll video loading failed:', error);
            // ScrollVideoAnimation will fall back to local extraction
          }
        })();
        
      } catch (error) {
        console.error('❌ Hero video preloading failed:', error);
        // Still hide spinner after timeout even if video fails
        setTimeout(() => setLoadingProgress(100), 3000);
      }
    })();
  }, []);

  // Handle loading - wait for hero video only (much faster)
  useEffect(() => {
    const minimumLoadTime = 1000; // Reduced to 1 second
    const maxWaitTime = 3000; // Reduced to 3 seconds max
    const startTime = Date.now();
    let timeoutId: NodeJS.Timeout;
    
    const checkReady = () => {
      const elapsed = Date.now() - startTime;
      
      if (elapsed >= minimumLoadTime && loadingProgress >= 100) {
        console.log('⚡ Hero video ready, hiding spinner quickly');
        console.log('🎬 Scroll video loading in background...');
        setIsLoading(false);
      } else if (elapsed >= maxWaitTime) {
        console.log(`⏱️ Safety timeout after ${maxWaitTime}ms, hiding spinner`);
        setIsLoading(false);
      } else if (loadingProgress < 100) {
        console.log(`⏳ Waiting for hero video... (${elapsed}ms elapsed, ${loadingProgress}% progress)`);
        timeoutId = setTimeout(checkReady, 100);
      } else {
        console.log(`⏳ Waiting for minimum time... (${elapsed}ms elapsed)`);
        timeoutId = setTimeout(checkReady, 100);
      }
    };
    
    // Start checking after minimum time
    timeoutId = setTimeout(checkReady, minimumLoadTime);
    
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [loadingProgress]);

  // Load packs from API
  useEffect(() => {
    const loadPacks = async () => {
      try {
        const response = await fetch('https://dmtart.pro/konica/api/packs');
        if (response.ok) {
          const data = await response.json();
          // Transform API data to match the expected format
          const transformedPacks = data.map((pack: any) => ({
            id: pack._id,
            name: pack.name,
            price: `${pack.price.toLocaleString()} DA`,
            features: pack.features || [],
            popular: pack.isActive || false
          }));
          setWeddingPackages(transformedPacks);
        }
      } catch (error) {
        console.error('Error loading packs:', error);
      }
    };

    loadPacks();
  }, []);


  const handleBooking = (packageId?: string) => {
    if (packageId) {
      localStorage.setItem('selectedPackage', packageId);
    }
    router.push('/reservation');
  };


  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Modern Loading Screen */}
      <LoadingSpinner 
        size="large" 
        text="مرحباً بك في KONICA" 
        fullScreen={true} 
        isVisible={isLoading}
        progress={loadingProgress}
      />
      
      {/* Animated gradient background */}
      <AnimatedBackground opacity={isLoading ? 'opacity-30' : 'opacity-100'} />
      
      {/* Glass morphism overlay */}
      <div className="fixed inset-0 bg-black/20 backdrop-blur-sm" />
      
      {/* Navbar - only show when not loading */}
      {!isLoading && <Navbar/>}
      <div className={`relative z-10 transition-opacity duration-700 ${!isLoading ? 'opacity-100' : 'opacity-0'}`}>
                       

        <div className={`transition-all z-999999999 duration-1000 ${!isLoading ? 'translate-y-0 opacity-100' : 'translate-y-0 opacity-0'}`}>
         
          {/* Hero Section */}
      
        </div>
              <HeroSection 
            onBooking={handleBooking} 
            onGalleryClick={() => router.push('#gallery')} 
            heroVideoReady={heroVideoReady}
          />
                        <BrandIntroduction isLoading={isLoading} />

          {/*adding scroll animation here  */}
          <ScrollVideoAnimation preloadedFrames={preloadedFrames} />


      {/* Services Section */}
      <section id="services" className="py-20 px-4 sm:px-6 lg:px-8">

        <div className="max-w-6xl mx-auto">
          <SectionHeader 
            title="خدماتنا"
            subtitle="نقدم لكم أفضل الخدمات الاحترافية"
            isLoading={isLoading}
          />
          <Services 
            services={[
              {
                icon: '🎬',
                title: 'تصوير فوتوغرافي',
                description: 'تصوير احترافي لجميع المناسبات',
                image: 'photography'
              },
              {
                icon: '📹',
                title: 'تصوير فيديو',
                description: 'تغطية فيديو 4K عالية الجودة',
                image: 'videography'
              },
              {
                icon: '🎨',
                title: 'مونتاج فيديو',
                description: 'مونتاج احترافي مع موسيقى وتأثيرات',
                image: 'editing'
              },
              {
                icon: '�️',
                title: 'ألبوم صور',
                description: 'ألبوم صور فاخر وتصميم إبداعي',
                image: 'album'
              }
            ]}
          />
        </div>
      </section>

      {/* Wedding Packages Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <SectionHeader 
            title="باقات الزفاف"
            subtitle="اختر الباقة المثالية ليومك المميز"
            isLoading={isLoading}
          />
          <Packages 
            packages={weddingPackages}
            onSelectPackage={handleBooking}
          />
        </div>
      </section>

      <ContactSection isLoading={isLoading} />

      <Footer />
      </div>
    </div>
  );
}
