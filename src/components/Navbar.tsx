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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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
        {/* Mobile menu button */}
        <div className="flex items-center justify-between md:justify-center px-4 py-4">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-md text-black hover:bg-gray-100 transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
          {/* Spacer on mobile so title could go here if needed */}
          <div className="md:hidden" />
        </div>

        {/* Navigation Links - hidden on mobile unless menu is open */}
        <div className={`${mobileMenuOpen ? 'block' : 'hidden'} md:flex md:justify-center md:items-center gap-2 sm:gap-4 md:gap-6 px-4 pb-4 md:pb-4 md:pt-0 md:flex-row`}>
          <div className="flex flex-col md:flex-row md:items-center md:gap-6">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="text-black hover:text-red-700 px-2 py-3 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap block md:inline text-center border-b border-red-500/30 md:border-b-0"
            >
              {t.home}
            </Link>
            <Link
              href="/about"
              onClick={() => setMobileMenuOpen(false)}
              className="text-black hover:text-red-700 px-2 py-3 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap block md:inline text-center border-b border-red-500/30 md:border-b-0"
            >
              {t.about}
            </Link>
            <Link
              href="/reservation"
              onClick={() => setMobileMenuOpen(false)}
              className="text-black hover:text-red-700 px-2 py-3 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap block md:inline text-center border-b border-red-500/30 md:border-b-0"
            >
              {t.reservation}
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="text-black hover:text-red-700 px-2 py-3 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap block md:inline text-center border-b border-red-500/30 md:border-b-0"
            >
              {t.contact}
            </Link>
            {isLoggedIn && (
              <Link
                href={dashboardLink}
                onClick={() => setMobileMenuOpen(false)}
                className="text-black hover:text-red-700 px-2 py-3 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap flex-shrink-0 block md:inline text-center border-b border-red-500/30 md:border-b-0"
              >
                {t.dashboard}
              </Link>
            )}
            {isLoggedIn ? (
              <button
                onClick={() => { handleLogout(); setMobileMenuOpen(false); }}
                className="bg-red-700 text-white hover:bg-red-800 px-2 sm:px-3 py-3 rounded-md text-xs font-medium transition-colors whitespace-nowrap flex-shrink-0 w-full md:w-auto text-center md:mt-0"
              >
                {t.logout}
              </button>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="bg-red-700 text-white hover:bg-red-800 px-2 sm:px-3 py-3 rounded-md text-xs font-medium transition-colors whitespace-nowrap flex-shrink-0 block md:inline text-center"
              >
                {t.login}
              </Link>
            )}
          </div>
        </div>
      </nav>
    </div>
  );
}
