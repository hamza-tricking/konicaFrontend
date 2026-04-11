'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import BrandFeatures from '@/components/BrandFeatures';
import Services from '@/components/Services';
import Packages from '@/components/Packages';
import Gallery from '@/components/Gallery';
import LoadingSpinner from '@/components/LoadingSpinner';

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
  
  /* Content animations */
  @keyframes fadeInUp {
    0% {
      opacity: 0;
      transform: translateY(30px);
    }
    100% {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  @keyframes fadeIn {
    0% {
      opacity: 0;
    }
    100% {
      opacity: 1;
    }
  }
  
  @keyframes slideInLeft {
    0% {
      opacity: 0;
      transform: translateX(-50px);
    }
    100% {
      opacity: 1;
      transform: translateX(0);
    }
  }
  
  @keyframes slideInRight {
    0% {
      opacity: 0;
      transform: translateX(50px);
    }
    100% {
      opacity: 1;
      transform: translateX(0);
    }
  }
  
  @keyframes scaleIn {
    0% {
      opacity: 0;
      transform: scale(0.9);
    }
    100% {
      opacity: 1;
      transform: scale(1);
    }
  }
  
  .animate-fade-in-up {
    animation: fadeInUp 0.8s ease-out forwards;
  }
  
  .animate-fade-in {
    animation: fadeIn 0.6s ease-out forwards;
  }
  
  .animate-slide-in-left {
    animation: slideInLeft 0.8s ease-out forwards;
  }
  
  .animate-slide-in-right {
    animation: slideInRight 0.8s ease-out forwards;
  }
  
  .animate-scale-in {
    animation: scaleIn 0.6s ease-out forwards;
  }
  
  .animation-delay-100 {
    animation-delay: 0.1s;
  }
  
  .animation-delay-200 {
    animation-delay: 0.2s;
  }
  
  .animation-delay-300 {
    animation-delay: 0.3s;
  }
  
  .animation-delay-400 {
    animation-delay: 0.4s;
  }
  
  .animation-delay-500 {
    animation-delay: 0.5s;
  }
  
  .animation-delay-600 {
    animation-delay: 0.6s;
  }
  
  .animation-delay-700 {
    animation-delay: 0.7s;
  }
  
  .animation-delay-800 {
    animation-delay: 0.8s;
  }
`;

// Glass Card Component
const GlassCard = ({ 
  children, 
  className = '' 
}: { 
  children: React.ReactNode; 
  className?: string; 
}) => (
  <div className={`bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 ${className}`}>
    {children}
  </div>
);

// Service Card Component
const ServiceCard = ({ 
  icon, 
  title, 
  description, 
  image,
  className = ''
}: {
  icon: string;
  title: string;
  description: string;
  image: string;
  className?: string;
}) => (
  <GlassCard className={`p-6 hover:bg-white/20 transition-all duration-300 group cursor-pointer ${className}`}>
    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
      <span className="text-2xl">{icon}</span>
    </div>
    <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
    <p className="text-white/80 text-sm">{description}</p>
  </GlassCard>
);

// Package Card Component
const PackageCard = ({ 
  pkg, 
  onSelect 
}: { 
  pkg: any; 
  onSelect: (id: string) => void; 
}) => (
  <GlassCard className={`p-6 hover:bg-white/20 transition-all duration-300 cursor-pointer relative ${pkg.popular ? 'ring-2 ring-yellow-400/50' : ''}`}>
    {pkg.popular && (
      <div className="absolute -top-3 -right-3 bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full text-xs font-bold">
        الأكثر شهرة
      </div>
    )}
    <h3 className="text-2xl font-bold text-white mb-2">{pkg.name}</h3>
    <p className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 mb-4">
      {pkg.price}
    </p>
    <ul className="space-y-2 mb-6">
      {pkg.features.map((feature: string, index: number) => (
        <li key={index} className="flex items-center text-white/90 text-sm">
          <svg className="w-4 h-4 ml-2 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          {feature}
        </li>
      ))}
    </ul>
    <button 
      onClick={() => onSelect(pkg.id)}
      className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-purple-700 transition-all duration-300"
    >
      اختر هذه الباقة
    </button>
  </GlassCard>
);

export default function HomePage() {
  const router = useRouter();
  const [selectedPackage, setSelectedPackage] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  const [isLoading, setIsLoading] = useState(true);

  // Inject custom styles and handle loading
  useEffect(() => {
    // Inject animation styles
    const animationStyle = document.createElement('style');
    animationStyle.textContent = blobAnimation;
    document.head.appendChild(animationStyle);
    
    // Simulate loading time
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1200);
    return () => {
      document.head.removeChild(animationStyle);
      clearTimeout(timer);
    };
  }, []);

  const weddingPackages = [
    {
      id: 'basique',
      name: 'Pack Basique',
      price: '18,000 DA',
      features: [
        'تصوير فيديو 4K',
        'تصوير فوتوغرافي',
        'ألبوم صور رقمي',
        'تغطية 4 ساعات',
        'مونتاج فيديو أساسي'
      ],
      popular: false
    },
    {
      id: 'classique',
      name: 'Pack Classique',
      price: '21,000 DA',
      features: [
        'تصوير فيديو 4K',
        'تصوير فوتوغرافي احترافي',
        'ألبوم صور فاخر',
        'تغطية 6 ساعات',
        'مونتاج فيديو متقدم',
        'تصوير درون (15 دقيقة)'
      ],
      popular: false
    },
    {
      id: 'silver',
      name: 'Pack Silver',
      price: '24,000 DA',
      features: [
        'تصوير فيديو 4K',
        'تصوير فوتوغرافي احترافي',
        'ألبوم صور فاخر + Photobook',
        'تغطية 8 ساعات',
        'مونتاج فيديو سينمائي',
        'تصوير درون (30 دقيقة)',
        'فيديو كليب قصير'
      ],
      popular: true
    },
    {
      id: 'arsak',
      name: 'Pack "عرسك علينا"',
      price: '35,000 DA',
      features: [
        'تصوير فيديو 4K كامل',
        'فريق تصوير مزدوج',
        'ألبومين فاخرين',
        'تغطية 12 ساعة',
        'مونتاج فيديو سينمائي',
        'تصوير درون (45 دقيقة)',
        'فيديو كليب احترافي',
        'تغطية الموكب وعقد الزواج'
      ],
      popular: true
    },
    {
      id: 'royale',
      name: 'Pack Royale',
      price: '46,000 DA',
      features: [
        'تصوير فيديو 4K كامل',
        'فريق تصوير ثلاثي',
        '3 ألبومات فاخرة',
        'تغطية 16 ساعة',
        'مونتاج فيديو سينمائي',
        'تصوير درون (ساعة)',
        'فيديو كليب احترافي',
        'تغطية كاملة للفعاليات',
        'مؤثرات بصرية متقدمة'
      ],
      popular: false
    },
    {
      id: 'platinum',
      name: 'Pack Platinum',
      price: '68,000 DA',
      features: [
        'تقنيات تصوير متقدمة',
        'فريق تصوير رباعي',
        '5 ألبومات فاخرة',
        'تغطية 24 ساعة',
        'مونتاج سينمائي هوليودي',
        'تصوير درون (ساعتان)',
        'فيديو كليب فاخر',
        'تغطية كاملة شاملة',
        'مؤثرات بصرية هوليودية',
        'إطارات صور فاخرة'
      ],
      popular: false
    },
    {
      id: 'dream',
      name: 'Pack "زفاف الأحلام"',
      price: '88,000 DA',
      features: [
        'تجربة تصوير فريدة',
        'فريق تصوير ملكي',
        'ألبومات غير محدودة',
        'تغطية غير محدودة',
        'مونتاج سينمائي استثنائي',
        'تصوير درون غير محدود',
        'فيديو كليب استوديو',
        'تغطية كاملة ملكية',
        'مؤثرات بصرية استثنائية',
        'خدمات ما بعد الإنتاج كاملة',
        'هدايا تذكارية فاخرة'
      ],
      popular: true
    }
  ];

  const services = [
    {
      icon: '🎥',
      title: 'تصوير فيديو 4K',
      description: 'جودة عالية وتقنيات حديثة لتوثيق لحظاتك',
      image: 'https://picsum.photos/seed/video4k/300/200.jpg'
    },
    {
      icon: '📸',
      title: 'تصوير فوتوغرافي',
      description: 'صور احترافية بجودة استثنائية',
      image: 'https://picsum.photos/seed/photo/300/200.jpg'
    },
    {
      icon: '🚁',
      title: 'تصوير درون',
      description: 'لقطات جوية مذهلة لزفافك',
      image: 'https://picsum.photos/seed/drone/300/200.jpg'
    },
    {
      icon: '🎬',
      title: 'فيديو كليب',
      description: 'فيديوهات إبداعية ومؤثرة',
      image: 'https://picsum.photos/seed/videoclip/300/200.jpg'
    },
    {
      icon: '✨',
      title: 'مؤثرات بصرية',
      description: 'مؤثرات حديثة لإضافة لمسة سحرية',
      image: 'https://picsum.photos/seed/effects/300/200.jpg'
    },
    {
      icon: '📖',
      title: 'ألبومات وPhotobook',
      description: 'تصاميم فاخرة للحفظ الذكي للذكريات',
      image: 'https://picsum.photos/seed/album/300/200.jpg'
    },
    {
      icon: '🖼️',
      title: 'إطارات صور',
      description: 'إطارات أنيقة لعرض صورك',
      image: 'https://picsum.photos/seed/frames/300/200.jpg'
    },
    {
      icon: '👑',
      title: 'تغطية الموكب وعقد الزواج',
      description: 'تغطية شاملة لكل تفاصيل يومك المميز',
      image: 'https://picsum.photos/seed/wedding/300/200.jpg'
    }
  ];

  const galleryImages = [
    { 
      id: 1, 
      category: 'wedding', 
      title: 'زفاف رومانسي',
      image: 'https://picsum.photos/seed/wedding1/400/300.jpg'
    },
    { 
      id: 2, 
      category: 'portrait', 
      title: 'بورتريه احترافي',
      image: 'https://picsum.photos/seed/portrait1/400/300.jpg'
    },
    { 
      id: 3, 
      category: 'event', 
      title: 'فعالية خاصة',
      image: 'https://picsum.photos/seed/event1/400/300.jpg'
    },
    { 
      id: 4, 
      category: 'drone', 
      title: 'تصوير جوي',
      image: 'https://picsum.photos/seed/drone1/400/300.jpg'
    },
    { 
      id: 5, 
      category: 'wedding', 
      title: 'لحظات عائلية',
      image: 'https://picsum.photos/seed/family1/400/300.jpg'
    },
    { 
      id: 6, 
      category: 'portrait', 
      title: 'تصوير فني',
      image: 'https://picsum.photos/seed/artistic1/400/300.jpg'
    }
  ];

  const handleBooking = (packageId?: string) => {
    if (packageId) {
      localStorage.setItem('selectedPackage', packageId);
    }
    router.push('/reservation');
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert('تم إرسال رسالتك بنجاح! سنتواصل معك قريباً.');
    setFormData({ name: '', email: '', phone: '', message: '' });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Modern Loading Screen */}
      {isLoading && (
        <LoadingSpinner size="large" text="مرحباً بك في KONICA" fullScreen={true} />
      )}
      
      {/* Animated gradient background */}
      <div className={`fixed inset-0 bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 ${isLoading ? 'opacity-30' : 'opacity-100'}`}>
        {/* Animated orbs */}
        <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute top-0 -right-4 w-72 h-72 bg-yellow-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
        <div className="absolute bottom-0 right-20 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-6000"></div>
        
        {/* Grid pattern overlay */}
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.1) 1px, transparent 1px)`,
            backgroundSize: '50px 50px'
          }}
        />
        
        {/* Subtle noise texture */}
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`
          }}
        />
      </div>
      
      {/* Glass morphism overlay */}
      <div className="fixed inset-0 bg-black/20 backdrop-blur-sm" />
      
      <div className={`relative z-10 transition-opacity duration-700 ${!isLoading ? 'opacity-100' : 'opacity-0'}`}>
        <div className={`transition-all duration-1000 ${!isLoading ? 'translate-y-0 opacity-100' : 'translate-y-0 opacity-0'}`}>
          <Navbar />
          
          {/* Hero Section */}
          <HeroSection 
            onBooking={handleBooking} 
            onGalleryClick={() => router.push('#gallery')} 
          />
        </div>

      {/* Brand Introduction */}
      <section className={`py-20 px-4 sm:px-6 lg:px-8 transition-all duration-1000 ${!isLoading ? 'translate-y-0 opacity-100' : 'translate-y-0 opacity-0'}`}>
        <div className="max-w-6xl mx-auto text-center">
          <h2 className={`text-4xl md:text-5xl font-bold text-white mb-8 ${!isLoading ? 'animate-fade-in-up' : ''}`}>
            مرحباً بكم في <span className="bg-gradient-to-r from-blue-600 to-rose-600 bg-clip-text text-transparent">KONICA</span>
          </h2>
          <p className={`text-xl text-white/80 mb-8 max-w-3xl mx-auto leading-relaxed ${!isLoading ? 'animate-fade-in-up animation-delay-200' : ''}`}>
            KONICA متخصصة في تصوير فوتوغرافي وفيديو للأعراس والفعاليات والمناسبات المختلفة. 
            نقدم لكم تجربة تصوير فريدة تجمع بين الاحترافية والإبداع، باستخدام أحدث التقنيات والمعدات 
            لضمان الحصول على ذكريات خالدة تبقى معكم إلى الأبد.
          </p>
          <p className={`text-2xl font-semibold text-white mb-12 ${!isLoading ? 'animate-fade-in-up animation-delay-400' : ''}`}>
            احجز معنا لتوثيق أفضل لحظاتك ✨
          </p>
          <BrandFeatures 
            features={[
              {
                icon: '📸',
                title: 'جودة عالية',
                description: 'نستخدم أحدث الكاميرات والمعدات لضمان أفضل جودة للصور والفيديو',
                image: 'quality'
              },
              {
                icon: '🎥',
                title: 'إبداع وفن',
                description: 'فريقنا من المحترفين يضيف لمسة فنية وإبداعية لكل لحظة',
                image: 'creative'
              },
              {
                icon: '⏰',
                title: 'تسليم في الوقت',
                description: 'نلتزم بمواعيد التسليم ونضمن جودة العمل في كل مرحلة',
                image: 'timely'
              }
            ]}
          />
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-24" style={{ animation: 'fadeInUp 0.8s ease-out forwards' }}>
            <h2 className="text-6xl md:text-7xl font-bold relative mb-8">
              <span className="bg-gradient-to-r from-blue-300 via-purple-300 to-pink-300 bg-clip-text text-transparent drop-shadow-3xl filter">
                خدماتنا
              </span>
              {/* Animated background glow */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 blur-3xl -z-10 animate-pulse"></div>
            </h2>
            {/* Enhanced decorative elements */}
            <div className="relative flex items-center justify-center gap-4">
              <div className="w-20 h-0.5 bg-gradient-to-r from-transparent via-blue-400 to-purple-400"></div>
              <div className="w-3 h-3 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full animate-pulse"></div>
              <div className="w-20 h-0.5 bg-gradient-to-r from-purple-400 via-pink-400 to-transparent"></div>
            </div>
            {/* Subtitle */}
            <p className="text-xl text-white/70 mt-6 font-light tracking-wide">
              نقدم لكم أفضل الخدمات الاحترافية
            </p>
          </div>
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
          <div className="text-center mb-24" style={{ animation: 'fadeInUp 0.8s ease-out forwards' }}>
            <h2 className="text-6xl md:text-7xl font-bold relative mb-8">
              <span className="bg-gradient-to-r from-blue-300 via-purple-300 to-pink-300 bg-clip-text text-transparent drop-shadow-3xl filter">
                باقات الزفاف
              </span>
              {/* Animated background glow */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 blur-3xl -z-10 animate-pulse"></div>
            </h2>
            {/* Enhanced decorative elements */}
            <div className="relative flex items-center justify-center gap-4">
              <div className="w-20 h-0.5 bg-gradient-to-r from-transparent via-blue-400 to-purple-400"></div>
              <div className="w-3 h-3 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full animate-pulse"></div>
              <div className="w-20 h-0.5 bg-gradient-to-r from-purple-400 via-pink-400 to-transparent"></div>
            </div>
            {/* Subtitle */}
            <p className="text-xl text-white/70 mt-6 font-light tracking-wide">
              اختر الباقة المثالية ليومك المميز
            </p>
          </div>
          <Packages 
            packages={weddingPackages}
            onSelectPackage={handleBooking}
          />
        </div>
      </section>

      
      
      {/* Contact Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-24" style={{ animation: 'fadeInUp 0.8s ease-out forwards' }}>
            <h2 className="text-6xl md:text-7xl font-bold relative mb-8">
              <span className="bg-gradient-to-r from-blue-300 via-purple-300 to-pink-300 bg-clip-text text-transparent drop-shadow-3xl filter">
                تواصل معنا
              </span>
              {/* Animated background glow */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 blur-3xl -z-10 animate-pulse"></div>
            </h2>
            {/* Enhanced decorative elements */}
            <div className="relative flex items-center justify-center gap-4">
              <div className="w-20 h-0.5 bg-gradient-to-r from-transparent via-blue-400 to-purple-400"></div>
              <div className="w-3 h-3 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full animate-pulse"></div>
              <div className="w-20 h-0.5 bg-gradient-to-r from-purple-400 via-pink-400 to-transparent"></div>
            </div>
            {/* Subtitle */}
            <p className="text-xl text-white/70 mt-6 font-light tracking-wide">
              نحن هنا للاستماع إليك وتقديم المساعدة
            </p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Contact Info */}
            <div className="space-y-8">
              {/* Contact Info Card */}
              <div className="group relative">
                <div className="absolute -inset-4 bg-gradient-to-br from-blue-500/20 via-purple-500/20 to-pink-500/20 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-all duration-700"></div>
                <div className="relative bg-gradient-to-br from-white/15 via-white/10 to-white/5 backdrop-blur-2xl rounded-3xl border border-white/30 shadow-2xl p-8 hover:from-white/25 hover:via-white/15 hover:to-white/10 hover:shadow-4xl transition-all duration-700">
                  {/* Animated particles */}
                  <div className="absolute inset-0 opacity-20">
                    <div className="absolute top-2 right-2 w-3 h-3 bg-blue-400 rounded-full animate-pulse"></div>
                    <div className="absolute bottom-4 left-3 w-2 h-2 bg-purple-400 rounded-full animate-ping" style={{ animationDelay: '0.8s' }}></div>
                  </div>
                  
                  <h3 className="text-2xl font-bold mb-8 bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent">
                    معلومات الاتصال
                  </h3>
                  <div className="space-y-6">
                    <div className="group/item flex items-center p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                      <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full blur-md opacity-0 group-hover/item:opacity-100 transition-opacity duration-300"></div>
                        <svg className="relative w-8 h-8 text-blue-300 ml-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                      </div>
                      <span className="text-white font-medium text-lg">+213 123 456 789</span>
                    </div>
                    <div className="group/item flex items-center p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                      <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full blur-md opacity-0 group-hover/item:opacity-100 transition-opacity duration-300"></div>
                        <svg className="relative w-8 h-8 text-purple-300 ml-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <span className="text-white font-medium text-lg">info@konica.dz</span>
                    </div>
                    <div className="group/item flex items-center p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-all duration-300">
                      <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-br from-pink-400 to-blue-400 rounded-full blur-md opacity-0 group-hover/item:opacity-100 transition-opacity duration-300"></div>
                        <svg className="relative w-8 h-8 text-pink-300 ml-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                      <span className="text-white font-medium text-lg">الجزائر، العاصمة</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Social Media Card */}
              <div className="group relative">
                <div className="absolute -inset-4 bg-gradient-to-br from-pink-500/20 via-blue-500/20 to-purple-500/20 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-all duration-700"></div>
                <div className="relative bg-gradient-to-br from-white/15 via-white/10 to-white/5 backdrop-blur-2xl rounded-3xl border border-white/30 shadow-2xl p-8 hover:from-white/25 hover:via-white/15 hover:to-white/10 hover:shadow-4xl transition-all duration-700">
                  <h3 className="text-2xl font-bold mb-8 bg-gradient-to-r from-white via-purple-100 to-pink-100 bg-clip-text text-transparent">
                    تابعنا على
                  </h3>
                  <div className="flex gap-6">
                    <a href="#" className="group/link relative">
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full blur-lg opacity-0 group-hover/link:opacity-100 transition-all duration-500 scale-125"></div>
                      <div className="relative w-16 h-16 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-2xl font-bold hover:scale-110 transition-all duration-300 shadow-xl">
                        f
                      </div>
                    </a>
                    <a href="#" className="group/link relative">
                      <div className="absolute inset-0 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full blur-lg opacity-0 group-hover/link:opacity-100 transition-all duration-500 scale-125"></div>
                      <div className="relative w-16 h-16 bg-gradient-to-br from-purple-500 via-pink-500 to-blue-500 rounded-full flex items-center justify-center text-white text-2xl hover:scale-110 transition-all duration-300 shadow-xl">
                        📷
                      </div>
                    </a>
                    <a href="#" className="group/link relative">
                      <div className="absolute inset-0 bg-gradient-to-br from-pink-400 to-blue-400 rounded-full blur-lg opacity-0 group-hover/link:opacity-100 transition-all duration-500 scale-125"></div>
                      <div className="relative w-16 h-16 bg-gradient-to-br from-pink-500 via-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-2xl hover:scale-110 transition-all duration-300 shadow-xl">
                        🎬
                      </div>
                    </a>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Contact Form */}
            <div className="group relative">
              <div className="absolute -inset-4 bg-gradient-to-br from-purple-500/20 via-pink-500/20 to-blue-500/20 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-all duration-700"></div>
              <div className="relative bg-gradient-to-br from-white/15 via-white/10 to-white/5 backdrop-blur-2xl rounded-3xl border border-white/30 shadow-2xl p-8 hover:from-white/25 hover:via-white/15 hover:to-white/10 hover:shadow-4xl transition-all duration-700">
                {/* Animated particles */}
                <div className="absolute inset-0 opacity-20">
                  <div className="absolute top-4 right-4 w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                  <div className="absolute bottom-3 left-5 w-3 h-3 bg-pink-400 rounded-full animate-ping" style={{ animationDelay: '1.2s' }}></div>
                </div>
                
                <h3 className="text-2xl font-bold mb-8 bg-gradient-to-r from-white via-purple-100 to-pink-100 bg-clip-text text-transparent">
                  أرسل لنا رسالة
                </h3>
                <form onSubmit={handleContactSubmit} className="space-y-6">
                  <div className="group/field">
                    <label className="block text-sm font-medium text-white/80 mb-2 group-hover/field:text-white transition-colors duration-300">
                      الاسم الكامل
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                        className="w-full px-4 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-purple-400 focus:bg-white/20 transition-all duration-300"
                        placeholder="أدخل اسمك"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-purple-400/20 to-pink-400/20 rounded-2xl opacity-0 group-hover/field:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                    </div>
                  </div>
                  <div className="group/field">
                    <label className="block text-sm font-medium text-white/80 mb-2 group-hover/field:text-white transition-colors duration-300">
                      البريد الإلكتروني
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        className="w-full px-4 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 focus:bg-white/20 transition-all duration-300"
                        placeholder="أدخل بريدك الإلكتروني"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 to-purple-400/20 rounded-2xl opacity-0 group-hover/field:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                    </div>
                  </div>
                  <div className="group/field">
                    <label className="block text-sm font-medium text-white/80 mb-2 group-hover/field:text-white transition-colors duration-300">
                      رقم الهاتف
                    </label>
                    <div className="relative">
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        required
                        className="w-full px-4 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-pink-400 focus:bg-white/20 transition-all duration-300"
                        placeholder="أدخل رقم هاتفك"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-pink-400/20 to-blue-400/20 rounded-2xl opacity-0 group-hover/field:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                    </div>
                  </div>
                  <div className="group/field">
                    <label className="block text-sm font-medium text-white/80 mb-2 group-hover/field:text-white transition-colors duration-300">
                      الرسالة
                    </label>
                    <div className="relative">
                      <textarea
                        name="message"
                        value={formData.message}
                        onChange={handleInputChange}
                        required
                        rows={4}
                        className="w-full px-4 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-purple-400 focus:bg-white/20 transition-all duration-300 resize-none"
                        placeholder="اكتب رسالتك هنا"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-purple-400/20 to-pink-400/20 rounded-2xl opacity-0 group-hover/field:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="group/btn relative w-full py-4 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 text-white rounded-2xl font-bold text-lg hover:from-purple-600 hover:via-pink-600 hover:to-blue-600 transition-all duration-500 shadow-xl hover:shadow-2xl hover:scale-105 overflow-hidden"
                  >
                    <span className="relative z-10">إرسال الرسالة</span>
                    {/* Shimmer effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover/btn:opacity-100 transition-all duration-1000 -translate-x-full group-hover/btn:translate-x-full"></div>
                    {/* Glow effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-400/50 via-pink-400/50 to-blue-400/50 blur-lg opacity-0 group-hover/btn:opacity-100 transition-opacity duration-500"></div>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto text-center">
          <h3 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-rose-400 bg-clip-text text-transparent mb-4">
            KONICA
          </h3>
          <p className="text-gray-400 mb-8">
            نوثق أجمل لحظاتك باحترافية وإبداع
          </p>
          <div className="border-t border-gray-800 pt-8">
            <p className="text-gray-500">
              © 2024 KONICA. جميع الحقوق محفوظة.
            </p>
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}
