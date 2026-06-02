'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Award, Camera, Clock, ThumbsUp } from 'lucide-react';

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
    professionalTeam: 'ÉQUIPE PROFESSIONNELLE',
    highEndEquipment: 'MATÉRIEL HAUT DE GAMME',
    fastDelivery: 'LIVRAISON RAPIDE',
    satisfactionGuaranteed: 'SATISFACTION GARANTIE'
  },
  ar: {
    professionalTeam: 'فريق محترف',
    highEndEquipment: 'معدات عالية الجودة',
    fastDelivery: 'توصيل سريع',
    satisfactionGuaranteed: 'رضا مضمون'
  }
};

export default function Footer() {
  const [currentLang, setCurrentLang] = useState<'fr' | 'ar'>('fr');
  const t = translations[currentLang];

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
    document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('lang', currentLang);
    window.dispatchEvent(new Event('languageChange'));
  }, [currentLang]);

  const footerValues = [
    { icon: Award, text: t.professionalTeam },
    { icon: Camera, text: t.highEndEquipment },
    { icon: Clock, text: t.fastDelivery },
    { icon: ThumbsUp, text: t.satisfactionGuaranteed }
  ];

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

  return (
    <motion.footer
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      className="py-6 bg-black/90 mt-auto w-full"
    >
      <div className="flex flex-col items-center gap-3 sm:gap-4">
        {/* Language Switcher */}
        <div className="flex gap-2 mb-2 sm:mb-4">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => setCurrentLang(lang.code)}
              className={`px-2 py-1 sm:px-3 rounded-md text-xs sm:text-sm font-medium transition-colors ${
                currentLang === lang.code
                  ? 'bg-red-700 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {lang.name}
            </button>
          ))}
        </div>
        
        {/* Footer Items */}
        <div className="flex justify-center items-center gap-4 sm:gap-6 md:gap-8 flex-wrap">
          {footerValues.map((value, index) => (
            <React.Fragment key={index}>
              <motion.div
                variants={itemVariants}
                className="flex items-center gap-2 sm:gap-3 whitespace-nowrap"
              >
                <value.icon className="w-4 h-4 sm:w-5 sm:h-5 text-red-700 flex-shrink-0" strokeWidth={1.5} />
                <span className="text-xs sm:text-sm font-medium text-white">{value.text}</span>
              </motion.div>
              {index < footerValues.length - 1 && (
                <div className="w-px h-6 sm:h-8 bg-white/20"></div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </motion.footer>
  );
}
