'use client';

import { useState, useEffect } from 'react';
import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  Camera,
  GraduationCap,
  Megaphone,
  Mic,
  Calendar,
  Heart,
  Gem,
  Cake,
  Film,
  Plane,
  Cloud,
  Sparkles,
  Zap,
  Wifi,
  MonitorPlay,
  Scissors,
  Glasses,
  CloudFog,
  Award,
  Clock,
  ThumbsUp,
  Package,
  Star,
  Medal,
  Crown,
  HeartHandshake,
} from 'lucide-react';
import { PeriodSelection } from '@/components/reservation/PeriodSelection';
import PackDetailModal from '@/components/PackDetailModal';
import {
  translateAvailabilityMessage,
  translateAvailabilityConflicts,
} from '@/utils/availabilityMessages';

interface Language {
  code: 'fr' | 'ar';
  name: string;
  dir: 'ltr' | 'rtl';
}

const languages: Language[] = [
  { code: 'fr', name: 'FR', dir: 'ltr' },
  { code: 'ar', name: 'AR', dir: 'rtl' }
];

const translations = {
  fr: {
    photographyTypes: 'LES TYPES DE PHOTOGRAPHIE',
    services: 'LES SERVICES',
    liveStreaming: 'LIVE STREAMING',
    smokeLove: 'Film d\'amour, les feux d\'artifice laser',
    fireworks: 'Vue de ciel (drone)',
    professionalPhoto: 'PHOTOGRAPHIE PROFESSIONNELLE',
    professionalTeam: 'ÉQUIPE PROFESSIONNELLE',
    highEndEquipment: 'MATÉRIEL HAUT DE GAMME',
    fastDelivery: 'LIVRAISON RAPIDE',
    satisfactionGuaranteed: 'SATISFACTION GARANTIE',
    soutenances: 'Soutenances',
    shootingPhoto: 'Shooting photo',
    fiancailles: 'Fiançailles',
    anniversaire: 'Anniversaire',
    spotPublicitaire: 'Spot publicitaire',
    podcastAudiovisuel: 'Podcast audiovisuel',
    evenements: 'Événements',
    marriage: 'Mariage',
    photo: 'Photo',
    video: 'Vidéo',
    drone: 'Drone',
    liveStream: 'Live Stream',
    montage: 'Montage',
    clipProjection: 'Projection de clip',
    video360: 'Vidéo 360°',
    smoke: 'Fumée',
    laser: 'Laser',
    fireworksService: 'Feux d\'artifices',
    production: 'PRODUCTION',
    subtitle: 'SOCIÉTÉ DE PRODUCTION\nET DE DIFFUSION MÉDIATIQUE',
    photographyTypesPrefix: 'LES TYPES DE',
    photographyTypesHighlight: 'PHOTOGRAPHIE',
    servicesPrefix: 'LES',
    servicesHighlight: 'SERVICES',
    packsPrefix: 'NOS',
    packsHighlight: 'PACKS',
    packBasique: 'Pack Basique',
    packClassique: 'Pack Classique',
    packSilver: 'Pack Silver',
    packOursouk: 'عرسك علبنا',
    packRoyale: 'PACK ROYALE',
    packPlatinum: 'PACK Platinum',
    packMariageReve: 'MARIAGE DE RÊVE',
  },
  ar: {
    photographyTypes: 'أنواع التصوير الفوتوغرافي',
    services: 'الخدمات',
    liveStreaming: 'البث المباشر',
    smokeLove: 'فيلم الحب، الألعاب النارية الليزرية',
    fireworks: 'منظر جوي (درون)',
    professionalPhoto: 'التصوير الاحترافي',
    professionalTeam: 'فريق محترف',
    highEndEquipment: 'معدات عالية الجودة',
    fastDelivery: 'توصيل سريع',
    satisfactionGuaranteed: 'رضا مضمون',
    soutenances: 'المناقشات',
    shootingPhoto: 'جلسة تصوير',
    fiancailles: 'الخطوبة',
    anniversaire: 'الذكرى السنوية',
    spotPublicitaire: 'إعلان تجاري',
    podcastAudiovisuel: 'بودكاست سمعي بصري',
    evenements: 'الفعاليات',
    marriage: 'الزفاف',
    photo: 'تصوير',
    video: 'الفيديو',
    drone: 'طائرة بدون طيار',
    liveStream: 'البث المباشر',
    montage: 'المونتاج',
    clipProjection: 'عرض الفيديو',
    video360: 'فيديو 360°',
    smoke: 'الدخان',
    laser: 'الليزر',
    fireworksService: 'الألعاب النارية',
    production: 'الإنتاج',
    subtitle: 'شركة الإنتاج\nوالبث الإعلامي',
    photographyTypesPrefix: 'أنواع',
    photographyTypesHighlight: 'التصوير الفوتوغرافي',
    servicesPrefix: '',
    servicesHighlight: 'الخدمات',
    packsPrefix: '',
    packsHighlight: 'الباقات',
    packBasique: 'الباقة الأساسية',
    packClassique: 'الباقة الكلاسيكية',
    packSilver: 'باقة سيلفر',
    packOursouk: 'عرسك علبنا',
    packRoyale: 'الباقة الملكية',
    packPlatinum: 'باقة البلاتينيوم',
    packMariageReve: 'حلم الزفاف',
  }
};

