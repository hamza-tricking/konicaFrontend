'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';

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
    home: 'Accueil',
    about: 'À propos',
    reservation: 'Réservation',
    contact: 'Contact',
    login: 'Connexion',
    logout: 'Déconnexion',
    dashboard: 'Tableau de bord'
  },
  ar: {
    home: 'الرئيسية',
    about: 'من نحن',
    reservation: 'الحجز',
    contact: 'اتصل بنا',
    login: 'تسجيل الدخول',
    logout: 'تسجيل الخروج',
    dashboard: 'لوحة التحكم'
  }
};

export default function Navbar() {
  const [currentLang, setCurrentLang] = useState<'fr' | 'ar'>('fr');
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    if (typeof window !== 'undefined') {
      return !!(localStorage.getItem('token') && localStorage.getItem('user'));
    }
    return false;
  });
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

  const pathname = usePathname();
  const [dashboardLink, setDashboardLink] = useState('/dashboard');

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    if (token && userStr) {
      setIsLoggedIn(true);
      try {
        const user = JSON.parse(userStr);
        if (user.role === 'employer') {
          setDashboardLink('/employer-dashboard');
        } else {
          setDashboardLink('/dashboard');
        }
      } catch (e) {}
    } else {
      setIsLoggedIn(false);
    }
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    window.location.href = '/login';
  };

  return (
    <div className={`relative ${currentLang === 'ar' ? 'rtl' : 'ltr'}`}>
      <nav className="relative bg-white shadow-lg z-99999">
        {/* Navigation Links */}
        <div className="flex justify-start md:justify-center items-center gap-2 sm:gap-4 md:gap-6 px-4 py-4 overflow-x-auto whitespace-nowrap hide-scrollbar">
          <Link
            href="/"
            className="text-black hover:text-red-700 px-2 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
          >
            {t.home}
          </Link>
          <Link
            href="/about"
            className="text-black hover:text-red-700 px-2 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
          >
            {t.about}
          </Link>
          <Link
            href="/reservation"
            className="text-black hover:text-red-700 px-2 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
          >
            {t.reservation}
          </Link>
          <Link
            href="/contact"
            className="text-black hover:text-red-700 px-2 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
          >
            {t.contact}
          </Link>
          {isLoggedIn && (
            <Link
              href={dashboardLink}
              className="text-black hover:text-red-700 px-2 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap flex-shrink-0"
            >
              {t.dashboard}
            </Link>
          )}
          {isLoggedIn ? (
            <button
              onClick={handleLogout}
              className="bg-red-700 text-white hover:bg-red-800 px-2 sm:px-3 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap flex-shrink-0"
            >
              {t.logout}
            </button>
          ) : (
            <Link
              href="/login"
              className="bg-red-700 text-white hover:bg-red-800 px-2 sm:px-3 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap flex-shrink-0"
            >
              {t.login}
            </Link>
          )}
        </div>
      </nav>
    </div>
  );
}
