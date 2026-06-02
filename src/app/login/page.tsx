'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

// Add custom styles for blob animation


const translations = {
  fr: {
    welcomeBack: 'Bon retour !',
    loginToAccess: 'Connectez-vous pour accéder à votre compte',
    username: 'Nom d\'utilisateur',
    password: 'Mot de passe',
    enterUsername: 'Entrez votre nom d\'utilisateur',
    enterPassword: 'Entrez votre mot de passe',
    rememberMe: 'Se souvenir de moi',
    forgotPassword: 'Mot de passe oublié ?',
    login: 'Se connecter',
    loggingIn: 'Connexion en cours...',
    noAccount: 'Vous n\'avez pas de compte ?',
    registerNow: 'S\'inscrire maintenant'
  },
  ar: {
    welcomeBack: 'مرحباً بعودتك',
    loginToAccess: 'سجل دخولك للوصول إلى حسابك',
    username: 'اسم المستخدم',
    password: 'كلمة المرور',
    enterUsername: 'أدخل اسم المستخدم',
    enterPassword: 'أدخل كلمة المرور',
    rememberMe: 'تذكرني',
    forgotPassword: 'نسيت كلمة المرور؟',
    login: 'تسجيل الدخول',
    loggingIn: 'جاري تسجيل الدخول...',
    noAccount: 'ليس لديك حساب؟',
    registerNow: 'سجل الآن'
  }
};

export default function LoginPage() {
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
    localStorage.setItem('lang', currentLang);
    window.dispatchEvent(new Event('languageChange'));
  }, [currentLang]);

  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();



  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('https://dmtart.pro/konica/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        // Clear any existing session first
        localStorage.removeItem('token');
        localStorage.removeItem('user');

        // Store token and user info
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify({
          id: data._id,
          username: data.username,
          role: data.role
        }));

        // Role-based routing
        if (data.role === 'admin' || data.role === 'sous admin') {
          router.push('/dashboard'); // Admin dashboard
        } else if (data.role === 'employer') {
          router.push('/employer-dashboard'); // Employer dashboard
        } else {
          // For other roles, redirect to login or show unauthorized page
          router.push('/login?error=unauthorized');
        }
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (error) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen bg-white ${currentLang === 'ar' ? 'rtl' : 'ltr'}`} dir={currentLang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Header with Logo */}
      <header className="relative pt-0 pb-6 px-4">
        {/* Corner Graphics */}
        <div className="absolute top-0 left-0 w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 lg:w-[28rem] lg:h-[28rem] overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full">
            <div 
              className="absolute top-0 left-0 w-full h-full bg-red-700"
              style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}
            />
            <div className="absolute top-0 left-0 w-full h-full bg-white p-1" style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)', zIndex: 99999 }}>
              <Image
                src="/konica home page/the top left2.jpg"
                alt="Corner decoration"
                fill
                className="object-cover"
                style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}
              />
            </div>
          </div>
        </div>
        
        <div className="absolute top-0 right-0 w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 lg:w-80 lg:h-80 overflow-hidden">
          <div className="absolute top-0 right-0 w-full h-full">
            <div 
              className="absolute top-0 right-1 w-full h-full bg-red-700"
              style={{ clipPath: 'circle(100% at 100% 0%)' }}
            />
            <div className="absolute top-0 right-0 w-full h-full bg-white p-1" style={{ clipPath: 'circle(100% at 100% 0%)', zIndex: 99999 }}>
              <Image
                src="/konica home page/the top right.jpg"
                alt="Corner decoration"
                fill
                className="object-cover"
                style={{ clipPath: 'circle(calc(100% - 4px) at 100% 0%)' }}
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
            <span className="text-red-700 font-bold tracking-wider text-xs sm:text-sm">PRODUCTION</span>
            <div className="w-16 sm:w-24 h-0.5 bg-red-700"></div>
          </div>
          
          <p className="text-xs text-gray-600 font-light tracking-wide hidden sm:block whitespace-pre-line" style={{ letterSpacing: '0.1em' }}>{currentLang === 'ar' ? 'SOCIÉTÉ DE PRODUCTION ET DE DIFFUSION MÉDIATIQUE' : 'SOCIÉTÉ DE PRODUCTION\nET DE DIFFUSION MÉDIATIQUE'}</p>
        </div>
      </header>

      <main className="relative z-10 px-6 py-4 max-w-7xl mx-auto bg-white">
        <div className="max-w-md mx-auto py-12">
          {/* Brand Section */}
          <div className="text-center mb-8">
            <h2 className="text-4xl font-bold text-black mb-2">
              {t.welcomeBack}
            </h2>
            <p className="text-gray-600 text-lg">
              {t.loginToAccess}
            </p>
          </div>

          {/* Login Card */}
          <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 p-8">
            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center">
                <svg className="w-5 h-5 ml-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                {error}
              </div>
            )}

            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="space-y-5">
                <div>
                  <label htmlFor="username" className="block text-sm font-semibold text-gray-700 mb-2">
                    {t.username}
                  </label>
                  <input
                    id="username"
                    name="username"
                    type="text"
                    required
                    className="block w-full px-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-700 transition-all duration-300"
                    placeholder={t.enterUsername}
                    value={formData.username}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
                    {t.password}
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    className="block w-full px-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-700 transition-all duration-300"
                    placeholder={t.enterPassword}
                    value={formData.password}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    className="h-4 w-4 text-red-700 focus:ring-red-700 border-gray-300 rounded"
                  />
                  <label htmlFor="remember-me" className="mr-2 block text-sm text-gray-700">
                    {t.rememberMe}
                  </label>
                </div>

                <div className="text-sm">
                  <a href="#" className="font-medium text-red-700 hover:text-red-800 transition-colors">
                    {t.forgotPassword}
                  </a>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-4 px-4 border border-transparent text-lg font-bold rounded-2xl text-white bg-red-700 hover:bg-red-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:scale-[1.02]"
              >
                {loading ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    {t.loggingIn}
                  </span>
                ) : (
                  t.login
                )}
              </button>

              <div className="text-center pt-4 border-t border-gray-100">
                <p className="text-sm text-gray-600">
                  {t.noAccount}{' '}
                  <a href="/register" className="font-medium text-red-700 hover:text-red-800 transition-colors">
                    {t.registerNow}
                  </a>
                </p>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
