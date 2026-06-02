'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Phone, Mail, MapPin } from 'lucide-react';

const CONTACT_PHONE = '0781052695';
const CONTACT_PHONE_DISPLAY = '0781 05 26 95';
const CONTACT_ADDRESS = 'Rue Abdlaoui Mohamed, centre ville Mécheria - Naâma';
const GOOGLE_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Studio+Photographe+Konica+Vision+Mecheria+Algeria';
const MAP_EMBED_URL =
  'https://maps.google.com/maps?q=33.544,-0.280&hl=fr&z=15&output=embed';

const SOCIAL_LINKS = [
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/photogheraphe?mibextid=wwXIfr',
    icon: (
      <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/konica.vision?utm_source=qr',
    icon: (
      <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zm0 10.162a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 1-2.88 0 1.44 1.44 0 0 1 2.88 0z" />
      </svg>
    ),
  },
  {
    name: 'TikTok',
    href: 'https://www.tiktok.com/@konicavision',
    icon: (
      <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
      </svg>
    ),
  },
] as const;

// Add custom styles for contact page
const contactStyles = `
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
`;

export default function ContactPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  // Inject custom styles
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = contactStyles;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission here
    console.log('Form submitted:', formData);
    alert('تم إرسال رسالتك بنجاح!');
    // Reset form
    setFormData({
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: ''
    });
  };

  return (
    <div className="bg-white" dir="rtl">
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
          
          <p className="text-xs text-gray-600 font-light tracking-wide hidden sm:block whitespace-pre-line" style={{ letterSpacing: '0.1em' }}>SOCIÉTÉ DE PRODUCTION{'\n'}ET DE DIFFUSION MÉDIATIQUE</p>
        </div>
      </header>

      <main className="relative z-10 px-6 py-4 max-w-7xl mx-auto bg-white">
        {/* Hero Section */}
        <section className="text-center py-12">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 animate-fade-in-up">
              <span className="text-black">تواصل</span>{' '}
              <span className="text-red-700">معنا</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 max-w-2xl mx-auto animate-fade-in-up animation-delay-200">
              نحن هنا للاستماع إليك وتقديم المساعدة
            </p>
        </section>

        {/* Contact Content */}
        <section className="py-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* Contact Info */}
              <div className="space-y-8">
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
                  <h3 className="text-2xl font-bold mb-8 text-black">معلومات الاتصال</h3>
                  <div className="space-y-6">
                    <a
                      href={`tel:+213${CONTACT_PHONE.slice(1)}`}
                      className="flex items-center p-4 rounded-2xl bg-gray-50 border border-gray-100 hover:bg-gray-100 transition-colors"
                    >
                      <Phone className="w-8 h-8 text-red-700 ml-4 shrink-0" strokeWidth={1.5} />
                      <span className="text-gray-800 font-medium text-lg" dir="ltr">{CONTACT_PHONE_DISPLAY}</span>
                    </a>
                    <div className="flex items-center p-4 rounded-2xl bg-gray-50 border border-gray-100">
                      <Mail className="w-8 h-8 text-red-700 ml-4 shrink-0" strokeWidth={1.5} />
                      <span className="text-gray-800 font-medium text-lg">konicavision@outlook.fr</span>
                    </div>
                    <a
                      href={GOOGLE_MAPS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start p-4 rounded-2xl bg-gray-50 border border-gray-100 hover:bg-gray-100 transition-colors"
                    >
                      <MapPin className="w-8 h-8 text-red-700 ml-4 shrink-0 mt-0.5" strokeWidth={1.5} />
                      <span className="text-gray-800 font-medium text-lg leading-relaxed">{CONTACT_ADDRESS}</span>
                    </a>
                  </div>
                </div>
                
                {/* Social Media Card */}
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
                  <h3 className="text-2xl font-bold mb-8 text-black">تابعنا على</h3>
                  <div className="flex flex-wrap gap-6">
                    {SOCIAL_LINKS.map((social) => (
                      <a
                        key={social.name}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={social.name}
                        className="w-16 h-16 bg-red-700 rounded-full flex items-center justify-center text-white hover:bg-red-800 hover:scale-110 transition-all duration-300 shadow-lg"
                      >
                        {social.icon}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Contact Form */}
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
                <h3 className="text-2xl font-bold mb-8 text-black">أرسل لنا رسالة</h3>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">الاسم الكامل</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-700 transition-all duration-300"
                      placeholder="أدخل اسمك"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">البريد الإلكتروني</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-700 transition-all duration-300"
                      placeholder="أدخل بريدك الإلكتروني"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">رقم الهاتف</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-700 transition-all duration-300"
                      placeholder="أدخل رقم هاتفك"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">الموضوع</label>
                    <input
                      type="text"
                      name="subject"
                      value={formData.subject}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-700 transition-all duration-300"
                      placeholder="موضوع الرسالة"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">الرسالة</label>
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      required
                      rows={5}
                      className="w-full px-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-700 transition-all duration-300 resize-none"
                      placeholder="اكتب رسالتك هنا"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-4 bg-red-700 text-white rounded-2xl font-bold text-lg hover:bg-red-800 transition-all duration-300 shadow-lg hover:scale-[1.02]"
                  >
                    إرسال الرسالة
                  </button>
                </form>
              </div>
            </div>

            {/* Map Section */}
            <div className="mt-12 bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
              <h3 className="text-2xl font-bold mb-6 text-black">موقعنا على الخريطة</h3>
              <div className="relative rounded-2xl overflow-hidden border border-gray-100 bg-gray-50">
                <iframe
                  title="Studio Photographe Konica Vision - Mecheria"
                  src={MAP_EMBED_URL}
                  className="w-full h-72 md:h-96 border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
              <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <p className="text-gray-600 text-sm md:text-base">
                  Studio Photographe Konica Vision — {CONTACT_ADDRESS}
                </p>
                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-red-700 text-white rounded-2xl font-bold hover:bg-red-800 transition-colors shrink-0"
                >
                  <MapPin className="w-5 h-5" strokeWidth={1.5} />
                  فتح في Google Maps
                </a>
              </div>
            </div>
        </section>
      </main>
    </div>
  );
}
