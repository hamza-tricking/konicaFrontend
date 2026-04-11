'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import './navbar.css';

// Add custom styles for navbar animations
const navbarAnimation = `
  @keyframes slideDown {
    0% {
      opacity: 0;
      transform: translateY(-100%);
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
  
  @keyframes scaleIn {
    0% {
      opacity: 0;
      transform: scale(0.8);
    }
    100% {
      opacity: 1;
      transform: scale(1);
    }
  }
  
  .animate-slide-down {
    animation: slideDown 0.6s ease-out forwards;
  }
  
  .animate-fade-in {
    animation: fadeIn 0.8s ease-out forwards;
  }
  
  .animate-scale-in {
    animation: scaleIn 0.4s ease-out forwards;
  }
  
  .hover-lift {
    transition: all 0.3s ease;
  }
  
  .hover-lift:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
  }
`;

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // Inject navbar animation styles
    const style = document.createElement('style');
    style.textContent = navbarAnimation;
    document.head.appendChild(style);
    
    // Function to check authentication status
    const checkAuthStatus = () => {
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('user');
      
      console.log('Navbar - Checking auth status:');
      console.log('Token exists:', !!token);
      console.log('User data exists:', !!userData);
      
      if (token && userData) {
        const parsedUser = JSON.parse(userData);
        console.log('Parsed user:', parsedUser);
        console.log('User role:', parsedUser.role);
        setIsLoggedIn(true);
        setUser(parsedUser);
      } else {
        console.log('No auth data found');
        setIsLoggedIn(false);
        setUser(null);
      }
    };
    
    // Initial check
    checkAuthStatus();
    
    // Listen for storage changes (for multi-tab support)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'token' || e.key === 'user') {
        checkAuthStatus();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      document.head.removeChild(style);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleLogout = () => {
    // Clear all authentication data
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    setUser(null);
    
    // Force page reload to clear any remaining state
    window.location.href = '/login';
  };

  const getDashboardLink = () => {
    console.log('getDashboardLink called with user:', user);
    
    if (!user || !user.role) {
      console.log('No user or role, defaulting to /dashboard');
      return '/dashboard';
    }
    
    const link = user.role === 'employer' ? '/employer-dashboard' : '/dashboard';
    console.log('User role:', user.role, '-> Dashboard link:', link);
    
    return link;
  };

  return (
    <div className="fixed z-9999 top-[1rem] -translate-x-1/2 left-1/2 animate-slide-down">
      <nav 
        className="relative shadow-2xl overflow-hidden navbar-base hover-lift"
        data-menu-open={isMenuOpen}
      >
        {/* Background Image with Overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url('https://i.pinimg.com/1200x/09/3a/94/093a943d2d69e296189a2d5aa8728615.jpg')`
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-l from-blue-900/90 to-red-800/90" />
        
        {/* Content */}
        <div className="relative z-10">
          <div className="min-w-[18rem] mx-auto px-6 sm:px-8 lg:px-12">
            <div className="flex justify-between items-center h-20">
              {/* Logo */}
              <div className="flex-shrink-0 animate-scale-in">
                <Link href="/" className="flex items-center hover-lift">
                  <Image
                    src="/logo.png"
                    alt="شعار الشركة"
                    width={64}
                    height={64}
                    className="md:h-16 h-22 w-auto p-4"
                  />
                </Link>
              </div>

          {/* Desktop Navigation */}
          <div className="hidden md:block animate-fade-in">
            <div className="ml-10 flex items-baseline space-x-4 space-x-reverse">
              <Link
                href="/"
                className="text-white hover:bg-white/20 hover:text-white px-4 py-2 rounded-2xl text-sm font-semibold transition-all duration-300 ease-in-out transform hover:scale-105 backdrop-blur-sm hover-lift"
              >
                الرئيسية
              </Link>
              <Link
                href="/about"
                className="text-white hover:bg-white/20 hover:text-white px-4 py-2 rounded-2xl text-sm font-semibold transition-all duration-300 ease-in-out transform hover:scale-105 backdrop-blur-sm hover-lift"
              >
                من نحن
              </Link>
              <Link
                href="/reservation"
                className="text-white hover:bg-white/20 hover:text-white px-4 py-2 rounded-2xl text-sm font-semibold transition-all duration-300 ease-in-out transform hover:scale-105 backdrop-blur-sm hover-lift"
              >
                الحجز
              </Link>
              <Link
                href="/contact"
                className="text-white hover:bg-white/20 hover:text-white px-4 py-2 rounded-2xl text-sm font-semibold transition-all duration-300 ease-in-out transform hover:scale-105 backdrop-blur-sm hover-lift"
              >
                اتصل بنا
              </Link>
              {isLoggedIn ? (
                <>
                  <Link
                    href={getDashboardLink()}
                    className="text-white hover:bg-white/20 hover:text-white px-4 py-2 rounded-2xl text-sm font-semibold transition-all duration-300 ease-in-out transform hover:scale-105 backdrop-blur-sm hover-lift"
                  >
                    لوحة التحكم
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="text-white hover:bg-white/20 hover:text-white px-4 py-2 rounded-2xl text-sm font-semibold transition-all duration-300 ease-in-out transform hover:scale-105 backdrop-blur-sm hover-lift"
                  >
                    تسجيل الخروج
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  className="bg-white text-blue-900 hover:bg-gradient-to-r hover:from-red-600 hover:to-blue-900 hover:text-white mx-2 px-6 py-2 rounded-2xl text-sm font-bold transition-all duration-300 ease-in-out transform hover:scale-105 shadow-lg"
                >
                  تسجيل الدخول
                </Link>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={toggleMenu}
              className="text-white hover:bg-white/20 p-3 rounded-2xl transition-all duration-300 ease-in-out backdrop-blur-sm hover-lift animate-scale-in"
            >
              <svg
                className="h-6 w-6 transition-transform duration-300"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                style={{
                  transform: isMenuOpen ? 'rotate(45deg)' : 'rotate(0deg)'
                }}
              >
                {isMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden">
            <div className="px-4 pt-4 pb-4 space-y-2 sm:px-4 rounded-b-2xl backdrop-blur-md bg-white/10 border-t border-white/20">
              <Link
                href="/"
                className="text-white hover:bg-white/20 hover:text-white block px-4 py-3 rounded-2xl text-base font-semibold transition-all duration-300 ease-in-out backdrop-blur-sm"
                onClick={() => setIsMenuOpen(false)}
              >
                الرئيسية
              </Link>
              <Link
                href="/about"
                className="text-white hover:bg-white/20 hover:text-white block px-4 py-3 rounded-2xl text-base font-semibold transition-all duration-300 ease-in-out backdrop-blur-sm"
                onClick={() => setIsMenuOpen(false)}
              >
                من نحن
              </Link>
              <Link
                href="/reservation"
                className="text-white hover:bg-white/20 hover:text-white block px-4 py-3 rounded-2xl text-base font-semibold transition-all duration-300 ease-in-out backdrop-blur-sm"
                onClick={() => setIsMenuOpen(false)}
              >
                الحجز
              </Link>
              <Link
                href="/contact"
                className="text-white hover:bg-white/20 hover:text-white block px-4 py-3 rounded-2xl text-base font-semibold transition-all duration-300 ease-in-out backdrop-blur-sm"
                onClick={() => setIsMenuOpen(false)}
              >
                اتصل بنا
              </Link>
              {isLoggedIn ? (
                <>
                  <Link
                    href={getDashboardLink()}
                    className="text-white hover:bg-white/20 hover:text-white block px-4 py-3 rounded-2xl text-base font-semibold transition-all duration-300 ease-in-out backdrop-blur-sm"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    لوحة التحكم
                  </Link>
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMenuOpen(false);
                    }}
                    className="bg-white text-blue-900 hover:bg-gradient-to-r hover:from-red-600 hover:to-blue-900 hover:text-white block px-4 py-3 rounded-2xl text-base font-bold transition-all duration-300 ease-in-out shadow-lg w-full text-right"
                  >
                    تسجيل الخروج
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  className="bg-white text-blue-900 hover:bg-gradient-to-r hover:from-red-600 hover:to-blue-900 hover:text-white block px-4 py-3 rounded-2xl text-base font-bold transition-all duration-300 ease-in-out shadow-lg"
                  onClick={() => setIsMenuOpen(false)}
                >
                  تسجيل الدخول
                </Link>
              )}
            </div>
          </div>
        )}
        </div>
      </div>
    </nav>
    </div>
  );
}