export default function HomePage() {
  const [currentLang, setCurrentLang] = useState<'fr' | 'ar'>('fr');
  const t = translations[currentLang];

  // Period Selection State
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedPeriod, setSelectedPeriod] = useState<'morning' | 'evening' | ''>('');
  const [reservationType, setReservationType] = useState<'single' | 'multi_day'>('single');
  const [multiDayPeriods, setMultiDayPeriods] = useState<any[]>([]);
  const [checking, setChecking] = useState(false);
  const [availabilityResult, setAvailabilityResult] = useState<{
    available: boolean;
    message: string;
    conflicts?: any[];
  } | null>(null);

  useEffect(() => {
    const savedLang = localStorage.getItem('lang') as 'fr' | 'ar';
    if (savedLang) setCurrentLang(savedLang);

    const handleSync = () => {
      const lang = localStorage.getItem('lang') as 'fr' | 'ar';
      if (lang) setCurrentLang(lang);
    };

    window.addEventListener('languageChange', handleSync);
    return () => window.removeEventListener('languageChange', handleSync);
  }, []);

  useEffect(() => {
    localStorage.setItem('lang', currentLang);
    window.dispatchEvent(new Event('languageChange'));
  }, [currentLang]);

  useEffect(() => {
    setAvailabilityResult(null);
  }, [selectedDate, selectedPeriod]);

  useEffect(() => {
    if (reservationType === 'multi_day' && multiDayPeriods.length === 0) {
      const defaultDate = selectedDate || new Date().toISOString().split('T')[0];
      setMultiDayPeriods([{
        startDate: defaultDate,
        endDate: defaultDate,
        startPeriod: 'morning',
        endPeriod: 'evening',
        description: ''
      }]);
    }
  }, [reservationType, selectedDate]);

  const checkAvailability = async () => {
    if (reservationType === 'single') {
      if (!selectedDate || !selectedPeriod) {
        setAvailabilityResult({
          available: false,
          message: currentLang === 'ar' ? 'يرجى اختيار التاريخ والفترة أولاً' : 'Veuillez d\'abord sélectionner la date et la période'
        });
        return;
      }
    } else if (reservationType === 'multi_day') {
      if (!multiDayPeriods || multiDayPeriods.length === 0 || multiDayPeriods.some(p => !p.startDate || !p.endDate)) {
        setAvailabilityResult({
          available: false,
          message: currentLang === 'ar' ? 'يرجى إدخال فترات متعددة صالحة' : 'Veuillez saisir des périodes multiples valides'
        });
        return;
      }
    }

    setChecking(true);
    try {
      let url;
      if (reservationType === 'single') {
        url = `https://dmtart.pro/konica/api/orders/check-availability?date=${selectedDate}&period=${selectedPeriod}`;
      } else {
        url = `https://dmtart.pro/konica/api/orders/check-availability?reservationType=multi_day&multiDayPeriods=${encodeURIComponent(JSON.stringify(multiDayPeriods))}`;
      }
      
      const response = await fetch(url);
      const data = await response.json();
      const apiMessage = data.success ? data.message : (currentLang === 'ar' ? 'حدث خطأ أثناء التحقق' : 'Une erreur s\'est produite lors de la vérification');
      setAvailabilityResult({
        available: data.success ? data.available : false,
        message: translateAvailabilityMessage(apiMessage, currentLang),
        conflicts: translateAvailabilityConflicts(data.conflicts, currentLang),
      });
    } catch (error) {
      setAvailabilityResult({
        available: false,
        message: currentLang === 'ar' ? 'حدث خطأ أثناء التحقق من التوفر' : 'Une erreur s\'est produite lors de la vérification de la disponibilité'
      });
    } finally {
      setChecking(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5
      }
    }
  };

  const photographyTypes = [
    { icon: Heart, label: t.marriage },
    { icon: GraduationCap, label: t.soutenances },
    { icon: Camera, label: t.shootingPhoto },
    { icon: Gem, label: t.fiancailles },
    { icon: Cake, label: t.anniversaire },
    { icon: Megaphone, label: t.spotPublicitaire },
    { icon: Mic, label: t.podcastAudiovisuel },
    { icon: Calendar, label: t.evenements }
  ];

  const services = [
    { icon: Camera, label: t.photo },
    { icon: Film, label: t.video },
    { icon: Plane, label: t.drone },
    { icon: Wifi, label: t.liveStream },
    { icon: Scissors, label: t.montage },
    { icon: MonitorPlay, label: t.clipProjection },
    { icon: Glasses, label: t.video360 },
    { icon: CloudFog, label: t.smoke },
    { icon: Sparkles, label: t.laser },
    { icon: Zap, label: t.fireworksService }
  ];

  const packs = [
    { icon: Package, label: t.packBasique },
    { icon: Star, label: t.packClassique },
    { icon: Medal, label: t.packSilver },
    { icon: HeartHandshake, label: t.packOursouk },
    { icon: Crown, label: t.packRoyale },
    { icon: Gem, label: t.packPlatinum },
    { icon: Heart, label: t.packMariageReve },
  ];

  const [selectedPack, setSelectedPack] = useState<{ name: string; price: string; features: string[] } | null>(null);
  const [showPackModal, setShowPackModal] = useState(false);

  const packDetails: Record<string, { price: string; features: string[] }> = {
    'Pack Basique': {
      price: '18 000 DA',
      features: [
        'Photographe et caméraman',
        'LA VIDEO AVEC MONTAGE',
        'LES PHOTOS AVEC TRAITEMENT',
        '(TOUTES SUR USB)',
      ],
    },
    'Pack Classique': {
      price: '21 000 DA',
      features: [
        'Photographe et caméraman',
        'ALBUM 100 PHOTO',
        'CADRE 30cm x 40cm',
        'LA VIDEO AVEC MONTAGE',
        'Les photos illimitées Sur Clé USB',
      ],
    },
    'Pack Silver': {
      price: '24 000 DA',
      features: [
        'Photographe et caméraman',
        'PHOTOBOOK',
        'CADRE 30cm x 40cm',
        'LA VIDEO AVEC MONTAGE',
        'Les photos illimitées Sur Clé USB',
      ],
    },
    'عرسك علبنا': {
      price: '35 000 DA',
      features: [
        'PHOTOBOOK 20x30',
        'LA VIDEO COMPLET 4K',
        'PROJECTION DE CLIP',
        'CADRE 30X40',
        'DRONE',
        'CORTEGE',
        'ACTE DE MARIAGE',
        'LES PHOTO ILLIMITÉES SUR CLE USB',
      ],
    },
    'PACK ROYALE': {
      price: '47 000 DA',
      features: [
        'PHOTOBOOK 20x30',
        'ALBUM 100 PHOTO 13x18',
        'LA VIDEO COMPLET 4K',
        'PROJECTION DE CLIP',
        'CADRE 30X40',
        'DRONE',
        'CORTEGE',
        'ACTE DE MARIAGE',
        'LES PHOTO ILLIMITÉES SUR CLE USB',
      ],
    },
    'PACK Platinum': {
      price: '68 000 DA',
      features: [
        'PHOTOBOOK 20x30',
        'LA VIDEO COMPLET 4K',
        'PROJECTION DE CLIP',
        'CADRE 30X40',
        'DRONE',
        'CORTEGE',
        'ACTE DE MARIAGE',
        'LES PHOTO ILLIMITÉES SUR CLE USB',
        'FUMÉE ET LES FEUX D\'ARTIFICE LASER',
      ],
    },
    'MARIAGE DE RÊVE': {
      price: '95 000 DA',
      features: [
        'PHOTOBOOK 20x30',
        'ALBUM 100 PHOTO 13x18',
        'CADRE 30X40',
        '2 CADRES 15.21cm',
        'LA VIDEO COMPLET 4K',
        'PROJECTION DE CLIP',
        'DRONE',
        'CORTEGE',
        'ACTE DE MARIAGE',
        'LES PHOTO ILLIMITÉES SUR CLE USB',
        'FUMÉE ET LES FEUX D\'ARTIFICE LASER',
      ],
    },
  };

  const handlePackClick = (index: number) => {
    const keys = Object.keys(packDetails);
    const key = keys[index];
    if (key) {
      setSelectedPack({ name: key, ...packDetails[key] });
      setShowPackModal(true);
    }
  };

  const featureCards = [
    {
      image: '/konica home page/card 1 .jpg',
      title: t.liveStreaming,
      icon: Wifi
    },
    {
      image: '/konica home page/card2.jpg',
      title: t.smokeLove,
      icon: Cloud
    },
    {
      image: '/WhatsApp Image 2026-05-30 at 10.08.55 PM.jpeg',
      title: t.fireworks,
      icon: Zap
    },
    {
      image: '/konica home page/card 4.jpg',
      title: t.professionalPhoto,
      icon: Camera
    }
  ];

  const footerValues = [
    { icon: Award, text: t.professionalTeam },
    { icon: Camera, text: t.highEndEquipment },
    { icon: Clock, text: t.fastDelivery },
    { icon: ThumbsUp, text: t.satisfactionGuaranteed }
  ];

  return (
    <div className={`bg-white ${currentLang === 'ar' ? 'rtl' : 'ltr'}`} dir={currentLang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Header with Logo */}
      <header
        className="relative pt-0 pb-6 px-4"
      >
        {/* Corner Graphics */}
        <div className="absolute top-0 left-0 w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 lg:w-[28rem] lg:h-[28rem] overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full">
            <div 
              className="absolute top-0 left-0 w-full h-full bg-red-700"
              style={{
                clipPath: 'polygon(0 0, 100% 0, 0 100%)'
              }}
            />
            <div className="absolute top-0 left-0 w-full h-full bg-white p-1" style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)', zIndex: 99999 }}>
              <Image
                src="/konica home page/the top left2.jpg"
                alt="Corner decoration"
                fill
                className="object-cover"
                style={{
                  clipPath: 'polygon(0 0, 100% 0, 0 100%)'
                }}
              />
            </div>
          </div>
        </div>
        
        <div className="absolute top-0 right-0 w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 lg:w-80 lg:h-80 overflow-hidden">
          <div className="absolute top-0 right-0 w-full h-full">
            <div 
              className="absolute top-0 right-1 w-full h-full bg-red-700"
              style={{
                clipPath: 'circle(100% at 100% 0%)'
              }}
            />
            <div className="absolute top-0 right-0 w-full h-full bg-white p-1" style={{ clipPath: 'circle(100% at 100% 0%)', zIndex: 99999 }}>
              <Image
                src="/konica home page/the top right.jpg"
                alt="Corner decoration"
                fill
                className="object-cover"
                style={{
                  clipPath: 'circle(calc(100% - 4px) at 100% 0%)'
                }}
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
            <span className="text-red-700 font-bold tracking-wider text-xs sm:text-sm">{t.production}</span>
            <div className="w-16 sm:w-24 h-0.5 bg-red-700"></div>
          </div>
          
          <p className="text-xs text-gray-600 font-light tracking-wide hidden sm:block whitespace-pre-line" style={{ letterSpacing: '0.1em' }}>{t.subtitle}</p>
        </div>
      </header>

      <main className="relative z-10 px-6 py-4 max-w-7xl mx-auto bg-white">
        
        {/* Photography Types Section */}
        <motion.section
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mb-6"
        >
          <div className="flex items-center gap-2 sm:gap-4 mb-3 sm:mb-4 justify-center">
            <div className="w-12 sm:w-20 h-0.5 bg-red-700"></div>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-center">
              {t.photographyTypesPrefix && (
                <span className="text-black">{t.photographyTypesPrefix}{' '}</span>
              )}
              <span className="text-red-700">{t.photographyTypesHighlight}</span>
            </h2>
            <div className="w-12 sm:w-20 h-0.5 bg-red-700"></div>
          </div>
          <div className="flex justify-center items-center gap-2 sm:gap-4 md:gap-6 flex-wrap">
            {photographyTypes.map((type, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                className="flex items-center gap-2 sm:gap-4 md:gap-6"
              >
                <div className="flex flex-col items-center">
                  <type.icon className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-black mb-1 sm:mb-2" strokeWidth={1.5} />
                  <span className="text-xs sm:text-sm font-medium text-gray-700">{type.label}</span>
                </div>
                {index < photographyTypes.length - 1 && (
                  <div className="w-px h-6 sm:h-8 bg-gray-300"></div>
                )}
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Services Section */}
        <motion.section
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mb-6"
        >
          <div className="flex items-center gap-2 sm:gap-4 mb-3 sm:mb-4 justify-center">
            <div className="w-12 sm:w-20 h-0.5 bg-red-700"></div>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-center">
              {t.servicesPrefix && (
                <span className="text-black">{t.servicesPrefix}{' '}</span>
              )}
              <span className="text-red-700">{t.servicesHighlight}</span>
            </h2>
            <div className="w-12 sm:w-20 h-0.5 bg-red-700"></div>
          </div>
          <div className="flex justify-center items-center gap-4 sm:gap-6 md:gap-8 lg:gap-12 flex-wrap">
            {services.map((service, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                className="flex flex-col items-center"
              >
                <service.icon className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-black mb-1 sm:mb-2" strokeWidth={1.5} />
                <span className="text-xs sm:text-xs font-medium text-gray-700 text-center">{service.label}</span>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Packs Section */}
        <motion.section
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mb-6"
        >
          <div className="flex items-center gap-2 sm:gap-4 mb-3 sm:mb-4 justify-center">
            <div className="w-12 sm:w-20 h-0.5 bg-red-700"></div>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-center">
              {t.packsPrefix && (
                <span className="text-black">{t.packsPrefix}{' '}</span>
              )}
              <span className="text-red-700">{t.packsHighlight}</span>
            </h2>
            <div className="w-12 sm:w-20 h-0.5 bg-red-700"></div>
          </div>
          <div className="flex justify-center items-center gap-2 sm:gap-4 md:gap-6 flex-wrap">
            {packs.map((pack, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                className="flex items-center gap-2 sm:gap-4 md:gap-6"
              >
                <div
                  className="flex flex-col items-center cursor-pointer group"
                  onClick={() => handlePackClick(index)}
                >
                  <pack.icon className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-red-700 mb-1 sm:mb-2 group-hover:scale-110 transition-transform duration-200" strokeWidth={1.5} />
                  <span className="text-xs sm:text-sm font-medium text-gray-700 text-center max-w-[5.5rem] sm:max-w-none group-hover:text-red-700 transition-colors duration-200">{pack.label}</span>
                </div>
                {index < packs.length - 1 && (
                  <div className="w-px h-6 sm:h-8 bg-gray-300"></div>
                )}
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Feature Cards Section */}
        <motion.section
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mb-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4">
            {featureCards.map((card, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                className="relative h-48 sm:h-64 md:h-72 lg:h-80 rounded-lg overflow-hidden shadow-lg transition-transform duration-300 hover:scale-105"
                whileHover={{ scale: 1.02 }}
              >
                <Image
                  src={card.image}
                  alt={card.title}
                  fill
                  className="object-cover"
                />
                <div className="absolute bottom-0 left-0 right-0 h-12 sm:h-14 bg-black/80">
                  <div className="flex items-center justify-center gap-1 sm:gap-2 h-full px-2 sm:px-4">
                    <card.icon className="w-3 h-3 sm:w-4 sm:h-4 text-red-700 flex-shrink-0" strokeWidth={2} />
                    <h3 className="text-white font-bold text-xs uppercase tracking-wide text-center">{card.title}</h3>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Date Availability Checker */}
        <motion.section
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mb-12 mt-6 max-w-3xl mx-auto"
        >
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 sm:p-8" dir={currentLang === 'ar' ? 'rtl' : 'ltr'}>
            <h2 className="text-xl sm:text-2xl font-bold text-center mb-6">
              <span className="text-black">{currentLang === 'ar' ? 'تحقق من توفر' : 'VÉRIFIER LA DISPONIBILITÉ'}</span>{' '}
              <span className="text-red-700">{currentLang === 'ar' ? 'التاريخ' : 'DE LA DATE'}</span>
            </h2>
            <PeriodSelection
              lang={currentLang}
              selectedDate={selectedDate}
              selectedPeriod={selectedPeriod}
              onDateChange={setSelectedDate}
              onPeriodChange={setSelectedPeriod}
              checking={checking}
              availabilityResult={availabilityResult}
              onCheckAvailability={checkAvailability}
              reservationType={reservationType}
              onReservationTypeChange={setReservationType}
              multiDayPeriods={multiDayPeriods}
              onMultiDayPeriodsChange={setMultiDayPeriods}
            />
            {availabilityResult?.available && (
              <div className="mt-4 flex justify-center">
                <a
                  href={`/reservation?type=${reservationType}${reservationType === 'single' ? `&date=${selectedDate}&period=${selectedPeriod}` : `&periods=${encodeURIComponent(JSON.stringify(multiDayPeriods))}`}`}
                  className="w-full text-center px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 font-bold"
                >
                  {currentLang === 'ar' ? 'متابعة الحجز' : 'Continuer la réservation'}
                </a>
              </div>
            )}
          </div>
        </motion.section>

      </main>

      <PackDetailModal
        show={showPackModal}
        onClose={() => setShowPackModal(false)}
        pack={selectedPack}
      />
    </div>
  );
}