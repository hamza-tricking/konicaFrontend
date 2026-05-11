'use client';

import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';

// Register GSAP plugin
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface ScrollVideoAnimationProps {
  preloadedFrames?: HTMLImageElement[];
}

interface TextOverlay {
  id: number;
  text: string;
  position: number; // 0-1 representing scroll progress
  title?: string;
}

const ScrollVideoAnimation: React.FC<ScrollVideoAnimationProps> = ({ preloadedFrames }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const [frames, setFrames] = useState<HTMLImageElement[]>([]);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [textOverlays] = useState<TextOverlay[]>([
    {
      id: 1,
      position: 0.0, // Start at the very beginning
      title: "ابتكار بصري",
      text: "نحول لحظاتك إلى أعمال فنية خالدة"
    },
    {
      id: 2,
      position: 0.35, // Adjusted to prevent overlap
      title: "تقنية متقدمة",
      text: "أحدث التقنيات في التصوير والمونتاج الاحترافي"
    },
    {
      id: 3,
      position: 0.7, // Adjusted to prevent overlap and end before animation finishes
      title: "جودة استثنائية",
      text: "نتائج تتجاوز توقعاتك بكل تفصيل"
    }
  ]);

  // Check if mobile and update state
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Use preloaded frames if available, otherwise extract locally
  useEffect(() => {
    if (preloadedFrames && preloadedFrames.length > 0) {
      console.log('Using preloaded frames:', preloadedFrames.length);
      setFrames(preloadedFrames);
      setIsLoading(false);
      return;
    }

    // Fallback to local extraction only if no preloaded frames
    const extractFrames = async () => {
      console.log('No preloaded frames, extracting locally...');
      try {
        const video = document.createElement('video');
        video.src = 'https://res.cloudinary.com/ddltz8kza/video/upload/v1778290403/Canon_product_commercial_explod_oktbgm.mp4';
        video.crossOrigin = 'anonymous';
        
        await new Promise((resolve) => {
          video.addEventListener('loadedmetadata', resolve, { once: true });
        });

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = Math.min(video.videoWidth, 1280);
        canvas.height = Math.min(video.videoHeight, 720);

        const frameCount = 30;
        const extractedFrames: HTMLImageElement[] = [];
        
        for (let i = 0; i < frameCount; i++) {
          const time = (i / frameCount) * video.duration;
          video.currentTime = time;
          
          await new Promise((resolve) => {
            video.addEventListener('seeked', resolve, { once: true });
          });
          
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          
          const img = new Image();
          img.src = canvas.toDataURL('image/jpeg', 0.7);
          await new Promise((resolve) => {
            img.onload = resolve;
          });
          extractedFrames.push(img);
        }
        
        setFrames(extractedFrames);
        setIsLoading(false);
      } catch (error) {
        console.error('Failed to extract frames:', error);
        setIsLoading(false);
      }
    };

    extractFrames();
  }, [preloadedFrames]);

  // Setup GSAP ScrollTrigger
  useEffect(() => {
    if (!sectionRef.current || frames.length === 0) return;

    const ctx = gsap.context(() => {
      const mainTrigger = ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top top",
        end: "bottom bottom",
        pin: sectionRef.current, // التثبيت يتم بواسطة GSAP هنا
        scrub: 0.5,
        onUpdate: (self) => {
          const progress = self.progress;
          const frameIndex = Math.floor(progress * (frames.length - 1));
          setCurrentFrame(frameIndex);

          // التحكم في النصوص بناءً على البروغرس (أسهل وأضمن طريقة)
          textOverlays.forEach((overlay) => {
            const element = document.querySelector(`.text-overlay-${overlay.id}`) as HTMLElement;
            if (!element) return;

            const start = overlay.position;
            const end = overlay.position + 0.25; // مدة ظهور النص

            if (progress >= start && progress <= end) {
              element.style.opacity = "1";
              element.style.visibility = "visible";
              element.style.transform = "translate(-50%, -50%) translateY(0px)";
            } else {
              element.style.opacity = "0";
              element.style.visibility = "hidden";
              element.style.transform = "translate(-50%, -50%) translateY(20px)";
            }
          });
        }
      });

      return () => {
        mainTrigger.kill();
      };
    }, sectionRef.current);

    return () => ctx.revert();
  }, [frames, textOverlays]);

  // Render current frame on canvas
  useEffect(() => {
    if (!canvasRef.current || frames.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas dimensions with responsive sizing for mobile
    const updateCanvasSize = () => {
      if (isMobile) {
        // On mobile, make canvas larger but still contained
        canvas.width = window.innerWidth * 0.95;
        canvas.height = window.innerHeight * 0.8;
      } else {
        // On desktop, use full viewport
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
    };
    
    updateCanvasSize();
    
    // Add resize listener for responsive behavior
    const handleResize = () => {
      updateCanvasSize();
    };
    
    window.addEventListener('resize', handleResize);

    const frame = frames[currentFrame];
    if (frame) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Calculate aspect ratio for object-fit contain behavior on mobile
      const canvasRatio = canvas.width / canvas.height;
      const frameRatio = frame.width / frame.height;
      
      if (isMobile) {
        // On mobile, use contain to show the whole video
        const scale = Math.min(canvas.width / frame.width, canvas.height / frame.height);
        const drawWidth = frame.width * scale;
        const drawHeight = frame.height * scale;
        const offsetX = (canvas.width - drawWidth) / 2;
        const offsetY = (canvas.height - drawHeight) / 2;
        
        ctx.drawImage(frame, offsetX, offsetY, drawWidth, drawHeight);
      } else {
        // On desktop, use cover for full-screen effect
        const scale = Math.max(canvas.width / frame.width, canvas.height / frame.height);
        const drawWidth = frame.width * scale;
        const drawHeight = frame.height * scale;
        const offsetX = (canvas.width - drawWidth) / 2;
        const offsetY = (canvas.height - drawHeight) / 2;
        
        ctx.drawImage(frame, offsetX, offsetY, drawWidth, drawHeight);
      }
    }
    
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [currentFrame, frames, isMobile]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 relative overflow-hidden">
        {/* Camera viewfinder effect */}
        <div className="absolute inset-0">
          {/* Viewfinder corners */}
          <div className="absolute top-8 left-8 w-16 h-16 border-t-4 border-l-4 border-red-600"></div>
          <div className="absolute top-8 right-8 w-16 h-16 border-t-4 border-r-4 border-red-600"></div>
          <div className="absolute bottom-8 left-8 w-16 h-16 border-b-4 border-l-4 border-red-600"></div>
          <div className="absolute bottom-8 right-8 w-16 h-16 border-b-4 border-r-4 border-red-600"></div>
          
          {/* Center crosshair */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24">
            <div className="absolute top-1/2 left-0 w-full h-0.5 bg-red-600/30 -translate-y-1/2"></div>
            <div className="absolute top-0 left-1/2 w-0.5 h-full bg-red-600/30 -translate-x-1/2"></div>
            <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-red-600 rounded-full -translate-x-1/2 -translate-y-1/2 animate-pulse"></div>
          </div>
          
          {/* Grid lines */}
          <div className="absolute inset-0 opacity-20">
            <div className="grid grid-cols-3 grid-rows-3 h-full">
              {[...Array(9)].map((_, i) => (
                <div key={i} className="border border-red-600/30"></div>
              ))}
            </div>
          </div>
        </div>
        
        {/* Recording indicator */}
        <div className="absolute top-8 right-8 flex items-center space-x-2 bg-black/50 px-3 py-1 rounded-full">
          <div className="w-3 h-3 bg-red-600 rounded-full animate-pulse"></div>
          <span className="text-red-600 text-sm font-mono">REC</span>
        </div>
        
        {/* Flash effect */}
        <div className="absolute inset-0 bg-white pointer-events-none animate-flash"></div>
        
        {/* Camera loading message */}
        <div className="relative z-10 text-center">
          <div className="mb-8">
            <div className="inline-flex items-center space-x-3">
              <div className="w-3 h-3 bg-red-600 rounded-full animate-bounce"></div>
              <div className="w-3 h-3 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-3 h-3 bg-red-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-3 h-3 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></div>
            </div>
          </div>
          
          <div className="space-y-4">
            <h2 className="text-3xl font-bold text-white mb-2">
              Camera Rolling
            </h2>
            
            <p className="text-red-400 text-lg max-w-md mx-auto leading-relaxed font-mono">
              {preloadedFrames && preloadedFrames.length > 0 
                ? `CAPTURING ${preloadedFrames.length} FRAMES...`
                : 'INITIALIZING CAMERA...'}
            </p>
            
            {/* Timer display */}
            <div className="flex items-center justify-center space-x-4 mt-6">
              <div className="text-red-400 font-mono text-2xl">
                {String(Math.floor(Date.now() / 1000) % 60).padStart(2, '0')}:
                {String(Math.floor(Date.now() / 1000) % 60).padStart(2, '0')}
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></div>
                <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Add flash animation styles */}
        <style jsx>{`
          @keyframes flash {
            0%, 90%, 100% { opacity: 0; }
            95% { opacity: 0.3; }
          }
          .animate-flash {
            animation: flash 3s infinite;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="relative w-full bg-black" // الحاوية المتحكمة في الارتفاع
      style={{ height: '200vh' }} // تقليل الارتفاع لمزامنة نهاية الأنميشن مع ظهور القسم التالي
    >
      {/* الحاوية التي تعرض المحتوى وتتم تثبيتها */}
      <div 
        ref={sectionRef}
        className="relative w-full h-screen overflow-hidden" // التثبيت يتم بواسطة GSAP فقط
      >
        {/* Gradient masks */}
        <div className="absolute inset-x-0 top-0 h-40 z-20 pointer-events-none  " />
        <div className="absolute inset-x-0 bottom-0 h-40   to-transparent z-20 pointer-events-none" />
        
        {/* Canvas */}
        <canvas
          ref={canvasRef}
          className={`absolute z-10 object-cover ${
            isMobile 
              ? 'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[100vw] h-[100vh]' 
              : 'inset-0 w-full h-full'
          }`}
        />

        {/* Text Overlays Layer */}
        <div className="absolute inset-0 flex items-center justify-center z-30 pointer-events-none">
          {textOverlays.map((overlay) => (
            <div
              key={overlay.id}
              className={`text-overlay-${overlay.id} absolute opacity-0 invisible transition-all duration-500`}
              style={{ 
                top: '50%', 
                left: '50%', 
                transform: 'translate(-50%, -50%)',
                zIndex: 50 
              }}
            >
              {overlay.title && (
                <h2 className="text-5xl md:text-7xl font-bold text-white mb-6 text-center drop-shadow-2xl">
                  {overlay.title}
                </h2>
              )}
              <p className="text-2xl md:text-3xl text-white/80 text-center max-w-2xl drop-shadow-lg">
                {overlay.text}
              </p>
            </div>
          ))}
        </div>

        {/* Custom Progress Dots */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-40 flex space-x-3">
          {textOverlays.map((_, index) => {
            const isActive = currentFrame >= (index * frames.length) / textOverlays.length;
            return (
              <div
                key={index}
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  isActive ? 'w-12 bg-white' : 'w-4 bg-white/20'
                }`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ScrollVideoAnimation;
